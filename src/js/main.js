// ============================================
// ДОБРЫЙ РОБОТ — детский сад
// Main JS: active link tracking, scroll animations, form
// ============================================

/* ----- Active section tracking (highlight nav links) ----- */
const allNavLinks = document.querySelectorAll('.nav-bar__link, .mobile-nav__item');
const sections = [];

allNavLinks.forEach(link => {
  const href = link.getAttribute('href');
  // Guard against bare "#" links (logo, footer socials) — querySelector('#') throws
  if (href && href.length > 1 && href.startsWith('#')) {
    const section = document.querySelector(href);
    if (section) sections.push({ el: section, link });
  }
});

function highlightActive() {
  const scrollY = window.scrollY + 200;
  let current = null;

  for (const { el } of sections) {
    if (el.offsetTop <= scrollY) current = el.id;
  }

  allNavLinks.forEach(link => {
    const href = link.getAttribute('href');
    link.classList.toggle('active', href === '#' + current);
  });
}

window.addEventListener('scroll', highlightActive, { passive: true });
highlightActive();

/* ----- Smooth scroll for anchor links ----- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    // Skip bare "#" (logo, socials) — querySelector('#') throws a SyntaxError
    if (!href || href === '#') return;

    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ----- Scroll-reveal animations (consistent, like hero cinematic) ----- */
const revealEls = document.querySelectorAll(
  '.section__header, .about__card, .program-card, .team-card, .pricing-card'
);

revealEls.forEach(el => {
  const check = () => {
    const rect = el.getBoundingClientRect();
    // Animate only when the element actually appears in the visible zone
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
      requestAnimationFrame(() => el.classList.add('is-visible'));
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    }
  };
  window.addEventListener('scroll', check, { passive: true });
  window.addEventListener('resize', check, { passive: true });
  // Delay the initial check so first paint happens before any is-visible
  setTimeout(check, 300);
});

/* ----- Simple form handler (demo — no backend yet) ----- */
const form = document.getElementById('contact-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const data = new FormData(form);
    const obj = {};
    data.forEach((v, k) => obj[k] = v);

    // Demo: show a confirmation
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = '✓ Заявка отправлена!';
    btn.disabled = true;
    btn.style.background = 'var(--color-success)';
    btn.style.borderColor = 'var(--color-success)';

    console.log('Form submission:', obj);

    // Reset after 3 seconds (demo)
    setTimeout(() => {
      form.reset();
      btn.textContent = originalText;
      btn.disabled = false;
      btn.style.background = '';
      btn.style.borderColor = '';
    }, 3000);
  });
}

/* ==========================================
   ABOUT — planet parallax from bottom
   No opacity — always visible, slides up
   ========================================== */
(function initPlanet() {
  const planet = document.querySelector('.about__planet');
  const heroEl = document.querySelector('.hero');
  if (!planet || !heroEl) return;

  function draw() {
    const heroEl = document.querySelector('.hero');
    const scrollY = window.scrollY || 0;
    const heroH = heroEl ? heroEl.offsetHeight : 1;
    const viewportH = window.innerHeight || 1;
    // Planet starts at 3rd third of robot animation (heroProgress ~0.67)
    const heroProgress = scrollY / heroH;
    const p = Math.max(0, Math.min(1, (heroProgress - 0.20) / 0.80));
    const ty = -p * viewportH * 2;
    const sc = 1 + p * 0.5;
    planet.style.transform = `translateX(-50%) translateY(${ty}px) scale(${sc})`;
    planet.style.opacity = String(Math.min(1, p * 3));
  }

  window.addEventListener('scroll', draw, { passive: true });
  window.addEventListener('resize', draw, { passive: true });
  draw();
})();

/* ==========================================
   HERO — cinematic motion-first
   Entrance choreography, canvas particles,
   mouse parallax, scroll parallax
   ========================================== */
