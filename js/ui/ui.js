// ===== 仙剑肉鸽 - UI系统 =====
// 注：大厅界面（drawLobby）已抽到 js/ui/lobby-ui.js，
//     战斗场景（drawBattleArea/drawBattleDecorations）已抽到 js/scene/battle.js。
//     本文件保留：菜单、抽卡结果、大地图、结束/胜利界面。

// 绘制菜单
function drawMenu() {
    const ctx = game.ctx;
    
    // 背景
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, game.width, game.height);
    
    // 标题
    ctx.fillStyle = COLORS.ui.gold;
    ctx.font = 'bold 48px Microsoft YaHei';
    ctx.textAlign = 'center';
    ctx.fillText('仙剑肉鸽', game.width / 2, game.height / 2 - 50);
    
    // 提示
    ctx.fillStyle = '#fff';
    ctx.font = '20px Microsoft YaHei';
    ctx.fillText('点击开始', game.width / 2, game.height / 2 + 20);
}

// 绘制抽卡结果
function drawGachaResults() {
    const ctx = game.ctx;
    const cards = game.gachaState.drawnCards;
    
    // 背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, game.width, game.height);
    
    // 标题
    ctx.fillStyle = COLORS.ui.gold;
    ctx.font = 'bold 36px Microsoft YaHei';
    ctx.textAlign = 'center';
    ctx.fillText('抽卡结果', game.width / 2, 100);
    
    // 绘制抽到的角色
    const startX = game.width / 2 - (cards.length * 80 + (cards.length - 1) * 20) / 2;
    
    cards.forEach((char, i) => {
        const x = startX + i * 100;
        const y = game.height / 2;
        
        // 角色框
        ctx.fillStyle = getCharacterColor(char);
        ctx.fillRect(x - 35, y - 50, 70, 90);
        
        // 角色名
        ctx.fillStyle = '#fff';
        ctx.font = '16px Microsoft YaHei';
        ctx.fillText(char, x, y + 60);
    });
    
    // 获得的卡牌
    if (game.gachaState.drawnCardsList && game.gachaState.drawnCardsList.length > 0) {
        ctx.fillStyle = '#fff';
        ctx.font = '18px Microsoft YaHei';
        ctx.fillText('获得卡牌:', game.width / 2, game.height / 2 + 120);
        
        const cardList = game.gachaState.drawnCardsList;
        const cardStartX = game.width / 2 - (cardList.length * 60 + (cardList.length - 1) * 10) / 2;
        
        cardList.forEach((cardName, i) => {
            const x = cardStartX + i * 70;
            const cardY = game.height / 2 + 140;
            
            // cardName 是字符串，从 CARD_DATA 获取稀有度
            const cardData = CARD_DATA[cardName] || {};
            const rarity = cardData.rarity || '普通';
            // 显示名优先取 cardData.name（同名卡牌用独立 id 区分时使用）
            const displayName = cardData.name || cardName;

            ctx.fillStyle = getCardColor(rarity);
            ctx.fillRect(x - 25, cardY - 15, 50, 30);

            ctx.fillStyle = '#fff';
            ctx.font = '12px Microsoft YaHei';
            ctx.fillText(displayName.substring(0, 4), x, cardY + 5);
        });
    }
}

