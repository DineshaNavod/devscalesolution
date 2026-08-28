/* ============================================
   DevScale Solutions — Interactions
   ============================================ */
(function(){
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Loader ---------- */
  window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => loader.classList.add('hidden'), 400);
  });

  /* ---------- Year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Scroll progress + nav state + back to top ---------- */
  const progressBar = document.getElementById('scrollProgress');
  const nav = document.getElementById('nav');
  const backToTop = document.getElementById('backToTop');

  function onScroll(){
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = pct + '%';
    if (nav) nav.classList.toggle('scrolled', scrollTop > 40);
    if (backToTop) backToTop.classList.toggle('show', scrollTop > 600);
  }
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop && backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Mobile menu ---------- */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  function closeMobile(){
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
  }
  hamburger && hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });
  document.querySelectorAll('[data-nav]').forEach(link => {
    link.addEventListener('click', closeMobile);
  });

  /* ---------- Scroll spy for nav links ---------- */
  const sections = ['about','services','work','process','pricing','faq','contact']
    .map(id => document.getElementById(id)).filter(Boolean);
  const navAnchors = document.querySelectorAll('.nav-links a[data-nav]');

  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        const id = entry.target.id;
        navAnchors.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });
  sections.forEach(s => spyObserver.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach((el, i) => {
    el.style.transitionDelay = reducedMotion ? '0ms' : (Math.min(i % 6, 5) * 70) + 'ms';
    revealObserver.observe(el);
  });

  /* ---------- Timeline items get in-view class too (for the dot glow) ---------- */
  document.querySelectorAll('.timeline-item').forEach(item => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) item.classList.add('in-view'); });
    }, { threshold: 0.4 });
    obs.observe(item);
  });

  /* ---------- Cursor glow ---------- */
  const cursorGlow = document.getElementById('cursorGlow');
  if (cursorGlow && window.matchMedia('(hover: hover) and (pointer: fine)').matches){
    let cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; });
    function animateCursor(){
      cx += (tx - cx) * 0.15;
      cy += (ty - cy) * 0.15;
      cursorGlow.style.left = cx + 'px';
      cursorGlow.style.top = cy + 'px';
      requestAnimationFrame(animateCursor);
    }
    animateCursor();
  }

  /* ---------- Magnetic buttons ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion){
    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.35}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- Particle background (hero) ---------- */
  const canvas = document.getElementById('particles');
  if (canvas){
    const ctx = canvas.getContext('2d');
    let particles = [];
    let width, height;
    const hero = document.getElementById('hero');

    function resize(){
      width = canvas.width = hero.offsetWidth;
      height = canvas.height = hero.offsetHeight;
    }
    function initParticles(){
      const count = width < 700 ? 35 : 70;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        alpha: Math.random() * 0.5 + 0.15
      }));
    }
    function draw(){
      ctx.clearRect(0, 0, width, height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = width; if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height; if (p.y > height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(165,180,252,${p.alpha})`;
        ctx.fill();
      });
      if (!reducedMotion) requestAnimationFrame(draw);
    }
    resize();
    initParticles();
    draw();
    window.addEventListener('resize', () => { resize(); initParticles(); });
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('.stat-num');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const duration = 1400;
      const start = performance.now();
      function tick(now){
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(target * eased * 10) / 10;
        el.textContent = (Number.isInteger(target) ? Math.round(value) : value) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target + suffix;
      }
      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.6 });
  counters.forEach(c => counterObserver.observe(c));

  /* ---------- Testimonial slider ---------- */
  const testiTrack = document.getElementById('testiTrack');
  const testiDotsWrap = document.getElementById('testiDots');
  if (testiTrack && testiDotsWrap){
    const cards = Array.from(testiTrack.querySelectorAll('.testi-card'));
    let active = 0;
    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => setActive(i));
      testiDotsWrap.appendChild(dot);
    });
    const dots = Array.from(testiDotsWrap.children);

    function setActive(i){
      cards[active].classList.remove('active');
      dots[active].classList.remove('active');
      active = i;
      cards[active].classList.add('active');
      dots[active].classList.add('active');
    }
    cards[0].classList.add('active');

    let autoplay = setInterval(() => setActive((active + 1) % cards.length), 5000);
    testiTrack.addEventListener('mouseenter', () => clearInterval(autoplay));
    testiTrack.addEventListener('mouseleave', () => {
      autoplay = setInterval(() => setActive((active + 1) % cards.length), 5000);
    });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(other => {
        if (other !== item){
          other.classList.remove('open');
          other.querySelector('.faq-a').style.maxHeight = null;
        }
      });
      item.classList.toggle('open', !isOpen);
      a.style.maxHeight = !isOpen ? a.scrollHeight + 'px' : null;
    });
  });

  /* ---------- Contact form validation + submit ---------- */
  const form = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  const formError = document.getElementById('formError');
  const CONTACT_ENDPOINT = 'mail/send-mail.php';

  if (form){
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      formSuccess.classList.remove('show');
      formError.classList.remove('show');

      let valid = true;
      form.querySelectorAll('[required]').forEach(input => {
        const field = input.closest('.field');
        const ok = input.type === 'email'
          ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())
          : input.value.trim().length > 0;
        field.classList.toggle('invalid', !ok);
        if (!ok) valid = false;
      });
      if (!valid) return;

      const submitLabel = document.getElementById('submitLabel');
      const submitBtn = form.querySelector('button[type="submit"]');
      submitLabel.textContent = 'Sending…';
      submitBtn.disabled = true;

      try {
        const formData = new FormData(form);
        const res = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        });
        const data = await res.json().catch(() => ({ success: false }));

        if (res.ok && data.success) {
          formSuccess.classList.add('show');
          form.reset();
          form.querySelectorAll('.field').forEach(f => f.classList.remove('invalid'));
        } else {
          formError.classList.add('show');
        }
      } catch (err) {
        formError.classList.add('show');
      } finally {
        submitLabel.textContent = 'Send Project Brief';
        submitBtn.disabled = false;
      }
    });
    form.querySelectorAll('input, select, textarea').forEach(input => {
      input.addEventListener('input', () => {
        input.closest('.field').classList.remove('invalid');
        formSuccess.classList.remove('show');
        formError.classList.remove('show');
      });
    });
  }

  /* ---------- Newsletter form ---------- */
  const newsForm = document.getElementById('newsForm');
  if (newsForm){
    newsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsForm.querySelector('input');
      const btn = newsForm.querySelector('button');
      btn.textContent = '✓';
      input.value = '';
      setTimeout(() => { btn.textContent = '→'; }, 2000);
    });
  }

})();
