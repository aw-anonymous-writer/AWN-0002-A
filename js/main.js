document.addEventListener('DOMContentLoaded', () => {
  // Particles
  const container = document.getElementById('particles');
  if (container) {
    for (let i = 0; i < 80; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      const size = Math.random() * 3 + 1;
      p.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: rgba(196, 181, 253, ${Math.random() * 0.5 + 0.15});
        border-radius: 50%;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        animation: particleFloat ${Math.random() * 15 + 10}s linear infinite;
        animation-delay: -${Math.random() * 15}s;
        pointer-events: none;
      `;
      container.appendChild(p);
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    @keyframes particleFloat {
      0% { transform: translateY(0) translateX(0); opacity: 0; }
      10% { opacity: 1; }
      90% { opacity: 1; }
      100% { transform: translateY(-110vh) translateX(${Math.random() > 0.5 ? 40 : -40}px); opacity: 0; }
    }
  `;
  document.head.appendChild(style);

  // Nav scroll
  const nav = document.querySelector('.nav');
  if (nav && !nav.classList.contains('scrolled')) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 60) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    });
  }

  // Reveal on scroll
  const reveals = document.querySelectorAll('.section, .card, .magic-card, .char-card, .page-card, .gallery-grid figure, .ability');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.style.transitionDelay = (Math.random() * 0.15) + 's';
      }
    });
  }, { threshold: 0.1 });
  reveals.forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
});
