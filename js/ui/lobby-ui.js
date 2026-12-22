// ===== 大厅UI =====
// 注意：drawLobby 原本在 js/game.js 与 js/ui/ui.js 各有一份，
// 加载顺序不同会导致其中一份成为死代码。此处保留唯一实现。

// 绘制大厅
function drawLobby() {
    const ctx = game.ctx;
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, game.width, game.height);
    
    // 标题
    ctx.fillStyle = COLORS.ui.gold;
    ctx.font = 'bold 48px Microsoft YaHei';
    ctx.textAlign = 'center';
    ctx.fillText('仙剑肉鸽', game.width / 2, 80);
    
    // 顶部资源显示
    ctx.fillStyle = '#87ceeb';
    ctx.font = '20px Microsoft YaHei';
    ctx.textAlign = 'right';
    ctx.fillText('💎 ' + game.diamond, game.width - 20, 40);
    
    ctx.fillStyle = COLORS.ui.gold;
    ctx.fillText('💰 ' + game.gold, game.width - 150, 40);
    
    ctx.textAlign = 'center';
    
    // 队伍显示
    ctx.fillStyle = '#fff';
    ctx.font = '18px Microsoft YaHei';
    ctx.fillText('当前队伍 (' + game.team.length + '/5)', game.width / 2, 130);
    
    // 绘制已拥有角色
    const charList = CHARACTER_LIST;
    const teamStartX = game.width / 2 - 120;
    
    charList.forEach((char, i) => {
        const x = teamStartX + i * 120;
        const y = 200;
        const owned = game.gachaState.ownedCharacters.includes(char);
        const inTeam = game.team.includes(char);
        
        // 角色框
        ctx.fillStyle = owned ? getCharacterColor(char) : '#333';
        ctx.fillRect(x - 40, y - 30, 80, 80);
        
        // 如果在队伍中，显示选中边框
        if (inTeam) {
            ctx.strokeStyle = COLORS.ui.gold;
            ctx.lineWidth = 3;
            ctx.strokeRect(x - 43, y - 33, 86, 86);
        }
        
        if (owned) {
            const selected = inTeam;
            
            ctx.fillStyle = '#fff';
            ctx.font = '14px Microsoft YaHei';
            ctx.fillText(char, x, y + 65);
            
            // 选中标记
            if (selected) {
                ctx.fillStyle = '#44ff44';
                ctx.beginPath();
                ctx.arc(x + 35, y - 20, 10, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#fff';
                ctx.font = '12px Microsoft YaHei';
                ctx.fillText('✓', x + 35, y - 16);
            }
        } else {
            ctx.fillStyle = '#666';
            ctx.font = '12px Microsoft YaHei';
            ctx.fillText('未获得', x, y + 65);
        }
    });
    
    // 抽卡区域标题
    ctx.fillStyle = '#fff';
    ctx.font = '20px Microsoft YaHei';
    ctx.fillText('抽卡区域', game.width / 2, 330);
    
    // 绘制抽卡按钮
    // 单抽按钮
    ctx.fillStyle = game.diamond >= 20 ? '#4a5568' : '#333';
    ctx.fillRect(game.width / 2 - 200, game.height - 160, 160, 50);
    ctx.fillStyle = '#fff';
    ctx.font = '18px Microsoft YaHei';
    ctx.fillText('单抽 20💎', game.width / 2 - 120, game.height - 125);
    
    // 十连抽按钮
    ctx.fillStyle = game.diamond >= 180 ? '#4a5568' : '#333';
    ctx.fillRect(game.width / 2 + 40, game.height - 160, 160, 50);
    ctx.fillStyle = '#fff';
    ctx.fillText('十连 180💎', game.width / 2 + 120, game.height - 125);
    
    // 金币兑换钻石按钮
    ctx.fillStyle = game.gold >= 100 ? '#4a5568' : '#333';
    ctx.fillRect(game.width / 2 - 80, game.height - 100, 160, 35);
    ctx.fillStyle = '#fff';
    ctx.font = '14px Microsoft YaHei';
    ctx.fillText('100💰 → 10💎', game.width / 2, game.height - 75);
    
    // 开始游戏按钮
    if (game.team.length > 0) {
        ctx.fillStyle = COLORS.ui.gold;
        ctx.fillRect(game.width / 2 - 80, game.height - 50, 160, 35);
        ctx.fillStyle = '#000';
        ctx.font = '16px Microsoft YaHei';
        ctx.fillText('开始游戏', game.width / 2, game.height - 27);
    }
    
    // 抽卡结果展示
    if (game.gachaState.drawnCards.length > 0) {
        drawGachaResults();
    }
}