const hero = document.querySelector('.hero');
const mascotInner = document.querySelector('.hero__mascot-inner');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (hero) {
  /* ---- Entrance: add .is-loaded after first paint ---- */
  const addLoaded = () => {
    hero.classList.add('is-loaded');
    if (mascotInner) mascotInner.classList.add('is-loaded');
  };
  const addSettled = () => {
    hero.classList.add('is-settled');
    if (mascotInner) mascotInner.classList.add('is-settled');
  };
  if (reducedMotion) {
    addLoaded();
    addSettled();
  } else {
    requestAnimationFrame(() => requestAnimationFrame(addLoaded));
    // Fallback: never leave the hero invisible if rAF stalls (background tabs, hidden panes)
    setTimeout(addLoaded, 900);
    // Stall guard: if the compositor never advances the entrance transition, force final state
    setTimeout(() => {
      const el = hero.querySelector('[data-hero-enter]');
      if (el && getComputedStyle(el).opacity === '0') {
        addSettled();
      }
    }, 500);
  }

  /* ---- Canvas particle field ---- */
  (function initHeroParticles() {
    const canvas = hero.querySelector('.hero__canvas');
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const COLORS = ['#4ecdc4', '#7c53c2', '#ffe66d', '#ff6b6b'];
    const PARTICLE_COUNT = 42;
    let width = 0, height = 0, dpr = 1, rafId = null, running = false;
    let particles = [];

    function resize() {
      const rect = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makeParticle(spawnY) {
      return {
        x: Math.random() * width,
        y: spawnY === undefined ? Math.random() * height : spawnY,
        r: 1 + Math.random() * 2.4,
        speed: 0.12 + Math.random() * 0.3,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.002 + Math.random() * 0.004,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        alpha: 0.22 + Math.random() * 0.38
      };
    }

    function seed() {
      particles = Array.from({ length: PARTICLE_COUNT }, () => makeParticle());
    }

    function step() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.speed;
        p.sway += p.swaySpeed;
        p.x += Math.sin(p.sway) * 0.3;
        if (p.y < -20) Object.assign(p, makeParticle(height + 20));
        if (p.x < -20) p.x = width + 20;
        else if (p.x > width + 20) p.x = -20;
        ctx.globalAlpha = p.alpha * 0.22;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(step);
    }

    function start() {
      if (running) return;
      running = true;
      step();
    }
    function stop() {
      running = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
    }

    resize();
    seed();
    start();

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => { resize(); seed(); }).observe(hero);
    } else {
      window.addEventListener('resize', () => { resize(); seed(); });
    }
    document.addEventListener('visibilitychange', () => {
      document.hidden ? stop() : start();
    });
  })();

  /* ---- Parallax: mouse depth + scroll fade ---- */
  (function initHeroParallax() {
    const content = hero.querySelector('.hero__content');
    const aurora = hero.querySelector('.hero__aurora');
    const canvas = hero.querySelector('.hero__canvas');
    const hint = hero.querySelector('.hero__scroll-hint');
    if (!content || !aurora) return;

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const canParallax = finePointer && !reducedMotion;

    let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
    let rafId = null;

    function applyScrollParallax() {
      const scrollY = window.scrollY || 0;
      const fade = Math.max(0, 1 - scrollY / 520);
      content.style.transform = `translate3d(${currentX * 18}px, ${currentY * 12 + scrollY * 0.24}px, 0)`;
      content.style.opacity = String(fade);
      aurora.style.transform = `translate3d(${currentX * -32}px, ${currentY * -22 + scrollY * 0.14}px, 0)`;
      if (canvas) {
        canvas.style.transform = `translate3d(${currentX * -16}px, ${currentY * -12 + scrollY * 0.08}px, 0)`;
        canvas.style.opacity = String(fade);
      }
      if (hint) hint.style.opacity = scrollY > 60 ? '0' : '';
    }

    function applyMouseParallax() {
      rafId = null;
      currentX += (targetX - currentX) * 0.075;
      currentY += (targetY - currentY) * 0.075;
      applyScrollParallax();
      const stillMoving = Math.abs(targetX - currentX) > 0.0005 || Math.abs(targetY - currentY) > 0.0005;
      if (stillMoving) rafId = requestAnimationFrame(applyMouseParallax);
    }

    function wakeMouse() {
      if (rafId === null) rafId = requestAnimationFrame(applyMouseParallax);
    }

    if (canParallax) {
      hero.addEventListener('pointermove', (e) => {
        const rect = hero.getBoundingClientRect();
        targetX = (e.clientX - rect.left - rect.width / 2) / rect.width;
        targetY = (e.clientY - rect.top - rect.height / 2) / rect.height;
        wakeMouse();
      }, { passive: true });
      hero.addEventListener('pointerleave', () => {
        targetX = 0; targetY = 0;
        wakeMouse();
      }, { passive: true });
    }

    window.addEventListener('scroll', applyScrollParallax, { passive: true });
    applyScrollParallax();
  })();

  /* ---- Mascot: scroll-scrubbed animation (forward/backward) ---- */
  (function initMascotScrub() {
    const mascot = document.querySelector('.hero__mascot');
    const mascotCanvas = document.querySelector('.hero__mascot-canvas');
    if (!mascot || !mascotCanvas) return;
    const ctx = mascotCanvas.getContext('2d');
    if (!ctx) return;

    const FRAME_COUNT = 96;
    const FRAME_W = 560;
    const FRAME_H = 752;
    const cache = new Map();       // idx -> HTMLImageElement
    const cacheLimit = 14;
    let currentIndex = -1;
    let lastDrawn = -1;
    let lastFlightState = 'base';

    const isMobile = () => window.matchMedia('(max-width: 768px)').matches;
    const baseTransform = () => (isMobile() ? 'translateX(-50%)' : 'translateY(-50%)');

    function loadFrame(idx) {
      if (cache.has(idx)) return Promise.resolve(cache.get(idx));
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          while (cache.size >= cacheLimit) {
            const oldest = cache.keys().next().value;
            cache.delete(oldest);
          }
          cache.set(idx, img);
          resolve(img);
        };
        img.onerror = () => reject(new Error('frame_' + idx + '.webp'));
        img.src = '/mascot-frames/frame_' + String(idx).padStart(4, '0') + '.webp';
      });
    }

    function heroProgress() {
      const heroHeight = hero.offsetHeight || 1;
      const scrollY = window.scrollY || 0;
      return Math.min(1, Math.max(0, scrollY / (heroHeight * 0.5)));
    }

    function targetIndex() {
      return Math.round(heroProgress() * (FRAME_COUNT - 1));
    }

    function applyFlight() {
      const progress = heroProgress();
      const base = baseTransform();
      if (progress < 0.5) {
        if (lastFlightState !== 'base') {
          mascot.style.transform = base;
          mascot.style.opacity = '1';
          lastFlightState = 'base';
        }
        return;
      }
      lastFlightState = 'flight';
      const flightT = (progress - 0.5) / 0.5;
      const ease = flightT * flightT;          // quadratic — accelerating
      const dx = ease * 10;                    // vw — tiny forward lean
      const dy = -ease * 88;                   // vh — rises, accelerating
      const rot = ease * 16;                   // deg — tilt nose up
      const sc = 1 - ease * 0.3;
      const op = Math.max(0, 1 - flightT);
      mascot.style.transform = `${base} translate(${dx}vw, ${dy}vh) rotate(${rot}deg) scale(${sc})`;
      mascot.style.opacity = '1';
    }

    function draw() {
      const idx = targetIndex();
      currentIndex = idx;
      if (idx !== lastDrawn) {
        loadFrame(idx).then((img) => {
          // skip if scroll moved on while the frame was loading
          if (currentIndex !== idx) return;
          ctx.clearRect(0, 0, FRAME_W, FRAME_H);
          ctx.drawImage(img, 0, 0, FRAME_W, FRAME_H);
          lastDrawn = idx;
        }).catch(() => {});
      }
      applyFlight();
    }

    window.addEventListener('scroll', draw, { passive: true });
    window.addEventListener('resize', () => {
      // snap the mascot back to its base position after an orientation change
      if (heroProgress() < 0.5) {
        mascot.style.transform = baseTransform();
        mascot.style.opacity = '1';
        lastFlightState = 'base';
      }
      draw();
    }, { passive: true });
    // Fallback ticker: catches scroll changes where scroll events are unreliable
    setInterval(draw, 200);
    // Preload the first few frames
    loadFrame(0).then(() => { if (targetIndex() === 0) draw(); }).catch(() => {});
    loadFrame(1).catch(() => {});
    draw();
  })();
}
