// 卡牌数据完整性回归测试
//
// 背景：v2.32.0 巡检发现两个真实缺陷
//   1. CARD_DATA 是 JS 对象字面量，同名 key 后者覆盖前者
//      → 「锋芒毕露」「万剑齐发」「雷劫」被顶掉，关联卡牌永久失效
//   2. CARDS 抽卡池里残留 v2.20.0 已删除的「通用」「功能」两个池
//      → getRandomCard() 会抽到 CARD_DATA 中不存在的卡牌，UI 取 rarity 时报错
//
// 本测试直接加载生产代码 js/config.js，不复制任何卡牌逻辑。
const fs = require('fs');
const vm = require('vm');
const base = __dirname + '/../';

let pass = 0, fail = 0;
function check(desc, cond, extra) {
    if (cond) { pass++; console.log('  ✓ ' + desc); }
    else { fail++; console.log('  ✗ ' + desc + (extra ? '  -> ' + extra : '')); }
}

// ---- 加载生产代码 ----
global.window = { innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1 };
const ctx = vm.createContext(global);
vm.runInContext(
    fs.readFileSync(base + 'js/config.js', 'utf8') +
    ';globalThis.__CARD_DATA = CARD_DATA;globalThis.__CARDS = CARDS;globalThis.__SKILLS = SKILLS;',
    ctx
);
const CARD_DATA = global.__CARD_DATA;
const CARDS = global.__CARDS;
const SKILLS = global.__SKILLS;

console.log('\n[1] CARD_DATA key 唯一性');
{
    const src = fs.readFileSync(base + 'js/config.js', 'utf8');
    const body = src.match(/const CARD_DATA = \{([\s\S]*?)\n\};/)[1];
    const keys = [];
    body.split('\n').forEach(line => {
        const m = line.match(/^\s*'([^']+)'\s*:\s*\{/);
        if (m) keys.push(m[1]);
    });
    const seen = new Set(), dups = [];
    keys.forEach(k => { if (seen.has(k)) dups.push(k); seen.add(k); });
    check('CARD_DATA 源码中无重复 key', dups.length === 0, '重复: ' + dups.join(', '));
    check('CARD_DATA 条目数 = 源码 key 数 (' + keys.length + ')', Object.keys(CARD_DATA).length === keys.length,
        '实际 ' + Object.keys(CARD_DATA).length);
}

console.log('\n[2] 抽卡池完整性');
{
    const poolKeys = Object.keys(CARDS);
    check('不再残留「通用」池', !poolKeys.includes('通用'));
    check('不再残留「功能」池', !poolKeys.includes('功能'));

    const missing = [];
    for (const skill in CARDS) {
        CARDS[skill].forEach(cardName => {
            if (!CARD_DATA[cardName]) missing.push(skill + ' -> ' + cardName);
        });
    }
    check('抽卡池中每张卡都存在于 CARD_DATA', missing.length === 0, '缺失: ' + missing.join(', '));

    // 同名显示名允许存在，但内部 id 必须唯一
    const byName = {};
    Object.keys(CARD_DATA).forEach(id => {
        const n = CARD_DATA[id].name || id;
        (byName[n] = byName[n] || []).push(id);
    });
    const sameNameDiffId = Object.keys(byName).filter(n => byName[n].length > 1);
    check('同名卡牌使用独立 id（显示名可重复）', sameNameDiffId.every(n => new Set(byName[n]).size === byName[n].length));
    console.log('    同名卡牌: ' + (sameNameDiffId.join(', ') || '无'));
}

