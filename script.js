// ============================================
//   LUKE EDMONDSON REAL ESTATE — SCRIPT.JS
// ============================================

document.addEventListener('DOMContentLoaded', () => {

  // ============ HERO SLIDER ============
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  let currentSlide = 0;
  let slideTimer;

  function goToSlide(n) {
    if (!slides.length) return;
    slides[currentSlide].classList.remove('active');
    if (dots[currentSlide]) dots[currentSlide].classList.remove('active');
    currentSlide = (n + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
    if (dots[currentSlide]) dots[currentSlide].classList.add('active');
  }

  function startSlider() {
    if (slides.length < 2) return;
    clearInterval(slideTimer);
    slideTimer = setInterval(() => goToSlide(currentSlide + 1), 5500);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { clearInterval(slideTimer); goToSlide(i); startSlider(); });
  });

  if (slides.length) startSlider();

  // ============ MOBILE MENU ============
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      const spans = hamburger.querySelectorAll('span');
      if (isOpen) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    });
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      });
    });
  }

  // ============ SCROLL FADE ANIMATIONS ============
  const fadeEls = document.querySelectorAll('.fade-up');
  if (fadeEls.length) {
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // small, capped stagger based on position within its row
            const idx = Array.prototype.indexOf.call(entry.target.parentNode.children, entry.target);
            const delay = Math.min(idx, 5) * 80;
            setTimeout(() => entry.target.classList.add('visible'), delay);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
      fadeEls.forEach(el => obs.observe(el));

      // Failsafe: reveal everything after 3s in case any element was missed
      setTimeout(() => fadeEls.forEach(el => el.classList.add('visible')), 3000);
    } else {
      // Older browsers: just show everything
      fadeEls.forEach(el => el.classList.add('visible'));
    }
  }

  // ============ COUNTER ANIMATION ============
  function animateCount(el, target, suffix, duration) {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { el.textContent = target + suffix; clearInterval(timer); }
      else { el.textContent = Math.floor(start) + suffix; }
    }, 16);
  }

  const counters = document.querySelectorAll('.counter');
  if (counters.length) {
    const cObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          animateCount(el, parseInt(el.dataset.target), el.dataset.suffix || '', 2200);
          cObs.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => cObs.observe(c));
  }

  // ============ STICKY CTA BAR ============
  const stickyBar = document.querySelector('.sticky-bar');
  if (stickyBar) {
    window.addEventListener('scroll', () => {
      stickyBar.classList.toggle('show', window.scrollY > 700);
    }, { passive: true });
  }

  // ============ SPAM BLOCKLIST (Dec 2026) ============
  // Submissions matching these phone numbers or emails look successful to the
  // sender but are never sent. Add numbers as digits only (no punctuation).
  var BLOCKED_PHONES = ['6615254368', '9154551139'];
  var BLOCKED_EMAILS = ['shortscott11@outlook.com', 'walkerjohn34@outlook.com', 'gilbertbonni@outlook.com'];
  function isBlockedSubmission(form) {
    var fd = new FormData(form);
    var blocked = false;
    fd.forEach(function (v, k) {
      if (typeof v !== 'string') return;
      var digits = v.replace(/\D/g, '');
      if (digits.length === 11 && digits.charAt(0) === '1') digits = digits.slice(1);
      if (BLOCKED_PHONES.indexOf(digits) !== -1) blocked = true;
      if (BLOCKED_EMAILS.indexOf(v.trim().toLowerCase()) !== -1) blocked = true;
    });
    return blocked;
  }

  // ============ CONTACT FORM (Formspree) ============
  const cForm = document.getElementById('contact-form');
  if (cForm) {
    cForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = cForm.querySelector('button[type="submit"]');
      const origText = btn.textContent;
      btn.textContent = 'Sending...';
      btn.disabled = true;
      if (isBlockedSubmission(cForm)) {
        const succB = document.getElementById('form-success');
        if (succB) succB.style.display = 'block';
        cForm.reset();
        btn.textContent = '✓ Message Sent!';
        return;
      }
      try {
        const res = await fetch(cForm.action, {
          method: 'POST',
          body: new FormData(cForm),
          headers: { Accept: 'application/json' }
        });
        if (res.ok) {
          const succ = document.getElementById('form-success');
          if (succ) succ.style.display = 'block';
          cForm.reset();
          btn.textContent = '✓ Message Sent!';
          setTimeout(() => { btn.textContent = origText; btn.disabled = false; }, 5000);
        } else {
          btn.textContent = origText;
          btn.disabled = false;
          alert('There was a problem. Please call Luke directly at (530) 966-4921.');
        }
      } catch { btn.textContent = origText; btn.disabled = false; }
    });
  }

  // ============ ACTIVE NAV LINK ============
  const page = (window.location.pathname.split('/').pop() || '').replace(/\.html$/, '').replace(/^index$/, '');
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    const href = (a.getAttribute('href') || '').replace(/\.html$/, '').replace(/^(\/|index)$/, '');
    if (href === page && !a.classList.contains('nav-cta')) a.style.color = '#C8102E';
  });

  // ============ SMOOTH SCROLL FOR ANCHOR LINKS ============
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 24;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  // ============ LEAD CAPTURE BLOCKS (.lc-form) ============
  document.querySelectorAll('.lc-form').forEach(function (form) {

    // --- multi-step ladder ---
    var steps = form.querySelectorAll('.lc-step');
    var bar = form.parentNode.querySelector('.lc-prog i');

    function showStep(n) {
      steps.forEach(function (s) { s.classList.remove('lc-on'); });
      var target = form.querySelector('.lc-step[data-step="' + n + '"]');
      if (target) target.classList.add('lc-on');
      if (bar) bar.style.width = (n / steps.length * 100) + '%';
    }

    form.querySelectorAll('.lc-pill').forEach(function (pill) {
      pill.addEventListener('click', function () {
        var group = pill.parentNode.querySelectorAll('.lc-pill');
        group.forEach(function (p) { p.setAttribute('aria-pressed', 'false'); });
        pill.setAttribute('aria-pressed', 'true');
        var hidden = form.querySelector('input[name="' + pill.dataset.field + '"]');
        if (hidden) hidden.value = pill.dataset.value;
        var cur = parseInt(pill.closest('.lc-step').dataset.step, 10);
        showStep(cur + 1);
      });
    });

    form.querySelectorAll('.lc-back').forEach(function (b) {
      b.addEventListener('click', function () {
        var cur = parseInt(b.closest('.lc-step').dataset.step, 10);
        showStep(Math.max(1, cur - 1));
      });
    });

    // --- submit ---
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var orig = btn ? btn.textContent : '';
      if (btn) { btn.textContent = 'Sending...'; btn.disabled = true; }
      if (isBlockedSubmission(form)) {
        var okB = form.querySelector('.lc-ok');
        if (okB) okB.classList.add('lc-show');
        form.reset();
        form.querySelectorAll('.lc-step').forEach(function (s) { s.style.display = 'none'; });
        if (btn) btn.textContent = '✓ Sent';
        return;
      }
      try {
        var res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });
        if (res.ok) {
          var ok = form.querySelector('.lc-ok');
          if (ok) ok.classList.add('lc-show');
          form.reset();
          form.querySelectorAll('.lc-step').forEach(function (s) { s.style.display = 'none'; });
          if (btn) btn.textContent = '✓ Sent';
        } else {
          if (btn) { btn.textContent = orig; btn.disabled = false; }
          alert('There was a problem sending that. Please call Luke directly at (530) 966-4921.');
        }
      } catch (err) {
        if (btn) { btn.textContent = orig; btn.disabled = false; }
        alert('There was a problem sending that. Please call Luke directly at (530) 966-4921.');
      }
    });
  });

});
