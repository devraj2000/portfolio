(() => {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const scoreEl = document.getElementById('gameScore');
  const comboEl = document.getElementById('gameCombo');
  const livesEl = document.getElementById('gameLives');
  const bestEl = document.getElementById('gameBest');
  const startBtn = document.getElementById('gameStartBtn');
  const overlay = document.getElementById('gameOverlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayDesc = document.getElementById('overlayDesc');
  const overlayStartBtn = document.getElementById('overlayStartBtn');

  let bestScore = Number(localStorage.getItem('dr-api-defender-best') || 0);
  bestEl.textContent = bestScore;

  const state = {
    running: false,
    score: 0,
    combo: 1,
    lives: 3,
    speedMultiplier: 1,
    lastSpawn: 0,
    keys: { left: false, right: false }
  };

  const player = {
    w: 112,
    h: 18,
    x: canvas.width / 2 - 56,
    y: canvas.height - 34,
    speed: 7.5
  };

  const items = [];
  const particles = [];

  function spawnItem() {
    const roll = Math.random();
    let type = 'ok';
    if (roll > 0.84) type = 'jwt';
    else if (roll > 0.56) type = 'err';

    items.push({
      x: 40 + Math.random() * (canvas.width - 80),
      y: -24,
      r: type === 'jwt' ? 18 : 16,
      vy: (2.4 + Math.random() * 1.8) * state.speedMultiplier,
      type
    });
  }

  function spawnParticles(x, y, color) {
    for (let i = 0; i < 10; i++) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5,
        life: 1,
        color
      });
    }
  }

  function updateHud() {
    scoreEl.textContent = state.score;
    comboEl.textContent = `x${state.combo}`;
    livesEl.textContent = state.lives;
    if (state.score > bestScore) {
      bestScore = state.score;
      bestEl.textContent = bestScore;
      localStorage.setItem('dr-api-defender-best', String(bestScore));
    }
  }

  function resetGame() {
    state.running = true;
    state.score = 0;
    state.combo = 1;
    state.lives = 3;
    state.speedMultiplier = 1;
    state.lastSpawn = 0;
    items.length = 0;
    particles.length = 0;
    player.x = canvas.width / 2 - player.w / 2;
    overlay.classList.add('hidden');
    startBtn.textContent = 'Restart';
    updateHud();
  }

  function endGame() {
    state.running = false;
    overlayTitle.textContent = `Gateway Overloaded · Score: ${state.score}`;
    overlayDesc.textContent = `Best Score: ${bestScore}. Ready for another deployment?`;
    overlayStartBtn.textContent = 'Play Again';
    overlay.classList.remove('hidden');
  }

  function loop(ts) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < canvas.width; gx += 42) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, canvas.height);
      ctx.stroke();
    }

    if (state.running) {
      if (state.keys.left) player.x -= player.speed;
      if (state.keys.right) player.x += player.speed;
      player.x = Math.max(8, Math.min(canvas.width - player.w - 8, player.x));

      const spawnInterval = Math.max(360, 880 - state.score * 1.4);
      if (ts - state.lastSpawn > spawnInterval) {
        spawnItem();
        state.lastSpawn = ts;
      }

      state.speedMultiplier = 1 + Math.min(1.4, state.score / 450);

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy;

        // Collision with player
        const hitX = it.x + it.r > player.x && it.x - it.r < player.x + player.w;
        const hitY = it.y + it.r > player.y && it.y - it.r < player.y + player.h;

        if (hitX && hitY) {
          if (it.type === 'err') {
            state.lives -= 1;
            state.combo = 1;
            spawnParticles(it.x, it.y, '#ef4444');
            if (state.lives <= 0) {
              updateHud();
              endGame();
              break;
            }
          } else {
            const pts = it.type === 'jwt' ? 25 : 10;
            state.score += pts * state.combo;
            state.combo = Math.min(8, state.combo + 1);
            spawnParticles(it.x, it.y, it.type === 'jwt' ? '#f59e0b' : '#10b981');
          }
          items.splice(i, 1);
          updateHud();
          continue;
        }

        if (it.y - it.r > canvas.height) {
          if (it.type !== 'err') state.combo = 1;
          items.splice(i, 1);
          updateHud();
        }
      }
    }

    // Draw items
    for (const it of items) {
      ctx.beginPath();
      ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
      ctx.fillStyle = it.type === 'err' ? '#ef4444' : it.type === 'jwt' ? '#f59e0b' : '#10b981';
      ctx.fill();

      ctx.fillStyle = '#0b0d10';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.type === 'err' ? '500' : it.type === 'jwt' ? 'JWT' : '200', it.x, it.y);
    }

    // Draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.04;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 4, 4);
      ctx.globalAlpha = 1;
    }

    // Draw player paddle
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#f59e0b';
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(player.x, player.y, player.w, player.h, 9);
    ctx.fill();

    ctx.fillStyle = '#0b0d10';
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('API GATEWAY', player.x + player.w / 2, player.y + player.h / 2);

    requestAnimationFrame(loop);
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') state.keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') state.keys.right = true;
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') state.keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') state.keys.right = false;
  });

  function movePointer(clientX) {
    if (!state.running) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const x = (clientX - rect.left) * scaleX;
    player.x = Math.max(8, Math.min(canvas.width - player.w - 8, x - player.w / 2));
  }

  canvas.addEventListener('mousemove', (e) => movePointer(e.clientX), { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (e.touches[0]) movePointer(e.touches[0].clientX);
  }, { passive: true });

  startBtn.addEventListener('click', resetGame);
  overlayStartBtn.addEventListener('click', resetGame);

  requestAnimationFrame(loop);
})();
