(function () {
  'use strict';

  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgress');
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const toastEl = document.getElementById('toast');

  const isEnglish = (document.documentElement.lang || '').toLowerCase().startsWith('en');

  /* 1. Scroll Progress, Sticky Header & Deterministic Scroll-Spy --------- */
  const spyTargets = [
    { el: document.getElementById('inicio'), href: '' },
    { el: document.getElementById('top'), href: '' },
    { el: document.getElementById('sobre'), href: '#sobre' },
    { el: document.getElementById('skills'), href: '#skills' },
    { el: document.getElementById('projetos'), href: '#projetos' },
    { el: document.getElementById('servicos'), href: '#servicos' },
    { el: document.getElementById('experiencias'), href: '#experiencias' },
    { el: document.getElementById('educacao'), href: '#experiencias' },
    { el: document.getElementById('contato'), href: '#contato' },
    { el: document.getElementById('work'), href: '#work' },
    { el: document.getElementById('rates'), href: '#rates' },
    { el: document.getElementById('process'), href: '#process' },
    { el: document.getElementById('faq'), href: '#faq' },
    { el: document.getElementById('contact'), href: '#contact' },
  ].filter((t) => t.el);

  const bottomHref = document.getElementById('contact') ? '#contact' : '#contato';

  function updateScrollState() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (progressBar) progressBar.style.width = progress + '%';
    if (header) header.classList.toggle('scrolled', scrollTop > 28);

    let activeHref = '';
    if (docHeight > 0 && scrollTop >= docHeight - 24) {
      activeHref = bottomHref;
    } else {
      const triggerY = window.innerHeight * 0.34;
      for (const target of spyTargets) {
        if (target.el.getBoundingClientRect().top <= triggerY) {
          activeHref = target.href;
        }
      }
    }

    navLinks.forEach((link) => {
      link.classList.toggle('active', Boolean(activeHref) && link.getAttribute('href') === activeHref);
    });
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  window.addEventListener('resize', updateScrollState, { passive: true });
  updateScrollState();

  /* 2. Mobile Drawer ------------------------------------------------------ */
  if (menuToggle && mobileDrawer) {
    const toggleDrawer = (force) => {
      const isOpen = typeof force === 'boolean' ? force : !mobileDrawer.classList.contains('open');
      mobileDrawer.classList.toggle('open', isOpen);
      mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    menuToggle.addEventListener('click', () => toggleDrawer());
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleDrawer(false));
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        toggleDrawer(false);
      }
    });
  }

  /* 3. Scroll Reveal ------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -36px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* 4. Serpentine S-Curve SVG Builder (supports 2+ rows dynamically) ------ */
  function drawSerpentine(container) {
    const svg = container.querySelector('.serpentine-svg');
    const rows = Array.from(container.querySelectorAll('.timeline-row'));
    if (!svg || rows.length < 2) return;

    if (window.innerWidth <= 720) {
      svg.innerHTML = '';
      return;
    }

    const rect = container.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w < 100 || h < 100) return;

    const rowRects = rows.map((r) => r.getBoundingClientRect());
    const ys = [Math.max(12, rowRects[0].top - rect.top)];
    for (let i = 0; i < rowRects.length - 1; i++) {
      ys.push((rowRects[i].bottom - rect.top + (rowRects[i + 1].top - rect.top)) / 2);
    }
    ys.push(Math.min(h - 12, rowRects[rowRects.length - 1].bottom - rect.top));

    const padSide = 16;
    const startX = padSide + 14;
    const commands = [`M ${startX} ${ys[0]}`];
    let endX = startX;

    for (let i = 0; i < rows.length; i++) {
      const yTop = ys[i];
      const yBot = ys[i + 1];
      const rad = Math.max(24, (yBot - yTop) / 2);
      const turnsRight = i % 2 === 0;

      if (turnsRight) {
        const turnX = w - padSide - rad;
        commands.push(`L ${turnX} ${yTop}`);
        commands.push(`A ${rad} ${rad} 0 0 1 ${turnX} ${yBot}`);
        endX = startX;
      } else {
        const turnX = padSide + rad;
        commands.push(`L ${turnX} ${yTop}`);
        commands.push(`A ${rad} ${rad} 0 0 0 ${turnX} ${yBot}`);
        endX = w - padSide - 14;
      }
    }

    commands.push(`L ${endX} ${ys[ys.length - 1]}`);
    const d = commands.join(' ');

    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `
      <path class="serpentine-path" d="${d}" />
      <circle class="serpentine-dot" cx="${startX}" cy="${ys[0]}" r="6.5" />
      <circle class="serpentine-dot" cx="${endX}" cy="${ys[ys.length - 1]}" r="6.5" />
    `;

    const path = svg.querySelector('.serpentine-path');
    if (path) {
      const totalLen = path.getTotalLength();
      if (!container.dataset.drawn) {
        path.style.strokeDasharray = `${totalLen}`;
        path.style.strokeDashoffset = `${totalLen}`;
      } else {
        path.style.strokeDasharray = 'none';
        path.style.strokeDashoffset = '0';
      }
    }
  }

  const serpentines = Array.from(document.querySelectorAll('[data-serpentine]'));
  const redrawAllSerpentines = () => serpentines.forEach(drawSerpentine);

  if ('IntersectionObserver' in window) {
    const serpObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const container = entry.target;
          const path = container.querySelector('.serpentine-path');
          container.dataset.drawn = 'true';
          if (path) path.style.strokeDashoffset = '0';
          serpObs.unobserve(container);
        });
      },
      { threshold: 0.2 }
    );
    serpentines.forEach((el) => serpObs.observe(el));
  } else {
    serpentines.forEach((el) => { el.dataset.drawn = 'true'; });
  }

  window.addEventListener('load', redrawAllSerpentines);
  window.addEventListener('resize', redrawAllSerpentines);
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(redrawAllSerpentines);
    serpentines.forEach((el) => ro.observe(el));
  }
  redrawAllSerpentines();

  /* 5. Native Vertical Video Player (auto-detects local .mp4) ------------- */
  document.querySelectorAll('[data-video-frame]').forEach((frame) => {
    const video = frame.querySelector('.project-video');
    const toggleBtn = frame.querySelector('[data-video-toggle]');
    const muteBtn = frame.querySelector('[data-video-mute]');
    const progressFill = frame.querySelector('[data-video-progress]');
    if (!video) return;

    const activateVideoMode = () => {
      frame.classList.add('has-video');
    };

    const togglePlayback = () => {
      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    video.addEventListener('loadeddata', activateVideoMode, { once: true });
    video.addEventListener('canplay', activateVideoMode, { once: true });
    if (video.readyState >= 2) activateVideoMode();

    video.addEventListener('click', togglePlayback);
    video.addEventListener('play', () => {
      frame.classList.add('is-playing');
      if (toggleBtn) toggleBtn.setAttribute('aria-label', isEnglish ? 'Pause video' : 'Pausar vídeo');
    });
    video.addEventListener('pause', () => {
      frame.classList.remove('is-playing');
      if (toggleBtn) toggleBtn.setAttribute('aria-label', isEnglish ? 'Play video' : 'Reproduzir vídeo');
    });
    video.addEventListener('timeupdate', () => {
      if (progressFill && video.duration > 0) {
        progressFill.style.width = ((video.currentTime / video.duration) * 100).toFixed(2) + '%';
      }
    });

    if (toggleBtn) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePlayback();
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        video.muted = !video.muted;
        frame.classList.toggle('is-muted', video.muted);
        muteBtn.setAttribute(
          'aria-label',
          isEnglish
            ? (video.muted ? 'Unmute video' : 'Mute video')
            : (video.muted ? 'Ativar som' : 'Silenciar vídeo')
        );
      });
    }
  });

  /* 6. Lightbox Gallery --------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxClose = document.getElementById('lightboxClose');
  let lastTrigger = null;

  function openLightbox(src, title, desc, trigger) {
    if (!lightbox || !lightboxImg) return;
    lastTrigger = trigger || null;
    lightboxImg.src = src;
    lightboxImg.alt = title || 'Visualização ampliada';
    if (lightboxTitle) lightboxTitle.textContent = title || '';
    if (lightboxDesc) lightboxDesc.textContent = desc || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox(
        btn.getAttribute('data-lightbox-src'),
        btn.getAttribute('data-lightbox-title'),
        btn.getAttribute('data-lightbox-desc'),
        btn
      );
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });

  /* 7. Copy to Clipboard + Toast ------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
      } catch (_) {
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      btn.classList.add('copied');
      showToast((isEnglish ? 'Copied: ' : 'Copiado: ') + value);
      setTimeout(() => btn.classList.remove('copied'), 1600);
    });
  });

  /* 8. English Contact Form & Package Pre-selection ----------------------- */
  const enForm = document.getElementById('enContactForm');
  const pkgSelect = document.getElementById('cfPackage');
  const copyBriefBtn = document.getElementById('copyBriefBtn');

  document.querySelectorAll('[data-select-package]').forEach((cta) => {
    cta.addEventListener('click', () => {
      const pkg = cta.getAttribute('data-select-package');
      if (pkgSelect && pkg) {
        pkgSelect.value = pkg;
      }
      const briefInput = document.getElementById('cfBrief');
      if (briefInput) {
        setTimeout(() => briefInput.focus({ preventScroll: true }), 450);
      }
    });
  });

  function buildBriefText() {
    if (!enForm) return '';
    const name = (enForm.elements.name.value || '').trim();
    const email = (enForm.elements.email.value || '').trim();
    const pkg = (enForm.elements.package.value || '').trim();
    const brief = (enForm.elements.brief.value || '').trim();
    return [
      `Name: ${name || '(not provided)'}`,
      `Email: ${email || '(not provided)'}`,
      `Package: ${pkg}`,
      '',
      'Project brief / footage link:',
      brief || '(add details here)',
    ].join('\n');
  }

  if (enForm) {
    enForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const pkg = (enForm.elements.package.value || 'Short-form video editing').trim();
      const subject = encodeURIComponent(`Video Editing Project — ${pkg}`);
      const body = encodeURIComponent(buildBriefText());
      window.location.href = `mailto:mello@auveloir.com?subject=${subject}&body=${body}`;
      showToast('Opening email client...');
    });
  }

  if (copyBriefBtn && enForm) {
    copyBriefBtn.addEventListener('click', async () => {
      const text = buildBriefText();
      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast('Brief copied to clipboard');
    });
  }
})();
