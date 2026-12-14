document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('particles');
  if (container) {
    for (let i = 0; i < 120; i++) {
      const p = document.createElement('span');
      const size = Math.random() * 2.5 + 0.6;
      const delay = Math.random() * 20;
      const duration = Math.random() * 18 + 12;
      const hue = Math.random() > 0.7 ? 270 : 240;
      p.style.cssText = `
        position: absolute;
        width: ${size}px; height: ${size}px;
        background: hsla(${hue}, 70%, 80%, ${Math.random() * 0.45 + 0.1});
        border-radius: 50%;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        animation: particleFloat ${duration}s linear infinite;
        animation-delay: -${delay}s;
        pointer-events: none;
        box-shadow: 0 0 ${size * 2}px hsla(${hue}, 70%, 80%, 0.4);
      `;
      container.appendChild(p);
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    @keyframes particleFloat {
      0% { transform: translateY(0) translateX(0) scale(0.6); opacity: 0; }
      8% { opacity: 1; }
      92% { opacity: 1; }
      100% { transform: translateY(-120vh) translateX(${Math.random() > 0.5 ? 60 : -60}px) scale(1); opacity: 0; }
    }
  `;
  document.head.appendChild(style);

  const canvas = document.getElementById('mana-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w, h, shapes = [];
    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 14; i++) {
      shapes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: 20 + Math.random() * 40,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.008,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        alpha: 0.08 + Math.random() * 0.12
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      shapes.forEach(s => {
        s.x += s.vx;
        s.y += s.vy;
        s.rot += s.rotSpeed;
        if (s.x < -50 || s.x > w + 50) s.vx *= -1;
        if (s.y < -50 || s.y > h + 50) s.vy *= -1;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const px = s.size * Math.cos(a);
          const py = s.size * Math.sin(a);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(196,181,253,${s.alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  document.addEventListener('mousemove', (e) => {
    if (Math.random() > 0.7) return;
    const dot = document.createElement('span');
    dot.className = 'mouse-mana';
    dot.style.left = e.clientX + 'px';
    dot.style.top = e.clientY + 'px';
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 700);
  });

  const nav = document.querySelector('.nav');
  if (nav && !nav.classList.contains('scrolled')) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    });
  }

  const reveals = document.querySelectorAll('.section, .card, .magic-card, .char-card, .page-card, .gallery-grid figure, .ability, .color-item');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.style.transitionDelay = (Math.random() * 0.12) + 's';
      }
    });
  }, { threshold: 0.08 });
  reveals.forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });

  document.querySelectorAll('.page-card, .magic-card, .char-card, .card').forEach(card => {
    card.addEventListener('mouseenter', (e) => {
      for (let i = 0; i < 5; i++) {
        const p = document.createElement('span');
        p.className = 'hover-spark';
        const rect = card.getBoundingClientRect();
        p.style.left = (e.clientX - rect.left + (Math.random() - 0.5) * 30) + 'px';
        p.style.top = (e.clientY - rect.top + (Math.random() - 0.5) * 30) + 'px';
        card.style.position = 'relative';
        card.appendChild(p);
        setTimeout(() => p.remove(), 550);
      }
    });
  });
});
