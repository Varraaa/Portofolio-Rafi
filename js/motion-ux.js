/* ===== motion-ux.js ===== GSAP 3.14 + ScrollTrigger + SplitText + Flip + Lenis ===== */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const onReady = window.onPageReady || function (fn) { fn(); };

  /* ---------- Command Palette (<dialog class="palette">) ---------- */
  const palette = $('.palette');
  if (palette) {
    const input = $('input', palette);
    const links = $$('a', palette);
    const filter = () => links.forEach(a => {
      a.hidden = !a.textContent.toLowerCase().includes(input.value.toLowerCase());
    });
    const open = () => {
      input.value = '';
      filter();
      if (typeof palette.showModal === 'function') palette.showModal();
      window.lenis?.stop();
    };
    window.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        palette.open ? palette.close() : open();
      }
    });
    $$('[data-palette-open]').forEach(b => b.addEventListener('click', open));
    input.addEventListener('input', filter);
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') links.find(a => !a.hidden)?.click();
    });
    links.forEach(a => a.addEventListener('click', () => palette.close()));
    palette.addEventListener('click', e => { if (e.target === palette) palette.close(); });
    palette.addEventListener('close', () => window.lenis?.start());
  }

  /* If CDN fails or GSAP unavailable, keep everything visible */
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  if (window.Flip) gsap.registerPlugin(Flip);
  gsap.defaults({ ease: 'expo.out', duration: 0.85 });

  /* ---------- Navbar active section tracking ---------- */
  $$('section[id]').forEach(section => ScrollTrigger.create({
    trigger: section,
    start: 'top 50%',
    end: 'bottom 50%',
    onToggle: self => $$(`[data-nav] a[href="#${section.id}"]`)
      .forEach(a => a.setAttribute('aria-current', String(self.isActive)))
  }));

  if (reduced) return;

  /* ---------- Lenis Smooth Scroll ---------- */
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.095, anchors: { offset: -80 } });
    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Scroll Progress Bar (Navbar always stays fixed) ---------- */
  let bar = $('.scroll-progress');
  if (!bar) {
    bar = Object.assign(document.createElement('div'), { className: 'scroll-progress' });
    bar.setAttribute('aria-hidden', 'true');
    document.body.append(bar);
  }
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: self => {
      gsap.set(bar, { scaleX: self.progress });
    }
  });

  /* ---------- Hero Intro Choreography (runs after preloader lifts) ---------- */
  function intro() {
    const hero = $('[data-hero]');
    if (!hero) return;
    // Ensure parent reveal container is immediately visible so GSAP never reads opacity:0
    $$('.reveal', hero).forEach(r => r.classList.add('active'));

    const tl = gsap.timeline();
    const title = $('[data-hero-title]', hero);
    if (title && window.SplitText) {
      const split = SplitText.create(title, { type: 'words,chars', mask: 'words' });
      $$('.hero-gradient-text', title).forEach(grad => {
        grad.style.webkitBackgroundClip = 'initial';
        grad.style.backgroundClip = 'initial';
        grad.style.background = 'none';
        grad.style.webkitTextFillColor = '#3b82f6';
        grad.style.color = '#3b82f6';
      });
      tl.fromTo(
        split.chars,
        { yPercent: 110, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, stagger: 0.02, duration: 0.7, clearProps: 'opacity,visibility,transform' }
      );
    }
    const items = $$('[data-hero-item]', hero);
    if (items.length) {
      tl.fromTo(
        items,
        { y: 20, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, stagger: 0.09, duration: 0.7, clearProps: 'opacity,visibility,transform' },
        '-=0.45'
      );
    }
    const photo = $('[data-hero-photo]', hero);
    if (photo) {
      tl.fromTo(
        photo,
        { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.1 },
        { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.0, clearProps: 'clipPath,transform' },
        0.1
      );
    }
  }

  onReady(() => {
    intro();
    document.fonts?.ready?.then(() => {
      if (window.SplitText) {
        $$('[data-split]').forEach(el => SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: self => gsap.from(self.lines, {
            yPercent: 110,
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: 'top 86%', once: true }
          })
        }));
      }
      ScrollTrigger.refresh();
    });
  });

  /* ---------- Timeline Draw & Scroll Parallax ---------- */
  $$('[data-timeline]').forEach(t => {
    const line = $('.timeline-line', t);
    if (line) {
      gsap.fromTo(line, { scaleY: 0 }, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: t, start: 'top 78%', end: 'bottom 62%', scrub: 0.5 }
      });
    }
  });

  /* ---------- Desktop Fine-Pointer Interactions (Magnetic, Spotlight, 3D Tilt, Cursor Ring) ---------- */
  if (!finePointer) return;

  $$('[data-magnetic]').forEach(el => {
    const x = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.22);
      y((e.clientY - r.top - r.height / 2) * 0.22);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  $$('[data-spotlight]').forEach(el => el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  $$('[data-tilt]').forEach(el => {
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.55, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.55, ease: 'power3' });
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 7);
      rx(((e.clientY - r.top) / r.height - 0.5) * -7);
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });

  const glow = Object.assign(document.createElement('div'), { className: 'cursor-glow' });
  glow.setAttribute('aria-hidden', 'true');
  document.body.append(glow);
  const cx = gsap.quickTo(glow, 'x', { duration: 0.35, ease: 'power3' });
  const cy = gsap.quickTo(glow, 'y', { duration: 0.35, ease: 'power3' });
  window.addEventListener('pointermove', e => {
    glow.classList.add('is-visible');
    cx(e.clientX);
    cy(e.clientY);
  });
  document.documentElement.addEventListener('pointerleave', () => glow.classList.remove('is-visible'));
})();
