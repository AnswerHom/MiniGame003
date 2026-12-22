// ===== 战斗场景 =====
// 注意：drawBattleArea / drawBattleDecorations 原本在 js/game.js 与本文件各有一份，
// 由于 index.html 中本文件加载更晚，js/game.js 中的副本是死代码，反而把
// v1.9.0 美术需求（圆形淡金色战斗区边框）覆盖成了矩形描边版。
// 现本文件保留唯一实现。
//
// 坐标系说明：render() 在调用本文件函数前已应用摄像机偏移（ctx.translate），
// 所以这里的坐标是世界坐标；屏幕中心对应 (game.camera.x, game.camera.y)。

// 绘制战斗区域边框
// v1.9.0 美术需求：战斗区域为圆形，淡金色双层边框
function drawBattleArea() {
    const ctx = game.ctx;

    // 战斗区域（圆形，随镜头中心）
    const centerX = game.camera.x;
    const centerY = game.camera.y;
    const radius = Math.min(game.width, game.height) * 0.4;

    // 外圈淡金色边框
    ctx.strokeStyle = 'rgba(218, 165, 32, 0.3)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();

    // 内圈边框
    ctx.strokeStyle = 'rgba(218, 165, 32, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 10, 0, Math.PI * 2);
    ctx.stroke();
}

// 绘制战斗装饰（飘落花瓣）
function drawBattleDecorations() {
    const ctx = game.ctx;
    const time = Date.now();

    // 摄像机偏移（把屏幕范围换算到世界坐标）
    const offsetX = game.width / 2 - game.camera.x;
    const offsetY = game.height / 2 - game.camera.y;

    // 飘落花瓣
    for (let i = 0; i < 15; i++) {
        const x = offsetX + (time / 30 + i * 60) % game.width;
        const y = offsetY + (time / 20 + i * 40) % game.height;
        ctx.fillStyle = 'rgba(255, 182, 193, 0.4)';
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
    }
}
