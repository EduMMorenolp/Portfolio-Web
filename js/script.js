// ./js/script.js

document.addEventListener('DOMContentLoaded', () => {
  /* ---------------- Theme Toggle with Persistence ---------------- */
  const themeToggle = document.getElementById('theme-toggle');
  const sunIcon = document.querySelector('.sun-icon');
  const moonIcon = document.querySelector('.moon-icon');

  function applyTheme(isLight) {
    document.body.classList.toggle('light-mode', isLight);
    if (sunIcon) sunIcon.classList.toggle('hidden', isLight);
    if (moonIcon) moonIcon.classList.toggle('hidden', !isLight);
    if (themeToggle) themeToggle.setAttribute('aria-pressed', String(isLight));
  }

  let initialLight = false;
  try {
    const savedTheme = localStorage.getItem('portfolio-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      initialLight = savedTheme === 'light';
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      initialLight = true;
    }
  } catch (_) {}

  applyTheme(initialLight);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextIsLight = !document.body.classList.contains('light-mode');
      applyTheme(nextIsLight);
      try {
        localStorage.setItem('portfolio-theme', nextIsLight ? 'light' : 'dark');
      } catch (_) {}
    });
  }

  /* ---------------- Mobile Menu & Experience Dropdown ---------------- */
  const menuToggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  const expDropdown = document.querySelector('.nav-dropdown');
  const expDropdownTrigger = document.getElementById('nav-exp-trigger');

  function setExpDropdownOpen(isOpen) {
    if (!expDropdown || !expDropdownTrigger) return;
    expDropdown.classList.toggle('open', isOpen);
    expDropdownTrigger.setAttribute('aria-expanded', String(isOpen));
  }

  function setMenuOpen(isOpen) {
    if (!nav || !menuToggle) return;
    nav.classList.toggle('active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    if (!isOpen) setExpDropdownOpen(false);
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setMenuOpen(!nav.classList.contains('active'));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (nav.classList.contains('active') && !nav.contains(e.target) && !menuToggle.contains(e.target)) {
        setMenuOpen(false);
      }
      if (expDropdown?.classList.contains('open') && !expDropdown.contains(e.target)) {
        setExpDropdownOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (expDropdown?.classList.contains('open')) {
          setExpDropdownOpen(false);
          expDropdownTrigger?.focus();
        } else if (nav.classList.contains('active')) {
          setMenuOpen(false);
          menuToggle.focus();
        }
      }
    });
  }

  if (expDropdownTrigger && expDropdown) {
    expDropdownTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      setExpDropdownOpen(!expDropdown.classList.contains('open'));
    });

    expDropdown.querySelectorAll('.nav-dropdown-item[data-exp-tab]').forEach((item) => {
      item.addEventListener('click', () => {
        if (typeof window.setExperienceTab === 'function') {
          window.setExperienceTab(item.dataset.expTab);
        }
        setExpDropdownOpen(false);
        setMenuOpen(false);
      });
    });
  }

  /* ---------------- Language Toggle ---------------- */
  const langToggle = document.getElementById('lang-toggle');
  const langText = document.querySelector('.lang-text');
  let currentLang = document.documentElement.lang || 'es';

  if (langText) {
    langText.textContent = currentLang.toUpperCase();
  }

  if (langToggle) {
    langToggle.addEventListener('click', () => {
      currentLang = currentLang === 'es' ? 'en' : 'es';
      document.documentElement.lang = currentLang;
      if (langText) langText.textContent = currentLang.toUpperCase();
      try {
        localStorage.setItem('portfolio-lang', currentLang);
      } catch (_) {}
      document.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang: currentLang } }));
    });
  }

  /* ---------------- Interactive Profile Card Flip ---------------- */
  const profileContainer = document.querySelector('.profile-container');
  if (profileContainer) {
    const toggleProfileFlip = () => {
      const flipped = profileContainer.classList.toggle('flipped');
      profileContainer.setAttribute('aria-pressed', String(flipped));
    };

    profileContainer.addEventListener('click', toggleProfileFlip);
    profileContainer.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleProfileFlip();
      }
    });
  }

  /* ---------------- Experience <-> Education Toggle ---------------- */
  const expToggleBtn = document.getElementById('experience-toggle');
  const expToggleHint = document.getElementById('experience-toggle-hint');

  const handleExperienceSwitch = () => {
    if (typeof window.toggleExperienceTab === 'function') {
      window.toggleExperienceTab();
    }
  };

  expToggleBtn?.addEventListener('click', handleExperienceSwitch);
  expToggleHint?.addEventListener('click', handleExperienceSwitch);

  /* ---------------- Project Category Filters ---------------- */
  const projectFilters = document.getElementById('project-filters');
  if (projectFilters) {
    projectFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn || !btn.dataset.filter) return;
      if (typeof window.setProjectFilter === 'function') {
        window.setProjectFilter(btn.dataset.filter);
      }
    });
  }

  /* ---------------- Email Reveal & Copy Button ---------------- */
  const emailLink = document.querySelector('.email-link');
  const emailText = emailLink?.querySelector('.email-text');
  if (emailLink && emailText) {
    const setInitialText = () => {
      emailText.textContent = window.uiStrings?.emailInitialText || 'Contacta conmigo';
    };

    setInitialText();

    emailLink.addEventListener('mouseenter', () => {
      if (!emailLink.dataset.revealed) {
        emailText.textContent = window.uiStrings?.emailHoverText || '👉 Click para revelar correo';
      }
    });

    emailLink.addEventListener('mouseleave', () => {
      if (!emailLink.dataset.revealed) {
        setInitialText();
      }
    });

    emailLink.addEventListener('click', (e) => {
      e.preventDefault();
      const encodedEmail = emailLink.dataset.email;
      if (!encodedEmail) return;

      const email = atob(encodedEmail);
      if (!emailLink.dataset.revealed) {
        emailText.textContent = email;
        emailLink.dataset.revealed = 'true';
      } else {
        window.location.href = 'mailto:' + email;
      }
    });
  }

  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn && emailLink) {
    let copyTimeout = null;
    copyEmailBtn.addEventListener('click', async () => {
      const encodedEmail = emailLink.dataset.email;
      if (!encodedEmail) return;
      const email = atob(encodedEmail);

      try {
        await navigator.clipboard.writeText(email);
      } catch (_) {
        const tmp = document.createElement('input');
        tmp.value = email;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }

      if (emailText) {
        emailText.textContent = email;
        emailLink.dataset.revealed = 'true';
      }

      const labelEl = copyEmailBtn.querySelector('.copy-email-label');
      copyEmailBtn.classList.add('copied');
      if (labelEl) labelEl.textContent = window.uiStrings?.emailCopiedText || '¡Copiado!';

      if (copyTimeout) clearTimeout(copyTimeout);
      copyTimeout = setTimeout(() => {
        copyEmailBtn.classList.remove('copied');
        if (labelEl) labelEl.textContent = window.uiStrings?.copyEmailLabel || 'Copiar correo';
      }, 2200);
    });
  }

  /* ---------------- Reveal Animations (Scroll Observer) ---------------- */
  let revealObserver = null;

  function initRevealObservers() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }

    const targets = document.querySelectorAll('.bento-card, .proyecto, .experience-item');
    if (!targets.length) return;

    revealObserver = new IntersectionObserver(
      (entries, observerInstance) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observerInstance.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    targets.forEach((el) => {
      if (el.classList.contains('experience-item') && el === document.querySelector('.experience-item')) {
        el.classList.add('visible');
        return;
      }
      revealObserver.observe(el);
    });
  }

  initRevealObservers();
  document.addEventListener('i18n:rendered', initRevealObservers);

  /* ---------------- Navbar Scroll State & Scrollspy ---------------- */
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('header nav > ul > li > a[href^="#"]');

  function onScroll() {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    }

    const scrollPos = window.scrollY + 180;
    let activeId = '';
    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
        activeId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.slice(1);
      link.classList.toggle('active', Boolean(activeId && target === activeId));
    });

    if (expDropdownTrigger) {
      expDropdownTrigger.classList.toggle('active', activeId === 'experiencia');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
});
