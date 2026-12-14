document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('magic-canvas');
  const area = document.getElementById('experience-area');
  const hint = document.getElementById('canvas-hint');
  const scoreEl = document.getElementById('score');
  const lifeEl = document.getElementById('life');
  const comboEl = document.getElementById('combo');
  const shieldEl = document.getElementById('shield');
  const startBtn = document.getElementById('start-btn');
  const shieldBtn = document.getElementById('shield-btn');
  if (!canvas || !area) return;

  const ctx = canvas.getContext('2d');
  let running = false;
  let score = 0;
  let life = 120;
  let combo = 0;
  let comboTimer = 0;
  let shieldCharges = 1;
  let shieldActive = false;
  let shieldRadius = 0;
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
    { hue: 0, name: '赤', trait: '炎' },
    { hue: 210, name: '青', trait: '水' },
    { hue: 130, name: '緑', trait: '風' },
    { hue: 25, name: '茶', trait: '土' },
    { hue: 50, name: '黄', trait: '雷' },
    { hue: 0, sat: 0, light: 88, name: '白', trait: '光' },
    { hue: 0, sat: 0, light: 18, name: '黒', trait: '闇' }
  ];

  function spawnOrb() {
    const side = Math.floor(Math.random() * 4);
    let x, y;
    const margin = 40;
    if (side === 0) { x = Math.random() * canvas.width; y = -margin; }
    else if (side === 1) { x = canvas.width + margin; y = Math.random() * canvas.height; }
    else if (side === 2) { x = Math.random() * canvas.width; y = canvas.height + margin; }
    else { x = -margin; y = Math.random() * canvas.height; }

    const c = colorDefs[Math.floor(Math.random() * colorDefs.length)];
    const complex = Math.random() > 0.72;
    orbs.push({
      x, y,
      r: complex ? 22 : 16,
      speed: complex ? 0.38 : 0.52,
      hue: c.hue,
      sat: c.sat !== undefined ? c.sat : 68,
      light: c.light !== undefined ? c.light : 56,
      hits: complex ? 2 : 1,
      maxHits: complex ? 2 : 1,
      name: c.name,
      rot: Math.random() * Math.PI * 2,
      trail: []
    });
  }

  function drawCore(cx, cy, t) {
    corePulse *= 0.9;
    const pulse = 1 + corePulse * 0.12;
    const rot = t * 0.0006;

    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, (40 + i * 22) * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(167,139,250,${0.1 - i * 0.02})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    for (let layer = 0; layer < 3; layer++) {
      const size = (28 - layer * 6) * pulse;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + layer * 0.25;
        const hx = size * Math.cos(a);
        const hy = size * Math.sin(a);
        if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(196,181,253,${0.5 - layer * 0.12})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      if (layer === 0) {
        ctx.fillStyle = 'rgba(167,139,250,0.05)';
        ctx.fill();
      }
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, 18 * pulse, 0, Math.PI * 2);
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 18 * pulse);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.5, 'rgba(196,181,253,0.5)');
    grad.addColorStop(1, 'rgba(167,139,250,0.15)');
    ctx.fillStyle = grad;
    ctx.fill();
  }

  function drawShield(cx, cy) {
    if (!shieldActive || shieldRadius <= 0) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Date.now() * 0.001);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const hx = shieldRadius * Math.cos(a);
      const hy = shieldRadius * Math.sin(a);
      if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.strokeStyle = `rgba(232,230,240,${0.6 - shieldRadius / 400})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = `rgba(167,139,250,${0.08 - shieldRadius / 800})`;
    ctx.fill();
    ctx.restore();
  }

  function drawOrb(o) {
    o.trail.forEach((p, i) => {
      const a = (1 - i / o.trail.length) * 0.25;
      ctx.beginPath();
      ctx.arc(p.x, p.y, o.r * 0.35 * a, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${o.hue}, ${o.sat}%, ${o.light}%, ${a})`;
      ctx.fill();
    });

    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(o.rot);

    ctx.beginPath();
    ctx.arc(0, 0, o.r, 0, Math.PI * 2);
    const og = ctx.createRadialGradient(0, 0, 0, 0, 0, o.r);
    og.addColorStop(0, `hsla(${o.hue}, ${o.sat}%, ${Math.min(o.light + 18, 92)}%, 0.95)`);
    og.addColorStop(1, `hsla(${o.hue}, ${o.sat}%, ${o.light}%, 0.7)`);
    ctx.fillStyle = og;
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const hx = o.r * 0.6 * Math.cos(a);
      const hy = o.r * 0.6 * Math.sin(a);
      if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (o.hits < o.maxHits) {
      ctx.beginPath();
      ctx.moveTo(-o.r * 0.25, -o.r * 0.15);
      ctx.lineTo(o.r * 0.15, o.r * 0.3);
      ctx.lineTo(o.r * 0.35, -o.r * 0.05);
      ctx.strokeStyle = 'rgba(232,230,240,0.7)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    ctx.restore();
  }

  function explode(o) {
    const count = 22;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const sp = 1.2 + Math.random() * 2.8;
      particles.push({
        x: o.x, y: o.y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        life: 1,
        size: 2 + Math.random() * 2.5,
        hue: Math.random() > 0.35 ? o.hue : 270,
        type: Math.random() > 0.65 ? 'hex' : 'dot'
      });
    }
    corePulse = 1;
    screenFlash = 0.18;

    const gained = Math.round(12 * (1 + combo * 0.25));
    score += gained;
    combo++;
    comboTimer = 140;
    scoreEl.textContent = score;
    if (comboEl) comboEl.textContent = combo;

    if (score % 15 === 0 && shieldCharges < 3) {
      shieldCharges++;
      if (shieldEl) shieldEl.textContent = shieldCharges;
      if (shieldBtn) shieldBtn.disabled = false;
    }

    floats.push({
      x: o.x, y: o.y - 12,
      text: `+${gained}`,
      life: 1,
      vy: -1.1
    });
  }

  function deployShield() {
    if (!running || shieldCharges <= 0 || shieldActive) return;
    shieldCharges--;
    if (shieldEl) shieldEl.textContent = shieldCharges;
    if (shieldBtn) shieldBtn.disabled = shieldCharges <= 0;
    shieldActive = true;
    shieldRadius = 30;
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
      if (dx * dx + dy * dy < (o.r + 16) * (o.r + 16)) {
        o.hits--;
        if (o.hits <= 0) {
          explode(o);
          orbs.splice(i, 1);
        } else {
          for (let p = 0; p < 8; p++) {
            const ang = Math.random() * Math.PI * 2;
            particles.push({
              x: o.x, y: o.y,
              vx: Math.cos(ang) * 1.8,
              vy: Math.sin(ang) * 1.8,
              life: 0.55,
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

  if (shieldBtn) {
    shieldBtn.addEventListener('click', deployShield);
  }

  startBtn.addEventListener('click', () => {
    running = true;
    score = 0;
    life = 120;
    combo = 0;
    comboTimer = 0;
    shieldCharges = 1;
    shieldActive = false;
    shieldRadius = 0;
    orbs = [];
    particles = [];
    floats = [];
    scoreEl.textContent = '0';
    lifeEl.textContent = '120';
    if (comboEl) comboEl.textContent = '0';
    if (shieldEl) shieldEl.textContent = '1';
    if (shieldBtn) shieldBtn.disabled = false;
    startBtn.textContent = '再挑戦';
    startBtn.style.display = 'none';
    if (hint) hint.style.opacity = '0';
  });

  function animate(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (screenFlash > 0) {
      ctx.fillStyle = `rgba(196,181,253,${screenFlash})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      screenFlash *= 0.88;
    }

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    drawCore(cx, cy, t);
    drawShield(cx, cy);

    if (running && mouseX > 0) {
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, 10, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(232,230,240,0.35)';
      ctx.lineWidth = 1;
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

      if (shieldActive) {
        shieldRadius += 4.5;
        if (shieldRadius > 220) {
          shieldActive = false;
          shieldRadius = 0;
        }
      }

      const spawnInterval = Math.max(520, 980 - score * 1.4);
      if (t - lastSpawn > spawnInterval) {
        spawnOrb();
        lastSpawn = t;
      }

      for (let i = orbs.length - 1; i >= 0; i--) {
        const o = orbs[i];
        const dx = cx - o.x;
        const dy = cy - o.y;
        const dist = Math.hypot(dx, dy) || 1;
        o.x += (dx / dist) * o.speed;
        o.y += (dy / dist) * o.speed;
        o.rot += 0.015;

        o.trail.unshift({ x: o.x, y: o.y });
        if (o.trail.length > 6) o.trail.pop();

        if (shieldActive && dist < shieldRadius + o.r) {
          explode(o);
          orbs.splice(i, 1);
          continue;
        }

        if (dist < 32) {
          life -= o.maxHits > 1 ? 10 : 6;
          lifeEl.textContent = Math.max(0, Math.round(life));
          orbs.splice(i, 1);
          combo = 0;
          comboTimer = 0;
          if (comboEl) comboEl.textContent = '0';
          if (life <= 0) {
            running = false;
            startBtn.style.display = 'inline-block';
            startBtn.textContent = '再挑戦';
            floats.push({ x: cx, y: cy - 50, text: '核が崩れた', life: 2.2, vy: -0.4, big: true });
          }
          continue;
        }
        drawOrb(o);
      }
    }

    particles = particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= 0.016;
      if (p.life <= 0) return false;
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.type === 'hex') {
        ctx.rotate(p.life * 1.8);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const s = p.size * p.life;
          if (i === 0) ctx.moveTo(s * Math.cos(a), s * Math.sin(a));
          else ctx.lineTo(s * Math.cos(a), s * Math.sin(a));
        }
        ctx.closePath();
        ctx.strokeStyle = `hsla(${p.hue}, 55%, 82%, ${p.life})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * p.life, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 65%, 78%, ${p.life * 0.85})`;
        ctx.fill();
      }
      ctx.restore();
      return true;
    });

    floats = floats.filter(f => {
      f.y += f.vy;
      f.life -= 0.013;
      if (f.life <= 0) return false;
      ctx.font = f.big ? 'bold 24px "Shippori Mincho", serif' : 'bold 15px "Noto Sans JP", sans-serif';
      ctx.fillStyle = `rgba(232,230,240,${Math.min(1, f.life)})`;
      ctx.textAlign = 'center';
      ctx.fillText(f.text, f.x, f.y);
      return true;
    });

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
});
