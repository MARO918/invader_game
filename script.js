const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');

// ゲーム設定
let score = 0;
const player = { x: 280, y: 360, w: 40, h: 20, speed: 5 };
const missiles = [];
const invaders = [];
const particles = []; // 粉々になるエフェクト用

// 宇宙人(Invader)の初期配置
const invaderRows = 3;
const invaderCols = 8;
for (let i = 0; i < invaderCols; i++) {
    for (let j = 0; j < invaderRows; j++) {
        invaders.push({
            x: 50 + i * 60,
            y: 30 + j * 40,
            w: 30,
            h: 20,
            alive: true,
            direction: 1
        });
    }
}

// キー入力管理
const keys = {};
window.addEventListener('keydown', e => keys[e.key] = true);
window.addEventListener('keyup', e => keys[e.key] = false);

// パーティクル生成（粉々になる演出）
function createExplosion(x, y) {
    for (let i = 0; i < 10; i++) {
        particles.push({
            x: x + 15,
            y: y + 10,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4,
            life: 20
        });
    }
}

function update() {
    // プレイヤー移動
    if (keys['ArrowLeft'] && player.x > 0) player.x -= player.speed;
    if (keys['ArrowRight'] && player.x < canvas.width - player.w) player.x += player.speed;
    
    // ミサイル発射 (Enterキー)
    if (keys['Enter']) {
        if (missiles.length === 0 || missiles[missiles.length - 1].y < player.y - 50) {
            missiles.push({ x: player.x + player.w / 2 - 2, y: player.y, w: 4, h: 10 });
        }
    }

    // ミサイル移動と衝突判定
    missiles.forEach((m, mi) => {
        m.y -= 7;
        if (m.y < 0) missiles.splice(mi, 1);

        invaders.forEach((inv) => {
            if (inv.alive && m.x < inv.x + inv.w && m.x + m.w > inv.x && m.y < inv.y + inv.h && m.y + m.h > inv.y) {
                inv.alive = false;
                missiles.splice(mi, 1);
                score += 10;
                scoreEl.textContent = score;
                createExplosion(inv.x, inv.y); // 粉々にする
            }
        });
    });

    // 宇宙人の移動
    let edgeReached = false;
    invaders.forEach(inv => {
        if (inv.alive) {
            inv.x += inv.direction * 1;
            if (inv.x <= 0 || inv.x >= canvas.width - inv.w) edgeReached = true;
        }
    });

    if (edgeReached) {
        invaders.forEach(inv => {
            inv.direction *= -1;
            inv.y += 10;
        });
    }

    // パーティクル更新
    particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        if (p.life <= 0) particles.splice(i, 1);
    });
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // プレイヤー（自機）
    ctx.fillStyle = "#64b5f6"; // 落ち着いた青
    ctx.fillRect(player.x, player.y, player.w, player.h);

    // 宇宙人（紫色のドット風）
    ctx.fillStyle = "#9575cd"; // 紫色
    invaders.forEach(inv => {
        if (inv.alive) {
            ctx.fillRect(inv.x, inv.y, inv.w, inv.h);
            // ドット感を出すための小さな模様
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(inv.x + 5, inv.y + 5, 4, 4);
            ctx.fillRect(inv.x + 20, inv.y + 5, 4, 4);
            ctx.fillStyle = "#9575cd";
        }
    });

    // ミサイル
    ctx.fillStyle = "#ff8a65";
    missiles.forEach(m => ctx.fillRect(m.x, m.y, m.w, m.h));

    // パーティクル（粉々演出）
    ctx.fillStyle = "#9575cd";
    particles.forEach(p => {
        ctx.globalAlpha = p.life / 20;
        ctx.fillRect(p.x, p.y, 3, 3);
    });
    ctx.globalAlpha = 1.0;
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();