console.log('\n[3] 重命名卡牌的显示名与效果');
{
    const checks = [
        ['锋芒毕露_飞剑术', '锋芒毕露', '飞剑术', 'damage', 0.2],
        ['万剑齐发_飞剑术', '万剑齐发', '飞剑术', 'spread', 3],
        ['雷劫_五雷咒', '雷劫', '五雷咒', 'attack', 0.5]
    ];
    checks.forEach(([id, name, skill, effect, value]) => {
        const c = CARD_DATA[id];
        check(id + ' 存在', !!c);
        if (!c) return;
        check(id + ' 显示名为 ' + name, c.name === name, '实际 ' + c.name);
        check(id + ' 绑定技能 ' + skill, c.skill === skill, '实际 ' + c.skill);
        check(id + ' 效果 ' + effect, c.effect === effect, '实际 ' + c.effect);
        check(id + ' 数值 ' + value, c.value === value, '实际 ' + c.value);
    });

    // 阿奴的「雷劫」装备技能卡仍使用原 key '雷劫'
    const anu = CARD_DATA['雷劫'];
    check('阿奴装备技能卡仍为 key「雷劫」', !!anu && anu.effect === 'equipSkill' && anu.char === '阿奴');
    check('阿奴「雷劫」装备技能卡未与五雷咒卡牌覆盖', CARD_DATA['雷劫_五雷咒'].skill === '五雷咒');
}

console.log('\n[4] 装备技能卡指向的技能存在');
{
    const bad = [];
    Object.keys(CARD_DATA).forEach(id => {
        const c = CARD_DATA[id];
        if (c.effect === 'equipSkill' && !SKILLS[c.skill]) bad.push(id + ' -> ' + c.skill);
    });
    // v2.32.0 已记录的历史遗留：圣灵复活（SKILLS 中为「还魂咒」），不在本次修复范围
    const unexpected = bad.filter(b => !b.includes('圣灵复活'));
    check('equipSkill 卡指向的技能均存在（历史遗留除外）', unexpected.length === 0, '异常: ' + unexpected.join(', '));
    if (bad.length) console.log('    历史遗留（不在本次范围）: ' + bad.join(', '));
}

console.log('\n[5] 卡牌效果类型均可被 cardEffectMgr 处理');
{
    const cardEffectSrc = fs.readFileSync(base + 'js/mgr/cardEffectMgr.js', 'utf8');
    const handled = new Set();
    const re = /case '([a-zA-Z]+)'\s*:/g;
    let m;
    while ((m = re.exec(cardEffectSrc))) handled.add(m[1]);
    const unhandled = [...new Set(Object.keys(CARD_DATA)
        .map(id => CARD_DATA[id].effect)
        .filter(e => e !== 'equipSkill'))].filter(e => !handled.has(e));
    // v2.32.0 已记录的历史遗留：homingRange / shieldDuration / reviveCount / reviveHp
    const legacy = ['homingRange', 'shieldDuration', 'reviveCount', 'reviveHp'];
    const unexpected = unhandled.filter(e => !legacy.includes(e));
    check('新增效果类型均已登记（历史遗留除外）', unexpected.length === 0, '未处理: ' + unexpected.join(', '));
    if (unhandled.length) console.log('    历史遗留（不在本次范围）: ' + unhandled.join(', '));
}

console.log('\n[6] 抽卡随机取牌不会拿到不存在的卡');
{
    const all = [];
    for (const skill in CARDS) CARDS[skill].forEach(n => all.push(n));
    check('抽卡池总卡数 > 0', all.length > 0);
    check('抽卡池中无无效卡', all.every(n => !!CARD_DATA[n]));
    // 模拟 getRandomCard() 随机 500 次
    let bad = 0;
    for (let i = 0; i < 500; i++) {
        const picked = all[Math.floor(Math.random() * all.length)];
        if (!CARD_DATA[picked]) bad++;
    }
    check('模拟抽卡 500 次均取到有效卡', bad === 0);
}

console.log('\n[7] drawGachaResults 无重复定义');
{
    const files = ['js/game.js', 'js/ui/ui.js', 'js/ui/lobby-ui.js'];
    const defs = [];
    files.forEach(f => {
        const src = fs.readFileSync(base + f, 'utf8');
        (src.match(/^function drawGachaResults\s*\(/gm) || []).forEach(() => defs.push(f));
    });
    check('drawGachaResults 只定义一次', defs.length === 1, '定义于: ' + defs.join(', '));
}

console.log('\n=========== 通过 ' + pass + ' / 失败 ' + fail + ' ===========');
process.exit(fail === 0 ? 0 : 1);
