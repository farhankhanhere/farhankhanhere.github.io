/* ═══════════════════════════════════════════════════
   FARHAN KHAN PORTFOLIO — Interactive Script
   Neural Particle Network + Mouse-Reactive Effects
   ═══════════════════════════════════════════════════ */

/* ── 1. INTERACTIVE PARTICLE CANVAS ── */
(function () {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H;
  let mouse = { x: -9999, y: -9999 };
  let particles = [];
  const PARTICLE_COUNT = 90;
  const CONNECTION_DIST = 160;
  const MOUSE_RADIUS = 200;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // Track mouse
  document.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  document.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  class Particle {
    constructor() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.r = Math.random() * 1.8 + 0.5;
      // random color among neon/cyan/violet
      const colors = ['rgba(0,255,163,', 'rgba(0,196,255,', 'rgba(167,139,250,'];
      this.colorBase = colors[Math.floor(Math.random() * colors.length)];
      this.baseAlpha = Math.random() * 0.4 + 0.15;
    }
    update() {
      // Gentle mouse repulsion
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MOUSE_RADIUS) {
        const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS * 0.02;
        this.vx += dx / dist * force;
        this.vy += dy / dist * force;
      }

      this.x += this.vx;
      this.y += this.vy;

      // Damping
      this.vx *= 0.999;
      this.vy *= 0.999;

      // Wrap edges
      if (this.x < 0) this.x = W;
      if (this.x > W) this.x = 0;
      if (this.y < 0) this.y = H;
      if (this.y > H) this.y = 0;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.colorBase + this.baseAlpha + ')';
      ctx.fill();
    }
  }

  // Init particles
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECTION_DIST) {
          const alpha = (1 - dist / CONNECTION_DIST) * 0.12;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = 'rgba(0,255,163,' + alpha + ')';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    // Mouse connections — draw lines from mouse to nearby particles
    for (let i = 0; i < particles.length; i++) {
      const dx = particles[i].x - mouse.x;
      const dy = particles[i].y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MOUSE_RADIUS) {
        const alpha = (1 - dist / MOUSE_RADIUS) * 0.25;
        ctx.beginPath();
        ctx.moveTo(mouse.x, mouse.y);
        ctx.lineTo(particles[i].x, particles[i].y);
        ctx.strokeStyle = 'rgba(0,196,255,' + alpha + ')';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(animate);
  }
  animate();
})();


/* ── 2. NAV SCROLL EFFECT ── */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
});


/* ── 3. MOBILE MENU ── */
const burger = document.getElementById('burger');
const mm = document.getElementById('mobileMenu');
const ov = document.getElementById('overlay');

function toggleMenu() {
  burger.classList.toggle('open');
  mm.classList.toggle('open');
  ov.classList.toggle('show');
  document.body.style.overflow = mm.classList.contains('open') ? 'hidden' : '';
}
burger.addEventListener('click', toggleMenu);
ov.addEventListener('click', toggleMenu);
mm.querySelectorAll('a').forEach(a => a.addEventListener('click', toggleMenu));


/* ── 4. SCROLL REVEAL ANIMATIONS ── */
const reveals = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('show');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
reveals.forEach(el => revealObserver.observe(el));


/* ── 5. CARD GLOW FOLLOW MOUSE ── */
document.querySelectorAll('.glow-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', x + 'px');
    card.style.setProperty('--mouse-y', y + 'px');
  });
});


/* ── 6. CONTACT FORM (FormSubmit.co) ── */
document.getElementById('contactForm').addEventListener('submit', function (e) {
  e.preventDefault();
  const form = this;
  const btn = document.getElementById('submitBtn');
  const msg = document.getElementById('formMsg');
  const formData = new FormData(form);

  btn.textContent = 'Sending...';
  btn.disabled = true;
  btn.style.opacity = '.6';
  msg.style.display = 'none';

  fetch(form.action, {
    method: 'POST',
    body: formData,
    headers: { 'Accept': 'application/json' }
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        msg.textContent = '✓ Message sent successfully! Farhan will get back to you soon.';
        msg.style.color = 'var(--neon)';
        msg.style.display = 'block';
        form.reset();
      } else {
        throw new Error('Form submission failed');
      }
    })
    .catch(err => {
      msg.textContent = '✗ Something went wrong. Please try emailing directly.';
      msg.style.color = '#f87171';
      msg.style.display = 'block';
    })
    .finally(() => {
      btn.textContent = 'Send Message →';
      btn.disabled = false;
      btn.style.opacity = '1';
      setTimeout(() => msg.style.display = 'none', 5000);
    });
});


/* ── 7. SMOOTH SCROLL FOR NAV LINKS ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


/* ── 8. TYPING EFFECT FOR HERO ── */
(function () {
  const el = document.getElementById('typed-role');
  if (!el) return;
  const roles = ['Computational Biologist', 'Bioinformatician', 'Drug Discovery Researcher', 'Systems Biologist'];
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let speed = 100;

  function type() {
    const current = roles[roleIndex];
    if (isDeleting) {
      el.textContent = current.substring(0, charIndex - 1);
      charIndex--;
      speed = 50;
    } else {
      el.textContent = current.substring(0, charIndex + 1);
      charIndex++;
      speed = 100;
    }

    if (!isDeleting && charIndex === current.length) {
      speed = 2000; // pause at end
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      speed = 400; // small pause before next word
    }

    setTimeout(type, speed);
  }
  type();
})();
