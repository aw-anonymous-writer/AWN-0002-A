document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('magic-canvas');
  const area = document.getElementById('experience-area');
  const hint = document.getElementById('canvas-hint');
  const scoreEl = document.getElementById('score');
  const lifeEl = document.getElementById('life');
  const startBtn = document.getElementById('start-btn');
  if (!canvas || !area) return;

  const ctx = canvas.getContext('2d');
  let running = false;
  let score = 0;
  let life = 100;
  let orbs = [];
  let particles = [];
  let lastSpawn = 0;

  function resize() {
    canvas.width = area.clientWidth;
    canvas.height = area.clientHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const colors = [
    { name: 'red', hue: 0 },
    { name: 'blue', hue: 210 },
    { name: 'green', hue: 130 },
    { name: 'yellow', hue: 50 },
    { name: 'white', hue: 0, sat: 0 },
    { name: 'black', hue: 0, sat: 0, light: 15 }
  ];

  function spawnOrb() {
    const side = Math.floor(Math.random() * 4);
    let x, y;
    if (side === 0) { x = Math.random() * canvas.width; y = -20; }
    else if (side === 1) { x = canvas.width + 20; y = Math.random() * canvas.height; }
    else if (side === 2) { x = Math.random() * canvas.width; y = canvas.height + 20; }
    else { x = -20; y = Math.random() * canvas.height; }
    const c = colors[Math.floor(Math.random() * colors.length)];
    orbs.push({
      x, y,
      r: 12 + Math.random() * 8,
      speed: 0.6 + Math.random() * 0.8,
      hue: c.hue,
      sat: c.sat !== undefined ? c.sat : 70,
      light: c.light !== undefined ? c.light : 55,
      life: 1
    });
  }

  function drawCore() {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(232,230,240,0.15)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(196,181,253,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const hx = cx + 36 * Math.cos(a);
      const hy = cy + 36 * Math.sin(a);
      if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(167,139,250,0.4)';
    ctx.stroke();
  }

  area.addEventListener('click', (e) => {
    if (!running) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      const dx = mx - o.x, dy = my - o.y;
      if (dx * dx + dy * dy < (o.r + 10) * (o.r + 10)) {
        for (let p = 0; p < 12; p++) {
          const ang = Math.random() * Math.PI * 2;
          const sp = 1 + Math.random() * 2;
          particles.push({
            x: o.x, y: o.y,
            vx: Math.cos(ang) * sp,
            vy: Math.sin(ang) * sp,
            life: 1,
            hue: o.hue
          });
        }
        orbs.splice(i, 1);
        score++;
        scoreEl.textContent = score;
        break;
      }
    }
    if (hint) hint.style.opacity = '0';
  });

  startBtn.addEventListener('click', () => {
    running = true;
    score = 0;
    life = 100;
    orbs = [];
    particles = [];
    scoreEl.textContent = '0';
    lifeEl.textContent = '100';
    startBtn.textContent = '再挑戦';
    startBtn.style.display = 'none';
    if (hint) hint.style.opacity = '0';
  });

  function animate(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCore();

    if (running) {
      if (t - lastSpawn > 700 - Math.min(score * 8, 400)) {
        spawnOrb();
        lastSpawn = t;
      }

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      orbs.forEach(o => {
        const dx = cx - o.x;
        const dy = cy - o.y;
        const dist = Math.hypot(dx, dy) || 1;
        o.x += (dx / dist) * o.speed;
        o.y += (dy / dist) * o.speed;

        if (dist < 40) {
          life -= 8;
          lifeEl.textContent = Math.max(0, Math.round(life));
          orbs.splice(orbs.indexOf(o), 1);
          if (life <= 0) {
            running = false;
            startBtn.style.display = 'inline-block';
            startBtn.textContent = '再挑戦';
          }
        }

        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${o.hue}, ${o.sat}%, ${o.light}%, 0.85)`;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.stroke();
      });
    }

    particles = particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.03;
      if (p.life <= 0) return false;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 * p.life, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 70%, 70%, ${p.life})`;
      ctx.fill();
      return true;
    });

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
});
