/**
 * ANIMATIONS & MODERN UX CONTROLLER (60 FPS PERFORMANCE TUNED)
 * M Rafi Hibatulloh | Modern Portfolio Engineering System
 * 
 * Features:
 * 1. Global Viewport Scroll Progress Bar
 * 2. IntersectionObserver for dynamic scroll-triggered reveals (sections, text, images, cards)
 * 3. 3D Card Tilt & Dynamic Cursor Spotlight effect
 * 4. Interactive Hero Terminal typing simulation
 * 5. Interactive Stat Counter animation with easeOutExpo
 */

(function () {
  'use strict';

  const onReady = window.onPageReady || function (fn) { fn(); };

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- 1. Top Reading Scroll Progress Bar ---
  if (!prefersReduced) {
    let progressBar = document.getElementById('scroll-progress-bar');
    if (!progressBar) {
      progressBar = document.createElement('div');
      progressBar.id = 'scroll-progress-bar';
      progressBar.className = 'scroll-progress-bar';
      progressBar.setAttribute('aria-hidden', 'true');
      document.body.prepend(progressBar);
    }

    let ticking = false;
    function updateScrollProgress() {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        const scrolled = (window.scrollY / scrollHeight) * 100;
        progressBar.style.transform = `scaleX(${Math.min(Math.max(scrolled, 0), 100) / 100})`;
      }
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollProgress);
        ticking = true;
      }
    }, { passive: true });
    updateScrollProgress();
  }

  // --- 2. Bidirectional Kinetic Scroll Reveal (Up & Down + Post-Loader Choreography) ---
  const autoCards = document.querySelectorAll(
    '.alfari-edu-card, .alfari-stat-card, .alfari-portfolio-card, .cert-thumb-card, .alfari-tech-tile, .findme-card, .footer-main-grid > div'
  );
  autoCards.forEach((el, idx) => {
    if (!el.classList.contains('reveal') && !el.classList.contains('motion-reveal')) {
      el.classList.add('motion-reveal');
      el.style.transitionDelay = `${(idx % 6) * 85}ms`;
    }
  });

  const revealSelector =
    '.reveal, .reveal-scale, .reveal-left, .reveal-right, .reveal-stagger, .img-reveal, .motion-reveal, .project-card, .feat-card, .service-card, .stat-item, .contact-channel-card, .timeline-item, .editorial-cta-card, .footer-cta-card, .about-portrait-frame, .section-heading, .editorial-card';

  if (!prefersReduced && 'IntersectionObserver' in window) {
    const revealTargets = document.querySelectorAll(revealSelector);

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const images = entry.target.querySelectorAll('img');
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          images.forEach(img => img.classList.add('active'));
        } else {
          entry.target.classList.remove('active');
          images.forEach(img => img.classList.remove('active'));
        }
      });
    }, {
      threshold: 0.06,
      rootMargin: '0px 0px -16px 0px'
    });

    onReady(() => {
      setTimeout(() => {
        revealTargets.forEach(el => revealObserver.observe(el));
      }, 90);
    });

    // Re-trigger crisp entrance when switching Portfolio tabs on any device
    document.querySelectorAll('[data-portfolio-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        const targetName = tab.getAttribute('data-portfolio-tab');
        const panel = document.querySelector(`[data-portfolio-panel="${targetName}"]`);
        if (!panel) return;
        panel.classList.remove('is-entering');
        void panel.offsetWidth;
        panel.classList.add('is-entering');
        panel.querySelectorAll('.reveal, .motion-reveal').forEach(child => {
          child.classList.remove('active');
          requestAnimationFrame(() => child.classList.add('active'));
        });
      });
    });
  } else {
    // Fallback: immediate display if reduced motion is requested or unsupported
    document.querySelectorAll(revealSelector).forEach(el => el.classList.add('active'));
  }

  // --- 3. 3D Tilt & Spotlight Glow Effect ---
  if (!prefersReduced && window.innerWidth > 768) {
    const cards = document.querySelectorAll('.tilt-card, .spotlight-card');

    cards.forEach(card => {
      card.addEventListener('mousemove', function (e) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Spotlight variable injection
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);

        // 3D tilt calculation
        if (card.classList.contains('tilt-card')) {
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;
          const rotateX = ((y - centerY) / centerY) * -5; // subtle -5 to +5 deg
          const rotateY = ((x - centerX) / centerX) * 5;  // subtle -5 to +5 deg
          card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
        }
      });

      card.addEventListener('mouseleave', function () {
        if (card.classList.contains('tilt-card')) {
          card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        }
        card.style.setProperty('--mouse-x', '-999px');
        card.style.setProperty('--mouse-y', '-999px');
      });
    });
  }

  // --- 4. Terminal Typing Animation (Hero Section) ---
  const typedEl = document.getElementById('typed-output');
  const termReplayBtn = document.getElementById('term-replay-btn');

  function startTypingSimulation() {
    if (!typedEl) return;
    const lines = [
      'Muhammad Rafi Hibatulloh',
      'Full-Stack Web Developer',
      'Stack: Laravel • PHP • JavaScript • Modern CSS • MySQL',
      'Status: Terbuka untuk magang & proyek web'
    ];

    typedEl.innerHTML = `
      <div style="margin-bottom:8px;">
        <span class="prompt-cyan">visitor@rafi-dev:~$</span> <span class="font-mono" style="color:var(--text-primary);">whoami --verbose</span>
      </div>
    `;

    document.querySelectorAll('.term-tab').forEach(t => {
      if (t.dataset.tab === 'whoami') t.classList.add('active');
      else t.classList.remove('active');
    });

    if (prefersReduced) {
      typedEl.innerHTML += lines.map(line => `<div><span class="prompt-emerald">✓</span> ${line}</div>`).join('');
    } else {
      let lineIndex = 0;
      let charIndex = 0;

      function typeNextChar() {
        if (lineIndex < lines.length) {
          const currentLine = lines[lineIndex];
          if (charIndex === 0) {
            const lineDiv = document.createElement('div');
            lineDiv.id = `term-line-${lineIndex}`;
            lineDiv.innerHTML = `<span class="prompt-emerald">✓</span> `;
            typedEl.appendChild(lineDiv);
          }

          const lineDiv = document.getElementById(`term-line-${lineIndex}`);
          if (charIndex < currentLine.length) {
            lineDiv.innerHTML += currentLine.charAt(charIndex);
            charIndex++;
            setTimeout(typeNextChar, 25);
          } else {
            lineIndex++;
            charIndex = 0;
            setTimeout(typeNextChar, 180);
          }
        } else {
          const cursorDiv = document.createElement('div');
          cursorDiv.style.marginTop = '10px';
          cursorDiv.innerHTML = `<span class="prompt-cyan">visitor@rafi-dev:~$</span> <span class="cursor-blink"></span>`;
          typedEl.appendChild(cursorDiv);
        }
      }

      setTimeout(typeNextChar, 300);
    }
  }

  if (typedEl) {
    onReady(startTypingSimulation);
    if (termReplayBtn) {
      termReplayBtn.addEventListener('click', function () {
        startTypingSimulation();
        if (window.showToast) window.showToast('Simulasi terminal dimulai ulang');
      });
    }
  }

  // --- 4.1 Interactive Terminal Tabs Controller ---
  const termTabs = document.querySelectorAll('.term-tab');
  const termBody = document.getElementById('typed-output');
  if (termTabs.length && termBody) {
    const tabContents = {
      whoami: `
        <div style="margin-bottom:8px;">
          <span class="prompt-cyan">visitor@rafi-dev:~$</span> <span class="font-mono" style="color:var(--text-primary);">whoami --verbose</span>
        </div>
        <div><span class="prompt-emerald">✓</span> Muhammad Rafi Hibatulloh</div>
        <div><span class="prompt-emerald">✓</span> Full-Stack Web Developer</div>
        <div><span class="prompt-emerald">✓</span> Stack: Laravel • PHP • JavaScript • Modern CSS • MySQL</div>
        <div><span class="prompt-emerald">✓</span> Status: Terbuka untuk magang &amp; proyek web</div>
        <div style="margin-top:10px;"><span class="prompt-cyan">visitor@rafi-dev:~$</span> <span class="cursor-blink"></span></div>
      `
    };

    termTabs.forEach(tab => {
      tab.addEventListener('click', function () {
        termTabs.forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        const tabKey = this.dataset.tab;
        if (tabContents[tabKey]) {
          termBody.innerHTML = tabContents[tabKey].trim();
        }
      });
    });
  }

  // --- 4.2 Home Featured Projects Filter Controller ---
  const homeFilters = document.querySelectorAll('[data-home-filter]');
  const homeCards = document.querySelectorAll('#home-featured-grid > article[data-home-category]');
  if (homeFilters.length && homeCards.length) {
    homeFilters.forEach(btn => {
      btn.addEventListener('click', function () {
        homeFilters.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        const filterVal = this.dataset.homeFilter;
        homeCards.forEach(card => {
          const cat = card.dataset.homeCategory;
          if (filterVal === 'all' || cat === filterVal) {
            card.style.display = 'flex';
            card.classList.add('active');
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // --- 5. Interactive Counter Animation (Automatic On Load & On Scroll) ---
  const statValues = document.querySelectorAll('.stat-value[data-counter-target]');
  if (statValues.length > 0) {
    const animTimers = new Map();

    function animateCounter(el) {
      const target = parseInt(el.getAttribute('data-counter-target'), 10) || 0;
      const suffix = el.getAttribute('data-counter-suffix') || '';
      const duration = target > 50 ? 1500 : 1000; // ms

      // Cancel any ongoing animation frame for this specific element
      if (animTimers.has(el)) {
        cancelAnimationFrame(animTimers.get(el));
      }

      el.dataset.animating = 'true';
      el.classList.remove('stat-counted');
      let startTime = null;

      function step(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // easeOutExpo curve for elegant, smooth deceleration
        const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const current = Math.floor(ease * target);

        el.textContent = current + suffix;

        if (progress < 1) {
          const rafId = requestAnimationFrame(step);
          animTimers.set(el, rafId);
        } else {
          el.textContent = target + suffix;
          el.dataset.animating = 'false';
          el.classList.add('stat-counted');
          animTimers.delete(el);
        }
      }

      const initialRaf = requestAnimationFrame(step);
      animTimers.set(el, initialRaf);
    }

    // 1. Trigger automatically when page initially loads
    onReady(() => setTimeout(() => {
      statValues.forEach(el => animateCounter(el));
    }, 300));

    // 2. Trigger automatically whenever user scrolls into the section
    if (!prefersReduced && 'IntersectionObserver' in window) {
      const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
          } else {
            // Reset to 0 when scrolled out of view so next scroll animates smoothly
            const suffix = entry.target.getAttribute('data-counter-suffix') || '';
            entry.target.textContent = '0' + suffix;
          }
        });
      }, {
        threshold: 0.2,
        rootMargin: '0px 0px -20px 0px'
      });

      statValues.forEach(el => {
        statsObserver.observe(el);
      });
    }

    // 3. Interactive Re-trigger on Click with Tooltip Feedback
    statValues.forEach(el => {
      const parentCard = el.closest('.stat-item');
      if (parentCard) {
        parentCard.style.cursor = 'pointer';
        parentCard.setAttribute('title', 'Klik untuk mengulang animasi');
        parentCard.addEventListener('click', () => {
          animateCounter(el);
        });
      }
    });
  }


  // --- Global Click Ripple Micro-Interaction ---
  document.addEventListener('click', function (e) {
    const target = e.target.closest('.btn, .filter-btn, .term-tab, .hero-command-pill, .hero-quick-prompt');
    if (!target) return;

    const rect = target.getBoundingClientRect();
    const circle = document.createElement('span');
    const diameter = Math.max(rect.width, rect.height);
    const radius = diameter / 2;

    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${e.clientX - rect.left - radius}px`;
    circle.style.top = `${e.clientY - rect.top - radius}px`;
    circle.classList.add('ripple-wave');

    const existingRipple = target.querySelector('.ripple-wave');
    if (existingRipple) {
      existingRipple.remove();
    }

    target.appendChild(circle);

    setTimeout(() => {
      circle.remove();
    }, 600);
  });


  // --- 6. Hero Role Typing & Portfolio Tab Switcher (alfari.my.id style) ---
  const heroRoleEl = document.getElementById('hero-typing-role-text');
  if (heroRoleEl) {
    const roles = ['Junior Full-Stack & Web Developer', 'Laravel & PHP Specialist', 'Modern UI/UX Engineer'];
    let rIdx = 0, cIdx = 0, deleting = false;
    function stepRole() {
      const word = roles[rIdx];
      if (!deleting) {
        cIdx++;
        heroRoleEl.textContent = word.slice(0, cIdx);
        if (cIdx === word.length) {
          deleting = true;
          setTimeout(stepRole, 1800);
          return;
        }
        setTimeout(stepRole, 55);
      } else {
        cIdx--;
        heroRoleEl.textContent = word.slice(0, cIdx);
        if (cIdx === 0) {
          deleting = false;
          rIdx = (rIdx + 1) % roles.length;
          setTimeout(stepRole, 350);
          return;
        }
        setTimeout(stepRole, 30);
      }
    }
    onReady(() => setTimeout(stepRole, 250));
  }

  const portfolioTabBtns = document.querySelectorAll('[data-portfolio-tab]');
  const portfolioPanels = document.querySelectorAll('[data-portfolio-panel]');
  if (portfolioTabBtns.length && portfolioPanels.length) {
    portfolioTabBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        const target = this.dataset.portfolioTab;
        portfolioTabBtns.forEach(b => b.classList.toggle('active', b === this));
        portfolioPanels.forEach(p => {
          const match = p.dataset.portfolioPanel === target;
          p.style.display = match ? 'block' : 'none';
          if (match) {
            p.querySelectorAll('.reveal').forEach(el => el.classList.add('active'));
          }
        });
      });
    });
  }

})();
