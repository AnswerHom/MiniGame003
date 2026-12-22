// 跨文件同名函数检测
// 背景：js/ 下所有脚本用 <script> 平铺加载，函数都是全局的。
//       同一函数名在多个文件里各写一份时，后加载的会覆盖先加载的，
//       先加载的那份变成死代码（表现为「改了没生效」/「某功能莫名失效」）。
//       历史上已因此出现过多起缺陷：
//         - drawGachaResults 在 game.js 与 ui/ui.js 各有一份
//         - drawBattleArea / drawBattleDecorations 在 game.js 与 scene/battle.js 各有一份
//           （scene/battle.js 的简化矩形版覆盖了 game.js 的金色圆形版）
//         - drawMiniMap 在 game.js 与 ui/battle-ui.js 各有一份
//         - drawMenu / drawMap / drawLobby 同样存在多份
// 本测试扫描全部 js 文件，列出重复定义的全局函数。
//
// 用法：node tests/duplicate-function-check.test.js

const fs = require('fs');
const path = require('path');

const base = path.join(__dirname, '..');

// 递归收集 js 文件（与 index.html 的加载顺序无关，只看定义）
function collectJsFiles(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name === 'node_modules' || entry.name === 'tests') continue;
            collectJsFiles(full, out);
        } else if (entry.name.endsWith('.js')) {
            out.push(full);
        }
    }
    return out;
}

// 只取顶格（无缩进）的 function 声明 —— 嵌套在对象/类里的方法不算全局函数
const FUNC_RE = /^function\s+([A-Za-z_$][\w$]*)\s*\(/gm;

let pass = 0;
let fail = 0;

function check(name, ok, detail = '') {
    if (ok) {
        pass++;
        console.log('  ✓ ' + name);
    } else {
        fail++;
        console.log('  ✗ ' + name + (detail ? ' → ' + detail : ''));
    }
}

console.log('===== 跨文件同名函数检测 =====\n');

const files = collectJsFiles(base).sort();
const defs = new Map(); // 函数名 -> [文件路径...]

for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    let m;
    FUNC_RE.lastIndex = 0;
    while ((m = FUNC_RE.exec(src)) !== null) {
        const name = m[1];
        if (!defs.has(name)) defs.set(name, []);
        defs.get(name).push(path.relative(base, file));
    }
}

const duplicates = [...defs.entries()].filter(([, list]) => list.length > 1);

console.log(`[1] 扫描 ${files.length} 个 js 文件，共 ${defs.size} 个全局函数`);
check('存在被扫描到的全局函数', defs.size > 0);

console.log('\n[2] 全局函数无跨文件重复定义');
check(
    '无跨文件重复定义的全局函数',
    duplicates.length === 0,
    duplicates.map(([n, l]) => `${n} (${l.join(' & ')})`).join('; ')
);

if (duplicates.length > 0) {
    console.log('\n  重复定义明细：');
    for (const [name, list] of duplicates) {
        console.log(`    - ${name}: ${list.join(', ')}`);
    }
    console.log('\n  修复方式：保留一份，其余删除（保留后加载文件里的那份，删掉先加载的）。');
}

console.log('\n=========== 通过 ' + pass + ' / 失败 ' + fail + ' ===========');
process.exit(fail === 0 ? 0 : 1);