// 绘制区域小地图（右上角，显示当前区域）
function drawRegionMiniMap() {
    const ctx = game.ctx;
    const mapSize = 80;
    const mapX = game.width - mapSize - 20;
    const mapY = 60;
    
    // 背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(mapX, mapY, mapSize, mapSize);
    
    // 区域颜色
    const region = game.regions[game.currentRegion];
    ctx.fillStyle = region.background;
    ctx.fillRect(mapX + 5, mapY + 5, mapSize - 10, mapSize - 10);
    
    // 当前区域标记
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(mapX + mapSize / 2, mapY + mapSize / 2, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // 区域名
    ctx.fillStyle = '#fff';
    ctx.font = '10px Microsoft YaHei';
    ctx.textAlign = 'center';
    ctx.fillText(region.name, mapX + mapSize / 2, mapY + mapSize + 12);
}



// 绘制大地图
function drawMap() {
    const ctx = game.ctx;
    const region = game.regions[game.currentRegion];
    
    // 背景
    ctx.fillStyle = region.background;
    ctx.fillRect(0, 0, game.width, game.height);
    
    // 装饰效果
    if (region.decoration === 'flowers') {
        for (let i = 0; i < 20; i++) {
            const x = (Date.now() / 50 + i * 50) % game.width;
            const y = (Date.now() / 30 + i * 40) % game.height;
            ctx.fillStyle = 'rgba(255, 182, 193, 0.5)';
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    } else if (region.decoration === 'fire') {
        for (let i = 0; i < 15; i++) {
            const x = Math.sin(Date.now() / 1000 + i) * 100 + game.width / 2;
            const y = Math.cos(Date.now() / 800 + i * 2) * 50 + game.height / 2 + 100;
            ctx.fillStyle = 'rgba(255, 200, 100, 0.8)';
            ctx.beginPath();
            ctx.arc(x, y, 2 + Math.sin(Date.now() / 200 + i) * 1, 0, Math.PI * 2);
            ctx.fill();
        }
    } else if (region.decoration === 'fireflies') {
        for (let i = 0; i < 25; i++) {
            const x = (Math.sin(Date.now() / 800 + i * 0.5) * 200 + game.width / 2);
            const y = (Math.cos(Date.now() / 600 + i * 0.7) * 150 + game.height / 2);
            ctx.fillStyle = `rgba(100, 255, 100, ${0.3 + Math.sin(Date.now() / 300 + i) * 0.3})`;
            ctx.beginPath();
            ctx.arc(x, y, 2 + Math.sin(Date.now() / 200 + i) * 1, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // 标题
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 36px Microsoft YaHei';
    ctx.textAlign = 'center';
    ctx.fillText('选择区域', game.width / 2, 60);
    
    // 绘制区域卡片
    const regions = Object.keys(game.regions);
    const cardWidth = 200;
    const cardHeight = 250;
    const startX = game.width / 2 - (regions.length * cardWidth + (regions.length - 1) * 30) / 2;
    const cardY = game.height / 2 - cardHeight / 2;
    
    regions.forEach((regionName, i) => {
        const x = startX + i * (cardWidth + 30);
        const r = game.regions[regionName];
        
        // 卡片背景
        ctx.fillStyle = r.unlocked ? '#3d3d5c' : '#2d2d3c';
        ctx.fillRect(x, cardY, cardWidth, cardHeight);
        
        // 边框
        ctx.strokeStyle = r.unlocked ? '#ffd700' : '#555';
        ctx.lineWidth = game.currentRegion === regionName ? 4 : 2;
        ctx.strokeRect(x, cardY, cardWidth, cardHeight);
        
        // 区域名
        ctx.fillStyle = r.unlocked ? '#ffd700' : '#888';
        ctx.font = 'bold 24px Microsoft YaHei';
        ctx.fillText(r.name, x + cardWidth / 2, cardY + 40);
        
        // 波次范围
        ctx.fillStyle = '#aaa';
        ctx.font = '16px Microsoft YaHei';
        ctx.fillText(r.startWave + '-' + r.endWave + '波', x + cardWidth / 2, cardY + 80);
        
        // 状态
        if (r.completed) {
            ctx.fillStyle = '#44ff44';
            ctx.font = '18px Microsoft YaHei';
            ctx.fillText('✓ 已通关', x + cardWidth / 2, cardY + 120);
        } else if (!r.unlocked) {
            ctx.fillStyle = '#888';
            ctx.font = '18px Microsoft YaHei';
            ctx.fillText('🔒 未解锁', x + cardWidth / 2, cardY + 120);
        } else {
            ctx.fillStyle = '#4a90d9';
            ctx.font = '18px Microsoft YaHei';
            ctx.fillText('进行中', x + cardWidth / 2, cardY + 120);
        }
        
        // 难度星星
        let stars = '';
        if (r.endWave <= 10) stars = '⭐';
        else if (r.endWave <= 20) stars = '⭐⭐';
        else stars = '⭐⭐⭐';
        ctx.fillStyle = '#ffd700';
        ctx.font = '20px Microsoft YaHei';
        ctx.fillText(stars, x + cardWidth / 2, cardY + 160);
        
        // 进入按钮
        if (r.unlocked) {
            ctx.fillStyle = r.completed ? '#44aa44' : '#4a90d9';
            ctx.fillRect(x + 30, cardY + 180, cardWidth - 60, 40);
            ctx.fillStyle = '#fff';
            ctx.font = '18px Microsoft YaHei';
            ctx.fillText(r.completed ? '重复挑战' : '进入', x + cardWidth / 2, cardY + 207);
        }
        
        // 存储位置
        r.uiX = x;
        r.uiY = cardY;
        r.uiW = cardWidth;
        r.uiH = cardHeight;
    });
    
    // 小地图（右上角，显示当前区域）
    drawRegionMiniMap();
    
    // 肉鸽按钮
    drawBattleRogueButton();
}

// ===== 结束界面 =====

// 绘制游戏结束
function drawGameOver() {
    const ctx = game.ctx;
    
    // 遮罩
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, game.width, game.height);
    
    // 游戏结束文字
    ctx.fillStyle = '#e53e3e';
    ctx.font = 'bold 48px Microsoft YaHei';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', game.width / 2, game.height / 3);
    
    // 存活波次
    ctx.fillStyle = '#fff';
    ctx.font = '24px Microsoft YaHei';
    ctx.fillText('存活波次: ' + game.wave, game.width / 2, game.height / 2);
    
    // 获得金币
    ctx.fillStyle = COLORS.ui.gold;
    ctx.fillText('获得金币: ' + game.gold, game.width / 2, game.height / 2 + 40);
    
    // 返回大厅按钮（点击区域见 game.js 中 game.state === 'gameover' 分支）
    ctx.fillStyle = '#4a5568';
    ctx.fillRect(game.width / 2 - 80, game.height / 2 + 100, 160, 50);
    ctx.fillStyle = '#fff';
    ctx.font = '20px Microsoft YaHei';
    ctx.fillText('返回大厅', game.width / 2, game.height / 2 + 133);
}

// 绘制胜利界面（v2.3.3 第12波BOSS战通关）
// 注：早期重构误删了本函数，导致通关时 gameLoop 调用 drawVictory() 抛 ReferenceError
function drawVictory() {
    const ctx = game.ctx;
    
    // 半透明遮罩
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, game.width, game.height);
    
    // 标题
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 48px Microsoft YaHei';
    ctx.textAlign = 'center';
    ctx.fillText('🎉 通关成功！', game.width / 2, game.height / 2 - 80);
    
    // 副标题
    ctx.fillStyle = '#fff';
    ctx.font = '24px Microsoft YaHei';
    ctx.fillText('恭喜击败BOSS，完成全部12波挑战！', game.width / 2, game.height / 2 - 30);
    
    // 统计
    ctx.font = '20px Microsoft YaHei';
    ctx.fillText('获得金币: ' + game.gold, game.width / 2, game.height / 2 + 30);
    
    // 返回大厅按钮（点击区域见 game.js 中 game.state === 'victory' 分支）
    ctx.fillStyle = '#4a5568';
    ctx.fillRect(game.width / 2 - 80, game.height / 2 + 100, 160, 50);
    ctx.fillStyle = '#fff';
    ctx.font = '20px Microsoft YaHei';
    ctx.fillText('返回大厅', game.width / 2, game.height / 2 + 133);
}
