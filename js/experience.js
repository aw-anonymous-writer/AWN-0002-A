document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('magic-canvas');
  const area = document.getElementById('experience-area');
  const hint = document.getElementById('canvas-hint');
  const scoreEl = document.getElementById('score');
  const lifeEl = document.getElementById('life');
  const comboEl = document.getElementById('combo');
  const startBtn = document.getElementById('start-btn');
  if (!canvas || !area) return;

  const ctx = canvas.getContext('2d');
  let running = false;
  let score = 0;
  let life = 100;
  let combo = 0;
  let comboTimer = 0;
  let orbs = [];
  let particles = [];
  let floats = [];
  let lastSpawn = 0;
  let corePulse = 0;
  let screenFlash = 0;
  let mouseX = 0, mouseY = 0;

  function resize() {
    canvas.width = area.clientWidth;
    canvas.height = area.clientHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const colorDefs = [
    { name: 'red', hue: 0, nameJP: '炎' },
    { name: 'blue', hue: 210, nameJP: '水' },
    { name: 'green', hue: 130, nameJP: '風' },
    { name: 'yellow', hue: 50, nameJP: '雷' },
    { name: 'white', hue: 0, sat: 0, light: 85, nameJP: '光' },
    { name: 'black', hue: 0, sat: 0, light: 20, nameJP: '闇' }
  ];

  function spawnOrb() {
    const side = Math.floor(Math.random() * 4);
    let x, y;
    const margin = 30;
    if (side === 0) { x = Math.random() * canvas.width; y = -margin; }
    else if (side === 1) { x = canvas.width + margin; y = Math.random() * canvas.height; }
    else if (side === 2) { x = Math.random() * canvas.width; y = canvas.height + margin; }
    else { x = -margin; y = Math.random() * canvas.height; }

    const c = colorDefs[Math.floor(Math.random() * colorDefs.length)];
    const typeRoll = Math.random();
    let type = 'normal', hits = 1, speedMul = 1, sizeMul = 1, scoreMul = 1;
    if (typeRoll > 0.75) { type = 'tough'; hits = 2; speedMul = 0.7; sizeMul = 1.2; scoreMul = 2; }
    else if (typeRoll > 0.55) { type = 'fast'; speedMul = 1.6; sizeMul = 0.85; scoreMul = 1.5; }
    else if (typeRoll > 0.92) { type = 'elite'; hits = 3; speedMul = 0.5; sizeMul = 1.5; scoreMul = 4; }

    orbs.push({
      x, y,
      r: (14 + Math.random() * 6) * sizeMul,
      speed: (0.55 + Math.random() * 0.5) * speedMul,
      hue: c.hue,
      sat: c.sat !== undefined ? c.sat : 72,
      light: c.light !== undefined ? c.light : 58,
      hits,
      maxHits: hits,
      type,
      scoreMul,
      rot: Math.random() * Math.PI * 2,
      trail: []
    });
  }

  function drawCore(cx, cy, t) {
    corePulse *= 0.92;
    const pulse = 1 + corePulse * 0.15;
    const rot = t * 0.0008;

    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, (48 + i * 18) * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(167,139,250,${0.12 - i * 0.03})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    for (let layer = 0; layer < 2; layer++) {
      const size = (32 - layer * 8) * pulse;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + layer * 0.3;
        const hx = size * Math.cos(a);
        const hy = size * Math.sin(a);
        if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(196,181,253,${0.45 - layer * 0.15})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = `rgba(167,139,250,${0.06})`;
      ctx.fill();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, 22 * pulse, 0, Math.PI * 2);
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 22 * pulse);
    grad.addColorStop(0, 'rgba(232,230,240,0.9)');
    grad.addColorStop(0.6, 'rgba(196,181,253,0.4)');
    grad.addColorStop(1, 'rgba(167,139,250,0.1)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,230,240,0.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function drawOrb(o) {
    o.trail.forEach((p, i) => {
      const a = (1 - i / o.trail.length) * 0.3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, o.r * 0.4 * a, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${o.hue}, ${o.sat}%, ${o.light}%, ${a})`;
      ctx.fill();
    });

    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(o.rot);

    const hitsLeft = o.hits / o.maxHits;
    ctx.beginPath();
    ctx.arc(0, 0, o.r, 0, Math.PI * 2);
    const og = ctx.createRadialGradient(0, 0, 0, 0, 0, o.r);
    og.addColorStop(0, `hsla(${o.hue}, ${o.sat}%, ${Math.min(o.light + 20, 90)}%, 0.95)`);
    og.addColorStop(1, `hsla(${o.hue}, ${o.sat}%, ${o.light}%, 0.75)`);
    ctx.fillStyle = og;
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const hx = o.r * 0.65 * Math.cos(a);
      const hy = o.r * 0.65 * Math.sin(a);
      if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.strokeStyle = `rgba(255,255,255,${0.4 * hitsLeft})`;
    ctx.lineWidth = 1;
    ctx.stroke();

    if (o.hits < o.maxHits) {
      ctx.beginPath();
      ctx.moveTo(-o.r * 0.3, -o.r * 0.2);
      ctx.lineTo(o.r * 0.1, o.r * 0.4);
      ctx.lineTo(o.r * 0.4, -o.r * 0.1);
      ctx.strokeStyle = `rgba(232,230,240,0.6)`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    ctx.restore();
  }

  function explode(o, mx, my) {
    const count = 18 + o.maxHits * 6;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const sp = 1.5 + Math.random() * 3.5;
      particles.push({
        x: o.x, y: o.y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        life: 1,
        size: 2 + Math.random() * 3,
        hue: Math.random() > 0.4 ? o.hue : 270,
        type: Math.random() > 0.7 ? 'hex' : 'dot'
      });
    }
    corePulse = 1;
    screenFlash = 0.25;

    const gained = Math.round(10 * o.scoreMul * (1 + combo * 0.3));
    score += gained;
    combo++;
    comboTimer = 90;
    scoreEl.textContent = score;
    if (comboEl) comboEl.textContent = combo;

    floats.push({
      x: o.x, y: o.y - 10,
      text: `+${gained}`,
      life: 1,
      vy: -1.2
    });
  }

  area.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });

  area.addEventListener('click', (e) => {
    if (!running) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      const dx = mx - o.x, dy = my - o.y;
      if (dx * dx + dy * dy < (o.r + 12) * (o.r + 12)) {
        o.hits--;
        if (o.hits <= 0) {
          explode(o, mx, my);
          orbs.splice(i, 1);
        } else {
          for (let p = 0; p < 6; p++) {
            const ang = Math.random() * Math.PI * 2;
            particles.push({
              x: o.x, y: o.y,
              vx: Math.cos(ang) * 2,
              vy: Math.sin(ang) * 2,
              life: 0.6,
              size: 2,
              hue: o.hue,
              type: 'dot'
            });
          }
        }
        break;
      }
    }
    if (hint) hint.style.opacity = '0';
  });

  startBtn.addEventListener('click', () => {
    running = true;
    score = 0;
    life = 100;
    combo = 0;
    comboTimer = 0;
    orbs = [];
    particles = [];
    floats = [];
    scoreEl.textContent = '0';
    lifeEl.textContent = '100';
    if (comboEl) comboEl.textContent = '0';
    startBtn.textContent = '再挑戦';
    startBtn.style.display = 'none';
    if (hint) hint.style.opacity = '0';
  });

  function animate(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (screenFlash > 0) {
      ctx.fillStyle = `rgba(196,181,253,${screenFlash})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      screenFlash *= 0.85;
    }

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    drawCore(cx, cy, t);

    if (running && mouseX > 0) {
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(232,230,240,0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI / 2) * i;
        ctx.moveTo(mouseX + Math.cos(a) * 12, mouseY + Math.sin(a) * 12);
        ctx.lineTo(mouseX + Math.cos(a) * 18, mouseY + Math.sin(a) * 18);
      }
      ctx.strokeStyle = 'rgba(167,139,250,0.6)';
      ctx.stroke();
    }

    if (running) {
      if (comboTimer > 0) {
        comboTimer--;
        if (comboTimer <= 0) {
          combo = 0;
          if (comboEl) comboEl.textContent = '0';
        }
      }

      const spawnInterval = Math.max(280, 650 - score * 2.2);
      if (t - lastSpawn > spawnInterval) {
        spawnOrb();
        if (score > 30 && Math.random() > 0.6) spawnOrb();
        lastSpawn = t;
      }

      for (let i = orbs.length - 1; i >= 0; i--) {
        const o = orbs[i];
        const dx = cx - o.x;
        const dy = cy - o.y;
        const dist = Math.hypot(dx, dy) || 1;
        o.x += (dx / dist) * o.speed;
        o.y += (dy / dist) * o.speed;
        o.rot += 0.02;

        o.trail.unshift({ x: o.x, y: o.y });
        if (o.trail.length > 8) o.trail.pop();

        if (dist < 36) {
          const dmg = o.type === 'elite' ? 18 : o.type === 'tough' ? 12 : 7;
          life -= dmg;
          lifeEl.textContent = Math.max(0, Math.round(life));
          for (let p = 0; p < 10; p++) {
            const ang = Math.random() * Math.PI * 2;
            particles.push({
              x: o.x, y: o.y,
              vx: Math.cos(ang) * 3,
              vy: Math.sin(ang) * 3,
              life: 0.7,
              size: 2.5,
              hue: 0,
              type: 'dot'
            });
          }
          orbs.splice(i, 1);
          combo = 0;
          comboTimer = 0;
          if (comboEl) comboEl.textContent = '0';
          if (life <= 0) {
            running = false;
            startBtn.style.display = 'inline-block';
            startBtn.textContent = '再挑戦';
            floats.push({ x: cx, y: cy - 40, text: '核が破壊された', life: 2, vy: -0.5, big: true });
          }
          continue;
        }
        drawOrb(o);
      }
    }

    particles = particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.97;
      p.vy *= 0.97;
      p.life -= 0.018;
      if (p.life <= 0) return false;
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.type === 'hex') {
        ctx.rotate(p.life * 2);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const s = p.size * p.life;
          if (i === 0) ctx.moveTo(s * Math.cos(a), s * Math.sin(a));
          else ctx.lineTo(s * Math.cos(a), s * Math.sin(a));
        }
        ctx.closePath();
        ctx.strokeStyle = `hsla(${p.hue}, 60%, 80%, ${p.life})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * p.life, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 70%, 75%, ${p.life * 0.9})`;
        ctx.fill();
      }
      ctx.restore();
      return true;
    });

    floats = floats.filter(f => {
      f.y += f.vy;
      f.life -= 0.015;
      if (f.life <= 0) return false;
      ctx.font = f.big ? 'bold 22px "Shippori Mincho", serif' : 'bold 16px "Noto Sans JP", sans-serif';
      ctx.fillStyle = `rgba(232,230,240,${f.life})`;
      ctx.textAlign = 'center';
      ctx.fillText(f.text, f.x, f.y);
      return true;
    });

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
});
