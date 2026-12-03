// ===== 仙剑肉鸽 - 肉鸽卡牌效果管理 (v2.32.0) =====
// 统一维护「卡牌效果类型 -> 技能效果字段」的映射关系。
// v2.32.0 之前，applyCardEffects()（开局统一应用）与 applySingleCardEffect()（战斗中即时应用）
// 各自维护一份 switch，两份逻辑逐渐不一致，导致部分卡牌效果完全失效。
// 现统一收敛到本模块，任何新增效果类型只需在此登记一次。

const CardEffectMgr = {
    // 创建某技能的效果容器（默认值）
    createSkillEffects() {
        return {
            // 通用
            damageBonus: 0,      // 伤害加成（加算）
            attackSpeed: 1,      // 攻速倍率（乘法）
            moveSpeed: 0,        // 移动速度加成（全局）
            critRate: 0,         // 暴击率加成
            critDamage: 0,       // 暴击伤害加成
            damageReduction: 0,  // 伤害减免（全局）
            healBonus: 0,        // 治疗量加成
            shieldBonus: 0,      // 护盾量加成（观音咒）
            projectileCount: 0,  // 投射物数量加成
            spread: 0,           // 散射加成
            stun: 0,             // 定身时长
            pierce: 0,           // 穿透数量
            range: 0,            // 射程/范围加成
            duration: 0,         // 持续时间加成
            // v2.32.0
            fanAngle: 0,         // 扇形角度加成（风雪冰天·冰封千里）
            knockback: 0,        // 击退距离加成（阴阳逆转）
            selfShield: 0,       // 自身护盾（阴阳逆转·护体神光，与观音咒 shieldBonus 区分）
            hot: 0,              // 持续治疗强度
            reflect: 0,          // 反射护盾比例
            slowOnBreak: 0,      // 护盾破碎减速强度
            slowDuration: 0,     // 减速持续时间
            slow: 0,             // 减速强度
            radius: 0,           // 半径加成（雷劫·雷神之怒）
            cooldown: 0          // 冷却调整（阴阳轮回）
        };
    },

    // 把单个效果类型累加到技能效果容器
    // 返回 true 表示该效果已被处理
    applyToSkillEffects(skillEffects, effect, value) {
        switch (effect) {
            case 'damage':
                skillEffects.damageBonus += value;
                return true;
            case 'attack':
                // 「雷劫」卡（赵灵儿·五雷咒）：伤害+50%
                // 五雷咒本身就是 attack 类型技能，故映射到伤害加成
                skillEffects.damageBonus += value;
                return true;
            case 'attackSpeed':
                skillEffects.attackSpeed *= (1 + value);
                return true;
            case 'critRate':
                skillEffects.critRate += value;
                return true;
            case 'critDamage':
                skillEffects.critDamage += value;
                return true;
            case 'heal':
                skillEffects.healBonus += value;
                return true;
            case 'shield':
                // 观音咒：护盾量加成
                skillEffects.shieldBonus += value;
                return true;
            case 'projectileCount':
                skillEffects.projectileCount += value;
                return true;
            case 'spread':
                skillEffects.spread += value;
                return true;
            case 'stun':
                skillEffects.stun += value;
                return true;
            case 'pierce':
                skillEffects.pierce += value;
                return true;
            case 'range':
                skillEffects.range += value;
                return true;
            case 'duration':
                skillEffects.duration += value;
                return true;
            case 'hot':
                skillEffects.hot += value;
                return true;
            case 'reflect':
                skillEffects.reflect += value;
                return true;
            case 'slowOnBreak':
                skillEffects.slowOnBreak += value;
                return true;
            case 'slow':
                skillEffects.slow += value;
                return true;
            case 'radius':
                skillEffects.radius += value;
                return true;
            case 'fanAngle':
                skillEffects.fanAngle += value;
                return true;
            case 'knockback':
                skillEffects.knockback += value;
                return true;
            case 'selfShield':
                skillEffects.selfShield += value;
                return true;
            case 'cooldown':
                skillEffects.cooldown += value;
                return true;
            default:
                return false;
        }
    },

    // 应用一张卡牌到玩家（单卡即时生效路径）
    // 返回 true 表示该卡牌产生了效果
    applyToPlayer(player, cardName) {
        const cardData = CARD_DATA[cardName];
        if (!cardData) return false;

        // 装备技能卡不是增幅效果
        if (cardData.effect === 'equipSkill') return false;

        const effect = cardData.effect;
        const value = cardData.value;
        const skillName = cardData.skill;

        if (!player.cardEffects) player.cardEffects = {};
        if (!player.cardEffects[skillName]) {
            player.cardEffects[skillName] = this.createSkillEffects();
        }
        const skillEffects = player.cardEffects[skillName];

        // 补齐缺失的默认字段，避免旧数据/半初始化对象导致 `undefined + value` = NaN，
        // 而 NaN 会被 `|| 0` 静默吞掉，导致卡牌效果完全失效
        const defaults = this.createSkillEffects();
        for (const key in defaults) {
            if (skillEffects[key] === undefined || skillEffects[key] === null) {
                skillEffects[key] = defaults[key];
            }
        }

        this.applyToSkillEffects(skillEffects, effect, value);

        // 全局属性类效果直接作用于玩家
        switch (effect) {
            case 'moveSpeed':
                player.moveSpeed = (player.moveSpeed || 150) + value;
                break;
            case 'damageReduction':
                player.damageReduction = (player.damageReduction || 0) + value;
                break;
        }

        // 带持续时间的减速类卡牌
        if (effect === 'slow' && cardData.duration) {
            skillEffects.slowDuration = cardData.duration;
        }

        return true;
    }
};
