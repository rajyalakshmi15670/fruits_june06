/* ============================================
   RAJI'S FRUIT STALL — script.js
   Features: Loader, Theme, Scroll Reveal,
   Counters, Cart, Form Validation, Back to Top
   ============================================ */

'use strict';

/* ── 1. LOADING SPINNER ── */
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.add('hidden');
  }, 1600);
});


/* ── 2. THEME TOGGLE (Dark / Light) ── */
const themeToggle   = document.getElementById('themeToggle');
const themeToggleMb = document.getElementById('themeToggleMobile');
const html          = document.documentElement;

// Persist theme across page loads
const savedTheme = localStorage.getItem('rajiTheme') || 'light';
html.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

function toggleTheme() {
  const current = html.getAttribute('data-theme');
  const next    = current === 'light' ? 'dark' : 'light';
  html.setAttribute('data-theme', next);
  localStorage.setItem('rajiTheme', next);
  updateThemeIcon(next);
}

function updateThemeIcon(theme) {
  const icon = theme === 'dark' ? 'bi-sun-fill' : 'bi-moon-stars-fill';
  [themeToggle, themeToggleMb].forEach(btn => {
    if (!btn) return;
    btn.querySelector('i').className = `bi ${icon}`;
  });
}

themeToggle  ?.addEventListener('click', toggleTheme);
themeToggleMb?.addEventListener('click', toggleTheme);


/* ── 3. STICKY NAVBAR SCROLL CLASS ── */
const nav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  nav?.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });


/* ── 4. SMOOTH SCROLLING (Nav Links) ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();

    // Close mobile menu if open
    const menu = document.getElementById('navMenu');
    if (menu?.classList.contains('show')) {
      const bsCollapse = bootstrap.Collapse.getInstance(menu);
      bsCollapse?.hide();
    }

    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});


/* ── 5. SCROLL REVEAL ANIMATION ── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target); // fire once
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});


/* ── 6. ANIMATED COUNTERS ── */
let countersStarted = false;

function animateCounter(el, target, duration = 1800) {
  const start     = performance.now();
  const startVal  = 0;
  const isLarge   = target > 999;

  const update = (now) => {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    const current  = Math.round(startVal + eased * (target - startVal));

    el.textContent = isLarge
      ? current.toLocaleString('en-IN')
      : current.toString();

    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = isLarge
      ? target.toLocaleString('en-IN')
      : target.toString();
  };

  requestAnimationFrame(update);
}

const statsSection = document.querySelector('.stats-section');
if (statsSection) {
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !countersStarted) {
        countersStarted = true;
        document.querySelectorAll('.stat-num').forEach(el => {
          const target = parseInt(el.getAttribute('data-target'), 10);
          animateCounter(el, target);
        });
      }
    });
  }, { threshold: 0.4 });

  statsObserver.observe(statsSection);
}


/* ── 7. CART (simple in-memory) ── */
let cartCount = 0;
const cartCountEl = document.getElementById('cartCount');

function addToCart(btn) {
  cartCount++;
  if (cartCountEl) cartCountEl.textContent = cartCount;

  // Pulse animation on the button
  btn.classList.add('btn-pulse');
  setTimeout(() => btn.classList.remove('btn-pulse'), 400);

  // Show Bootstrap toast
  const toastEl = document.getElementById('cartToast');
  if (toastEl) {
    const name  = btn.getAttribute('data-name') || 'Item';
    toastEl.querySelector('.toast-body').textContent = `🛒 "${name}" added to cart!`;
    const toast = new bootstrap.Toast(toastEl, { delay: 2200 });
    toast.show();
  }
}

// Expose globally (used by inline onclick)
window.addToCart = addToCart;

// Cart button shake on click
document.getElementById('cartBtn')?.addEventListener('click', () => {
  const btn = document.getElementById('cartBtn');
  btn.classList.add('cart-shake');
  setTimeout(() => btn.classList.remove('cart-shake'), 500);
});

