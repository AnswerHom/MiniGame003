// ===== 仙剑肉鸽 - 全局配置 =====

// 画布配置
const CONFIG = {
    width: window.innerWidth,
    height: window.innerHeight,
    pixelRatio: window.devicePixelRatio || 1
};

// 颜色配置
const COLORS = {
    background: '#0f0f1a',
    ui: {
        primary: '#9f7aea',
        secondary: '#4a5568',
        gold: '#ffd700',
        hp: '#44ff44',
        hpLow: '#ff4444',
        exp: '#4a90d9',
        spirit: '#87ceeb'
    }
};

// 角色属性
// 角色颜色配置
const PLAYER_COLORS = {
    '李逍遥': '#4169E1',  // 蓝色
    '赵灵垚': '#FF69B4',  // 粉色
    '阿奴': '#9370DB'     // 紫色
};

// 获取角色颜色
function getCharacterColor(char) {
    return PLAYER_COLORS[char] || '#666';
}

const CHARACTERS = {
    李逍遥: {
        name: '李逍遥',
        role: '剑客',
        hp: 800,
        attack: 100,  // v2.31.0: 120 → 100
        attackSpeed: 1.0,
        moveSpeed: 85,
        attackRange: 80,
        critRate: 0.1,
        critDamage: 1.5,
        // v2.19.0 初始只带普通技能1（飞剑术），御剑术需抽取
        skills: ['飞剑术']
    },
    赵灵儿: {
        name: '赵灵儿',
        role: '药师',
        hp: 600,
        attack: 80,
        attackSpeed: 0.8,
        moveSpeed: 70,
        attackRange: 150,
        critRate: 0.05,
        critDamage: 1.3,
        // v2.12.0 初始只带普通技能1，大招和技能2需抽取
        skills: ['五雷咒']
    },
    阿奴: {
        name: '阿奴',
        role: '巫师',
        hp: 600,
        attack: 150,
        attackSpeed: 0.8,
        moveSpeed: 75,
        attackRange: 120,
        critRate: 0.15,
        critDamage: 1.6,
        // v2.12.0 初始只带普通技能1，大招和技能2需抽取
        skills: ['风雪冰天']
    }
};

// 技能配置
const SKILLS = {
    飞剑术: {
        name: '飞剑术',
        type: 'attack',
        damagePercent: 1.5,
        range: 200,
        cooldown: 1.5,
        description: '向前方发射一道直线剑气'
    },
    御剑术: {
        name: '御剑术',
        type: 'homing',  // v2.19.0 追踪技能
        damagePercent: 1.5,
        range: 5000,  // v2.21.0 全屏飞行，无范围限制
        cooldown: 2.0,
        description: '金色飞剑自动追踪最近敌人，全屏飞行'
    },
    // v2.27.0 万剑诀
    万剑诀: {
        name: '万剑诀',
        type: 'meteors',  // 陨石/剑雨类型
        damagePercent: 2.0,
        range: 150,
        cooldown: 60,
        meteorCount: 5,
        description: '5把飞剑斜向下砸向目标区域，范围伤害'
    },
    五雷咒: {
        name: '五雷咒',
        type: 'attack',
        damagePercent: 1.0,
        range: 120,
        cooldown: 1.5,
        description: '雷系攻击技能'
    },
    观音咒: {
        name: '观音咒',
        type: 'heal',
        healPercent: 0.6,
        range: 100,
        cooldown: 3,
        description: '恢复范围内队友生命'
    },
    还魂咒: {
        name: '还魂咒',
        type: 'revive',
        cooldown: 120,
        description: '复活死亡队友'
    },
    风雪冰天: {
        name: '风雪冰天',
        type: 'fan',
        damagePercent: 1.2,
        range: 150,
        fanAngle: 60,
        projectileCount: 5,
        speed: 300,
        cooldown: 2,
        slowDuration: 1,
        slowAmount: 0.3,
        description: '扇形冰锥攻击'
    },
    雷劫: {
        name: '雷劫',
        type: 'ground',
        damagePercent: 1.8,
        radius: 60,
        delay: 0.3,
        cooldown: 3,
        description: '指定区域降下雷电'
    },
    阴阳逆转: {
        name: '阴阳逆转',
        type: 'knockback',
        damagePercent: 1.0,
        radius: 150,
        knockbackDist: 100,
        duration: 0.5,
        cooldown: 25,
        description: '弹开范围内敌人'
    }
};

