/**
 * MOTION ENGINE - MOTION.JS
 * M Rafi Hibatulloh | Portfolio Engineering System
 *
 * 1. Smooth inertial wheel scrolling (desktop, fine pointer only)
 * 2. Lightweight scroll parallax for [data-parallax] + sensible auto targets
 *
 * Uses the individual CSS `translate` / `scale` properties so it composes with
 * existing reveal / tilt transforms instead of overwriting them.
 */
(function () {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduceMotion) return;

  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const maxScroll = () => Math.max(0, root.scrollHeight - window.innerHeight);

  // ---------------------------------------------------------------------------
  // 1. Smooth wheel scrolling
  // ---------------------------------------------------------------------------
  if (finePointer) {
    const state = { target: window.scrollY, current: window.scrollY, running: false };
    const EASE = 0.1;

    const canScrollInside = function (el, dy) {
      while (el && el !== document.body && el !== root) {
        if (el.nodeType === 1) {
          const oy = getComputedStyle(el).overflowY;
          if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
            if (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
            if (dy < 0 && el.scrollTop > 0) return true;
          }
        }
        el = el.parentElement;
      }
      return false;
    };

    const isLocked = function () {
      if (root.classList.contains('is-loading')) return true;
      if (getComputedStyle(document.body).overflow === 'hidden') return true;
      return !!document.querySelector('.palette-overlay.open');
    };

    const loop = function () {
      state.current += (state.target - state.current) * EASE;
      if (Math.abs(state.target - state.current) < 0.5) {
        state.current = state.target;
        state.running = false;
      }
      window.scrollTo({ top: state.current, behavior: 'instant' });
      if (state.running) requestAnimationFrame(loop);
    };

    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.defaultPrevented || isLocked()) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (canScrollInside(e.target, e.deltaY)) return;

      e.preventDefault();
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 40;
      else if (e.deltaMode === 2) delta *= window.innerHeight;

      if (!state.running) {
        state.current = window.scrollY;
        state.target = window.scrollY;
      }
      state.target = clamp(state.target + delta, 0, maxScroll());

      if (!state.running) {
        state.running = true;
        requestAnimationFrame(loop);
      }
    }, { passive: false });

    // Keyboard / scrollbar / anchor scrolling takes over cleanly
    ['keydown', 'mousedown', 'touchstart'].forEach(function (evt) {
      window.addEventListener(evt, function () {
        state.running = false;
      }, { passive: true });
    });
  }

  // ---------------------------------------------------------------------------
  // 2. Scroll parallax
  // ---------------------------------------------------------------------------
  const items = [];

  const register = function (el, speed, opts) {
    if (!el || el.dataset.parallaxBound) return;
    el.dataset.parallaxBound = '1';
    items.push(Object.assign({ el: el, speed: speed, top: 0, height: 0, max: 140, fade: false, zoom: false }, opts || {}));
  };

  // Explicit opt-in
  document.querySelectorAll('[data-parallax]').forEach(function (el) {
    register(el, parseFloat(el.dataset.parallax) || 0.1);
  });

  // Auto targets (keep it subtle, desktop + tablet)
  const firstSection = document.querySelector('main > section:first-of-type');
  const homeHero = document.querySelector('.hero');
  if (homeHero) {
    register(homeHero.querySelector(':scope > .reveal:first-child'), 0.08, { fade: true });
    register(homeHero.querySelector('.hero-portrait-frame'), -0.06);
  } else if (firstSection) {
    const head = firstSection.querySelector('.container');
    register(head, 0.12, { fade: true });
  }

  // Inner-image parallax: image drifts inside its (overflow-hidden) frame
  document.querySelectorAll('.project-thumb img, .about-portrait-frame img').forEach(function (img) {
    register(img, 0.08, { zoom: true, max: 28 });
  });

  if (!items.length) return;

  const measure = function () {
    const sy = window.scrollY;
    items.forEach(function (it) {
      it.el.style.translate = '';
      const r = (it.zoom ? it.el.parentElement : it.el).getBoundingClientRect();
      it.top = r.top + sy;
      it.height = r.height;
      if (it.zoom) it.el.style.scale = '1.12';
    });
  };

  let ticking = false;
  const update = function () {
    ticking = false;
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const mobile = window.innerWidth < 640;

    items.forEach(function (it) {
      // skip elements far outside the viewport
      if (it.top + it.height < sy - 200 || it.top > sy + vh + 200) return;
      const speed = mobile ? it.speed * 0.5 : it.speed;
      const fromCenter = (sy + vh / 2) - (it.top + it.height / 2);
      const y = clamp(fromCenter * speed, -it.max, it.max);
      it.el.style.translate = '0 ' + y.toFixed(2) + 'px';

      if (it.fade) {
        const progress = clamp(sy / Math.max(it.top + it.height, 1), 0, 1);
        // leave opacity to the reveal system until the user actually scrolls
        it.el.style.opacity = progress > 0 ? String(1 - progress * 0.55) : '';
      }
    });
  };

  const requestUpdate = function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  const init = function () {
    measure();
    update();
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', function () {
    measure();
    requestUpdate();
  });
  window.addEventListener('load', init);
  (window.onPageReady || function (fn) { fn(); })(init);
  init();

  // ---------------------------------------------------------------------------
  // 3. Starfield & Shooting Stars Background Canvas (alfari.my.id aesthetic)
  // ---------------------------------------------------------------------------
  (function initStarfield() {
    if (document.getElementById('starfield-canvas')) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'starfield-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0, height = 0, dpr = 1;
    let stars = [];
    let shooters = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 768 ? 55 : 115;
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.35 + 0.3,
        alpha: Math.random() * 0.65 + 0.2,
        speed: Math.random() * 0.015 + 0.005,
        phase: Math.random() * Math.PI * 2,
        tint: Math.random() > 0.72 ? '160, 196, 255' : '240, 240, 255'
      }));
    }

    function spawnShooter() {
      if (shooters.length >= 2) return;
      shooters.push({
        x: Math.random() * width * 0.8 + width * 0.1,
        y: Math.random() * height * 0.35,
        len: Math.random() * 90 + 70,
        vx: -(Math.random() * 5 + 6),
        vy: Math.random() * 3 + 3,
        life: 1
      });
    }

    resize();
    window.addEventListener('resize', resize);

    let lastShooter = performance.now();
    function frame(now) {
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        const twinkle = 0.55 + 0.45 * Math.sin(now * s.speed * 0.12 + s.phase);
        ctx.fillStyle = `rgba(${s.tint}, ${(s.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (now - lastShooter > 3600 + Math.random() * 3500) {
        spawnShooter();
        lastShooter = now;
      }

      for (let i = shooters.length - 1; i >= 0; i--) {
        const sh = shooters[i];
        const grad = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 8, sh.y - sh.vy * 8);
        grad.addColorStop(0, `rgba(219, 234, 254, ${sh.life.toFixed(2)})`);
        grad.addColorStop(1, 'rgba(44, 103, 237, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x - sh.vx * 8, sh.y - sh.vy * 8);
        ctx.stroke();

        sh.x += sh.vx;
        sh.y += sh.vy;
        sh.life -= 0.018;
        if (sh.life <= 0 || sh.x < -120 || sh.y > height + 120) {
          shooters.splice(i, 1);
        }
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();
})();
