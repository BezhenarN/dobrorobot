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

/* ----- Scroll-reveal animations ----- */
const revealElements = document.querySelectorAll(
  '.about__card, .program-card, .team-card, .pricing-card, .section__header'
);

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealElements.forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
} else {
  revealElements.forEach(el => el.classList.add('visible'));
}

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