// 肉鸽卡牌数据
const CARD_DATA = {
    // 李逍遥 - 飞剑术卡牌（普通1）
    // 注意：「锋芒毕露」「万剑齐发」与万剑诀的同名卡重名，
    // JS 对象字面量同名 key 后者覆盖前者 → 飞剑术这两张卡会被顶掉、永久失效。
    // 因此飞剑术版本使用独立 id，显示名用 name 字段（UI 优先取 name）。
    '锋芒毕露_飞剑术': { name: '锋芒毕露', skill: '飞剑术', effect: 'damage', value: 0.2, rarity: '普通', desc: '飞剑术伤害+20%' },
    '分光化影': { skill: '飞剑术', effect: 'projectileCount', value: 1, rarity: '稀有', desc: '飞剑术发射数量+1' },
    '定身咒': { skill: '飞剑术', effect: 'stun', value: 1, rarity: '稀有', desc: '飞剑术命中目标定身1秒' },
    '万剑齐发_飞剑术': { name: '万剑齐发', skill: '飞剑术', effect: 'spread', value: 3, rarity: '史诗', desc: '飞剑术变成散射3道' },
    
    // 李逍遥 - 御剑术卡牌（普通2，追踪）
    '剑荡八荒': { skill: '御剑术', effect: 'damage', value: 0.3, rarity: '普通', desc: '御剑术伤害+30%' },
    '剑影追踪': { skill: '御剑术', effect: 'homingRange', value: 100, rarity: '稀有', desc: '追踪距离+100' },
    '迟滞之阵': { skill: '御剑术', effect: 'slow', value: 0.3, rarity: '稀有', desc: '命中减速30%' },
    '穿心一箭': { skill: '御剑术', effect: 'pierce', value: 1, rarity: '史诗', desc: '穿透1个目标' },
    
    // 李逍遥 - 万剑诀卡牌
    '万剑齐发': { skill: '万剑诀', effect: 'projectileCount', value: 3, rarity: '普通', desc: '万剑诀飞剑数量+3' },
    '剑雨滂沱': { skill: '万剑诀', effect: 'range', value: 0.5, rarity: '稀有', desc: '万剑诀范围+50%' },
    '锋芒毕露': { skill: '万剑诀', effect: 'damage', value: 0.3, rarity: '稀有', desc: '万剑诀伤害+30%' },
    '震颤大地': { skill: '万剑诀', effect: 'slow', value: 0.3, duration: 3, rarity: '史诗', desc: '万剑诀命中减速30%，持续3秒' },
    
    // 赵灵儿 - 五雷咒卡牌
    '雷光普照': { skill: '五雷咒', effect: 'heal', value: 0.3, rarity: '普通', desc: '治疗量+30%' },
    '群体治愈': { skill: '五雷咒', effect: 'range', value: 0.3, rarity: '稀有', desc: '治疗范围+30%' },
    '持续治疗': { skill: '五雷咒', effect: 'hot', value: 0.3, rarity: '稀有', desc: '额外产生持续恢复' },
    // 与阿奴的技能卡「雷劫」重名 → 用独立 id，显示名用 name 字段
    '雷劫_五雷咒': { name: '雷劫', skill: '五雷咒', effect: 'attack', value: 0.5, rarity: '史诗', desc: '可攻击敌人' },
    
    // 赵灵儿 - 观音咒卡牌
    '金刚护体': { skill: '观音咒', effect: 'shield', value: 0.3, rarity: '普通', desc: '护盾量+30%' },
    '护盾强化': { skill: '观音咒', effect: 'shieldDuration', value: 3, rarity: '普通', desc: '护盾持续时间+3秒' },
    '反射护盾': { skill: '观音咒', effect: 'reflect', value: 0.1, rarity: '稀有', desc: '受到攻击时反弹10%' },
    '水灵护盾': { skill: '观音咒', effect: 'slowOnBreak', value: 0.3, rarity: '稀有', desc: '护盾破碎时减速敌人' },
    
    // 赵灵儿 - 圣灵复活卡牌
    '复活祝福': { skill: '圣灵复活', effect: 'attackSpeed', value: 0.2, rarity: '普通', desc: '复活后攻速+20%' },
    '群体复活': { skill: '圣灵复活', effect: 'reviveCount', value: 1, rarity: '史诗', desc: '可复活2人' },
    '快速复活': { skill: '圣灵复活', effect: 'cooldown', value: -10, rarity: '稀有', desc: '冷却-10秒' },
    '复活传承': { skill: '圣灵复活', effect: 'reviveHp', value: 0.5, rarity: '稀有', desc: '复活时恢复50%生命' },
    
    // 阿奴 - 风雪冰天卡牌 v2.32.0
    '冰魄银光': { skill: '风雪冰天', effect: 'damage', value: 0.2, rarity: '普通', desc: '伤害+20%' },
    '寒冰领域': { skill: '风雪冰天', effect: 'range', value: 30, rarity: '稀有', desc: '冰锥射程+30px' },
    '冰封千里': { skill: '风雪冰天', effect: 'fanAngle', value: 30, rarity: '稀有', desc: '扇形角度60°→90°' },
    '冰雪加身': { skill: '风雪冰天', effect: 'attackSpeed', value: 0.15, rarity: '史诗', desc: '攻击速度+15%' },
    
    // 阿奴 - 雷劫卡牌 v2.32.0
    '天雷滚滚': { skill: '雷劫', effect: 'damage', value: 0.3, rarity: '普通', desc: '伤害+30%' },
    '雷神之怒': { skill: '雷劫', effect: 'radius', value: 20, rarity: '稀有', desc: '雷电半径+20px' },
    '麻痹之雷': { skill: '雷劫', effect: 'stun', value: 0.5, rarity: '稀有', desc: '命中目标定身0.5秒' },
    '引雷诀': { skill: '雷劫', effect: 'pierce', value: 1, rarity: '史诗', desc: '雷电可穿透1个目标' },
    
    // 阿奴 - 阴阳逆转卡牌 v2.32.0
    '阴阳相生': { skill: '阴阳逆转', effect: 'damage', value: 0.3, rarity: '普通', desc: '伤害+30%' },
    '气震山河': { skill: '阴阳逆转', effect: 'range', value: 30, rarity: '稀有', desc: '弹开半径+30px' },
    // v2.32.0 fix: 使用独立效果类型 selfShield，与观音咒的 shield（护盾量加成）区分
    '护体神光': { skill: '阴阳逆转', effect: 'selfShield', value: 0.3, rarity: '稀有', desc: '弹开时获得护盾（吸收30%最大生命值，持续3秒）' },
    '阴阳轮回': { skill: '阴阳逆转', effect: 'cooldown', value: -10, rarity: '史诗', desc: '大招冷却-10秒' },
    
    // v2.12.0 技能抽取 - 技能卡（抽到后装备到角色）
    '御剑术': { skill: '御剑术', effect: 'equipSkill', rarity: '普通', desc: '装备技能：御剑术', char: '李逍遥' },
    '万剑诀': { skill: '万剑诀', effect: 'equipSkill', rarity: '史诗', desc: '装备技能：万剑诀', char: '李逍遥' },
    '观音咒': { skill: '观音咒', effect: 'equipSkill', rarity: '稀有', desc: '装备技能：观音咒', char: '赵灵儿' },
    '圣灵复活': { skill: '圣灵复活', effect: 'equipSkill', rarity: '史诗', desc: '装备技能：圣灵复活', char: '赵灵儿' },
    '雷劫': { skill: '雷劫', effect: 'equipSkill', rarity: '稀有', desc: '装备技能：雷劫', char: '阿奴' },
    '阴阳逆转': { skill: '阴阳逆转', effect: 'equipSkill', rarity: '史诗', desc: '装备技能：阴阳逆转', char: '阿奴' }
};