// Add button pulse style dynamically
const styleEl = document.createElement('style');
styleEl.textContent = `
  .btn-pulse { animation: btnPulse .35s ease !important; }
  @keyframes btnPulse {
    0%   { transform: scale(1); }
    50%  { transform: scale(1.18); }
    100% { transform: scale(1); }
  }
  .cart-shake { animation: cartShake .5s ease !important; }
  @keyframes cartShake {
    0%,100% { transform: translateX(0); }
    20%     { transform: translateX(-4px); }
    40%     { transform: translateX(4px); }
    60%     { transform: translateX(-3px); }
    80%     { transform: translateX(3px); }
  }
`;
document.head.appendChild(styleEl);


/* ── 8. CONTACT FORM VALIDATION ── */
function validateForm() {
  let valid = true;

  const nameEl  = document.getElementById('cName');
  const emailEl = document.getElementById('cEmail');
  const msgEl   = document.getElementById('cMsg');

  const nameErr  = document.getElementById('cNameErr');
  const emailErr = document.getElementById('cEmailErr');
  const msgErr   = document.getElementById('cMsgErr');

  // Reset
  [nameEl, emailEl, msgEl].forEach(el => el?.classList.remove('error'));
  [nameErr, emailErr, msgErr].forEach(el => el?.classList.remove('show'));

  // Name
  if (!nameEl?.value.trim()) {
    nameEl?.classList.add('error');
    nameErr?.classList.add('show');
    valid = false;
  }

  // Email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailEl?.value.trim() || !emailRegex.test(emailEl.value)) {
    emailEl?.classList.add('error');
    emailErr?.classList.add('show');
    valid = false;
  }

  // Message
  if (!msgEl?.value.trim()) {
    msgEl?.classList.add('error');
    msgErr?.classList.add('show');
    valid = false;
  }

  if (valid) {
    // Success toast
    const toastEl = document.getElementById('cartToast');
    if (toastEl) {
      toastEl.querySelector('.toast-body').textContent = '✅ Message sent! We\'ll be in touch soon.';
      toastEl.style.background = '#2D6A4F';
      const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
      toast.show();
    }
    // Clear form
    document.getElementById('contactForm')?.reset();
    [nameEl, emailEl, msgEl].forEach(el => el?.classList.remove('error'));
  }
}

// Expose globally
window.validateForm = validateForm;

// Inline validation on input
['cName', 'cEmail', 'cMsg'].forEach(id => {
  document.getElementById(id)?.addEventListener('input', function() {
    this.classList.remove('error');
    document.getElementById(id + 'Err')?.classList.remove('show');
  });
});


/* ── 9. NEWSLETTER SUBSCRIPTION ── */
function subscribeNewsletter() {
  const emailInput = document.getElementById('newsletterEmail');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailInput?.value.trim() || !emailRegex.test(emailInput.value)) {
    emailInput?.focus();
    emailInput?.classList.add('error');
    emailInput?.setAttribute('placeholder', 'Please enter a valid email!');
    setTimeout(() => {
      emailInput?.classList.remove('error');
      emailInput?.setAttribute('placeholder', 'Enter your email…');
    }, 2000);
    return;
  }

  const toastEl = document.getElementById('cartToast');
  if (toastEl) {
    toastEl.querySelector('.toast-body').textContent = '🌿 Subscribed! Welcome to Raji\'s family.';
    const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
    toast.show();
  }
  emailInput.value = '';
}

window.subscribeNewsletter = subscribeNewsletter;


/* ── 10. BACK TO TOP ── */
const backBtn = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  backBtn?.classList.toggle('show', window.scrollY > 400);
}, { passive: true });

backBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ── 11. ACTIVE NAV LINK HIGHLIGHT (scroll spy) ── */
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

const spyObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.classList.toggle(
          'active',
          link.getAttribute('href') === `#${entry.target.id}`
        );
      });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(sec => spyObserver.observe(sec));


/* ── 12. NAVBAR ACTIVE STYLE INJECTION ── */
const navStyle = document.createElement('style');
navStyle.textContent = `
  .nav-link.active {
    color: var(--green) !important;
    background: rgba(45,106,79,.08);
  }
`;
document.head.appendChild(navStyle);

console.log("🍎 Raji's Fruit Stall JS loaded successfully!");