// 卡牌稀有度颜色
const CARD_RARITY_COLORS = {
    '普通': '#44ff44',
    '稀有': '#4a90d9',
    '史诗': '#9400D3',
    '传说': '#ffd700'
};

// 肉鸽卡牌列表（抽卡池）
// 注意：这里存的是 CARD_DATA 的 key（唯一 id），显示名请用 CARD_DATA[key].name
const CARDS = {
    飞剑术: ['锋芒毕露_飞剑术', '分光化影', '定身咒', '万剑齐发_飞剑术'],
    御剑术: ['剑荡八荒', '剑影追踪', '迟滞之阵', '穿心一箭'],
    万剑诀: ['万剑齐发', '剑雨滂沱', '锋芒毕露', '震颤大地'],
    五雷咒: ['雷光普照', '群体治愈', '持续治疗', '雷劫_五雷咒'],
    观音咒: ['金刚护体', '护盾强化', '反射护盾', '水灵护盾'],
    圣灵复活: ['复活祝福', '群体复活', '快速复活', '复活传承'],
    风雪冰天: ['冰魄银光', '寒冰领域', '冰封千里', '冰雪加身'],
    雷劫: ['天雷滚滚', '雷神之怒', '麻痹之雷', '引雷诀'],
    阴阳逆转: ['阴阳相生', '气震山河', '护体神光', '阴阳轮回']
    // 注意：v2.20.0 已移除通用卡牌/功能卡牌，此处不再保留「通用」「功能」两个池，
    // 否则 getRandomCard() 会抽到 CARD_DATA 中已不存在的卡牌（如「身轻如燕」）。
};

// 获取卡牌颜色
function getCardColor(rarity) {
    const colors = {
        '普通': '#44ff44',
        '稀有': '#4a90d9',
        '史诗': '#9400D3',
        '传说': '#ffd700'
    };
    return colors[rarity] || '#fff';
}


