// ./js/i18n.js
(function () {
  const langCache = {};
  let currentLang = 'es';
  let currentExperienceTab = 'work'; // 'work' | 'education'
  let currentProjectFilter = 'all'; // 'all' | 'backend' | 'frontend'
  let currentData = null;

  async function fetchJSON(path) {
    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error('Fetch error ' + path);
      return await res.json();
    } catch (e) {
      console.error('i18n load failed:', path, e);
      return null;
    }
  }

  function setText(selector, text, isHTML = false) {
    const el = document.querySelector(selector);
    if (!el || text === undefined || text === null) return;
    if (isHTML) el.innerHTML = text;
    else el.textContent = text;
  }

  function setAttr(selector, attr, value) {
    const el = document.querySelector(selector);
    if (!el || value === undefined || value === null) return;
    el.setAttribute(attr, value);
  }

  function applyMeta(meta) {
    if (!meta) return;
    if (meta.title) document.title = meta.title;
    const description = document.querySelector('meta[name="description"]');
    if (description && meta.description) {
      description.setAttribute('content', meta.description);
    }
  }

  function applyUI(ui) {
    if (!ui) return;
    window.uiStrings = ui;

    setAttr('#menu-toggle', 'aria-label', ui.menuLabel || 'Menú');
    setAttr('#theme-toggle', 'aria-label', ui.themeLabel || 'Cambiar tema');
    setAttr('#lang-toggle', 'aria-label', ui.langLabel || 'Cambiar idioma');
    setText('.logo', ui.logoText || 'EM');

    setAttr('a[data-social="github"]', 'aria-label', ui.socialGithubLabel || 'GitHub');
    setAttr('a[data-social="linkedin"]', 'aria-label', ui.socialLinkedinLabel || 'LinkedIn');
    setAttr('a[data-social="cv"]', 'aria-label', ui.socialCvLabel || 'Ver CV');

    setAttr('.profile-back img', 'alt', ui.profileRealAlt || 'Foto real');
    setAttr('.profile-front img', 'alt', ui.profileAiAlt || 'Foto ilustración');
    setText('.profile-flip-hint', ui.profileFlipHint || 'Click o Enter para girar');

    setAttr('#copy-email-btn', 'aria-label', ui.copyEmailLabel || 'Copiar correo');
    setAttr('#copy-email-btn', 'title', ui.copyEmailLabel || 'Copiar correo');
    const copyLabelEl = document.querySelector('#copy-email-btn .copy-email-label');
    if (copyLabelEl && !document.getElementById('copy-email-btn')?.classList.contains('copied')) {
      copyLabelEl.textContent = ui.copyEmailLabel || 'Copiar correo';
    }
  }

  function applyNav(nav) {
    if (!nav) return;
    const linkMap = {
      '#habilidades': nav.habilidades,
      '#proyectos': nav.proyectos,
      '#contacto': nav.contacto
    };
    Object.keys(linkMap).forEach((href) => {
      const a = document.querySelector(`header nav > ul > li > a[href="${href}"]`);
      if (a && linkMap[href]) a.textContent = linkMap[href];
    });

    setText('.nav-exp-label', nav.experiencia);
    setText('.nav-dropdown-item[data-exp-tab="work"]', nav.experienciaLaboral);
    setText('.nav-dropdown-item[data-exp-tab="education"]', nav.educacion);
  }

  function applyHero(hero) {
    if (!hero) return;
    setText('.badge', hero.badge);
    setText('.hero-text h1', hero.title, true);
    setText('.hero-text > p', hero.subtitle, true);
    setText('.hero-buttons .btn-primary', hero.primaryBtn);
    setText('.hero-buttons .btn-outline', hero.secondaryBtn);
    setText('#hero-cv-btn .cv-btn-text', hero.cvBtn);
  }

  function renderSkills(skills, ui) {
    if (!skills) return;
    const section = document.querySelector('#habilidades');
    if (!section) return;

    setText('#habilidades .section-title', skills.sectionTitle || ui?.skillsSectionTitle);

    const legend = document.getElementById('skills-legend');
    if (legend && ui) {
      legend.innerHTML = `
        <span class="legend-title">${ui.skillLegendTitle || 'Nivel:'}</span>
        <span class="legend-item"><span class="legend-dot golden" aria-hidden="true"></span>${ui.tierGolden || 'Principal'}</span>
        <span class="legend-item"><span class="legend-dot silver" aria-hidden="true"></span>${ui.tierSilver || 'Sólido'}</span>
        <span class="legend-item"><span class="legend-dot bronce" aria-hidden="true"></span>${ui.tierBronce || 'En práctica'}</span>
      `;
    }

    const grid = section.querySelector('.bento-grid');
    if (!grid) return;

    grid.innerHTML = (skills.cards || [])
      .map((card) => {
        if (card.kind === 'tech') {
          const items = (card.items || [])
            .map(
              (item) => `
              <div class="tech-item ${item.tier || ''}">
                <img src="https://skillicons.dev/icons?i=${item.icon}" alt="${item.alt || item.label}" width="20" height="20" loading="lazy" />
                <span>${item.label}</span>
              </div>`
            )
            .join('');
          return `
            <div class="bento-card ${card.className || ''}">
              <h3>${card.title}</h3>
              <div class="tech-stack">${items}</div>
            </div>`;
        }

        if (card.kind === 'icons') {
          const items = (card.items || [])
            .map(
              (item) => `
              <div class="tool-chip" title="${item.label || item.alt || item.icon}">
                <img src="https://skillicons.dev/icons?i=${item.icon}" alt="${item.alt || item.icon}" width="22" height="22" loading="lazy" />
                <span>${item.label || item.alt || item.icon}</span>
              </div>`
            )
            .join('');
          return `
            <div class="bento-card ${card.className || ''}">
              <h3 class="herramientasTitulo">${card.title}</h3>
              <div class="tech-stack mini">${items}</div>
            </div>`;
        }

        if (card.kind === 'languages') {
          const items = (card.items || [])
            .map((item) => {
              if (typeof item === 'string') return `<p>${item}</p>`;
              return `
                <div class="lang-item">
                  <div class="lang-info">
                    <span class="lang-code">${item.code || ''}</span>
                    <span class="lang-name">${item.name || ''}</span>
                  </div>
                  <span class="lang-level">${item.level || ''}</span>
                </div>`;
            })
            .join('');
          return `
            <div class="bento-card ${card.className || ''}">
              <h3>${card.title}</h3>
              <div class="lang-list">${items}</div>
            </div>`;
        }

        return '';
      })
      .join('');
  }

  function renderExperience(data) {
    if (!data) return;
    const container = document.getElementById('experience-timeline');
    if (!container) return;

    const ui = data.ui || {};
    const isEducation = currentExperienceTab === 'education';
    const items = isEducation ? data.educacion : data.experiencia;

    const titleText = isEducation
      ? ui.educationSectionTitle || 'Educación'
      : ui.experienceSectionTitle || 'Experiencia Laboral';
    const toggleLabel = isEducation
      ? ui.switchToWork || 'Ver Experiencia Laboral'
      : ui.switchToEducation || 'Ver Educación';

    setText('#experience-section-title', titleText);

    const toggleBtn = document.getElementById('experience-toggle');
    if (toggleBtn) {
      toggleBtn.classList.toggle('is-education', isEducation);
      toggleBtn.setAttribute('aria-pressed', String(isEducation));
      toggleBtn.setAttribute('aria-label', toggleLabel);
      toggleBtn.setAttribute('title', toggleLabel);
    }

    const hintBtn = document.getElementById('experience-toggle-hint');
    if (hintBtn) {
      hintBtn.textContent = toggleLabel;
    }

    document.querySelectorAll('.nav-dropdown-item[data-exp-tab]').forEach((el) => {
      el.classList.toggle('active', el.dataset.expTab === currentExperienceTab);
    });

    if (!Array.isArray(items)) return;

    container.innerHTML = items
      .map((item) => {
        const tech = (item.tech || []).map((t) => `<span class="tech-tag">${t}</span>`).join('');
        const bodyHTML = Array.isArray(item.highlights)
          ? `<ul class="experience-highlights">${item.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>`
          : `<p class="description">${item.description || ''}</p>`;

        return `
          <div class="experience-item">
            <div class="experience-date">
              <span class="date-badge">${item.period}</span>
            </div>
            <div class="experience-content">
              <h3>${item.title}</h3>
              <p class="company">${item.company}</p>
              ${bodyHTML}
              <div class="tech-tags">${tech}</div>
            </div>
          </div>`;
      })
      .join('');
  }

  function renderProjectFilters(ui) {
    const filterContainer = document.getElementById('project-filters');
    if (!filterContainer) return;

    const filters = [
      { key: 'all', label: ui?.filterAll || 'Todos' },
      { key: 'backend', label: ui?.filterBackend || 'Backend' },
      { key: 'frontend', label: ui?.filterFrontend || 'Frontend' }
    ];

    filterContainer.innerHTML = filters
      .map(
        (f) => `
        <button
          type="button"
          class="filter-btn ${currentProjectFilter === f.key ? 'active' : ''}"
          data-filter="${f.key}"
          role="tab"
          aria-selected="${currentProjectFilter === f.key ? 'true' : 'false'}"
        >
          ${f.label}
        </button>`
      )
      .join('');
  }

  function renderProjects(projects, ui) {
    if (!projects) return;
    window.projectsData = projects;
    const container = document.getElementById('proyecto');
    if (!container || !Array.isArray(projects.proyecto)) return;

    setText('#proyectos .section-title', ui?.projectsSectionTitle || 'Proyectos Destacados');
    renderProjectFilters(ui);

    const list =
      currentProjectFilter === 'all'
        ? projects.proyecto
        : projects.proyecto.filter(
            (p) => Array.isArray(p.categoria) && p.categoria.includes(currentProjectFilter)
          );

    container.innerHTML = list
      .map((project) => {
        const categories = Array.isArray(project.categoria) ? project.categoria.join(' · ') : '';
        const statusBadge =
          project.status === 'en-desarrollo'
            ? `<span class="status-badge">${ui?.statusEnDesarrollo || 'En desarrollo'}</span>`
            : project.status === 'continua-mejora'
              ? `<span class="status-badge status-continua">${ui?.statusContinuaMejora || 'Continua mejora'}</span>`
              : project.status === 'founder'
                ? `<span class="status-badge status-founder">${ui?.statusFounder || 'Founder'}</span>`
                : '';

        const headerVisual = project.imagen
          ? `<img src="${project.imagen}" alt="${project.nombre}" loading="lazy" />`
          : `<div class="proyecto-banner">
               <span class="proyecto-category-tag">${categories}</span>
               ${statusBadge}
             </div>`;

        const codeBtn = project.github
          ? `<a href="${project.github}" target="_blank" rel="noopener noreferrer" class="btn-small btn-code">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
               ${project.verCodigo}
             </a>`
          : project.privateRepo
            ? `<span class="btn-small btn-private">
                 <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                 ${ui?.privateRepoLabel || 'Repo privado'}
               </span>`
            : '';

        const demoBtn = project.demo
          ? `<a href="${project.demo}" target="_blank" rel="noopener noreferrer" class="btn-small ${project.github ? 'btn-demo' : 'btn-code'}">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
               ${project.verDemo}
             </a>`
          : '';

        return `
          <article class="proyecto">
            ${headerVisual}
            <div class="proyecto-detalles">
              <h3>${project.nombre}</h3>
              ${project.imagen && statusBadge ? statusBadge : ''}
              <p>${project.descripcion}</p>
              <div class="tecnologias">
                ${(project.tec || []).map((tech) => `<span class="tec">${tech}</span>`).join('')}
              </div>
              <div class="botones">
                ${codeBtn}
                ${demoBtn}
              </div>
            </div>
          </article>`;
      })
      .join('');
  }

  function applyContact(contact, ui) {
    if (!contact) return;
    setText('.contact-content h2', contact.heading);
    setText('.contact-content p', contact.subheading);
    setText('label[for="name"]', contact.nameLabel || 'Nombre');
    setText('label[for="email"]', contact.emailLabel || 'Correo electrónico');
    setText('label[for="message"]', contact.messageLabel || 'Mensaje');
    setText('.btn-full', contact.sendButton || 'Enviar Mensaje');

    const emailLink = document.querySelector('.email-link');
    if (emailLink && contact.emailEncoded) emailLink.dataset.email = contact.emailEncoded;

    const form = document.getElementById('contact-form');
    if (form) {
      if (contact.emailEncoded) form.dataset.email = contact.emailEncoded;
      const next = form.querySelector('input[name="_next"]');
      if (next && contact.formNext) next.value = contact.formNext;
    }

    const emailText = document.querySelector('.email-text');
    if (emailText && ui?.emailInitialText && !emailLink?.dataset.revealed) {
      emailText.textContent = ui.emailInitialText;
    }
  }

  function applyFooter(footer) {
    if (!footer || !footer.copyright) return;
    const year = String(new Date().getFullYear());
    setText('footer .container p', footer.copyright.replace('{year}', year));
  }

  async function loadForLang(lang = 'es') {
    const normalized = lang === 'en' ? 'en' : 'es';
    currentLang = normalized;

    let data = langCache[normalized];
    if (!data) {
      data = await fetchJSON(`./json/${normalized}.json`);
      if (data) langCache[normalized] = data;
    }
    if (!data) return;

    currentData = data;
    applyMeta(data.meta);
    applyUI(data.ui);
    applyNav(data.nav);
    applyHero(data.hero);
    renderSkills(data.skills, data.ui);
    renderExperience(data);
    renderProjects(data.proyectos, data.ui);
    applyContact(data.contacto, data.ui);
    applyFooter(data.footer);

    document.dispatchEvent(new CustomEvent('i18n:rendered', { detail: { lang: normalized } }));
  }

  window.i18nLoad = function (lang = 'es') {
    loadForLang(lang).catch((e) => console.error('i18n loadForLang failed', e));
  };

  window.setExperienceTab = function (tab) {
    if (!currentData) return;
    const nextTab = tab === 'education' ? 'education' : 'work';
    if (nextTab === currentExperienceTab) {
      renderExperience(currentData);
      return;
    }

    const timeline = document.getElementById('experience-timeline');
    currentExperienceTab = nextTab;

    if (timeline) {
      timeline.classList.add('timeline-switching');
      setTimeout(() => {
        renderExperience(currentData);
        timeline.classList.remove('timeline-switching');
        document.dispatchEvent(new CustomEvent('i18n:rendered', { detail: { lang: currentLang } }));
      }, 150);
    } else {
      renderExperience(currentData);
      document.dispatchEvent(new CustomEvent('i18n:rendered', { detail: { lang: currentLang } }));
    }
  };

  window.toggleExperienceTab = function () {
    window.setExperienceTab(currentExperienceTab === 'work' ? 'education' : 'work');
  };

  window.setProjectFilter = function (filter) {
    if (!currentData || !filter) return;
    currentProjectFilter = filter;
    renderProjects(currentData.proyectos, currentData.ui);
    document.dispatchEvent(new CustomEvent('i18n:rendered', { detail: { lang: currentLang } }));
  };

  function resolveInitialLang() {
    try {
      const saved = localStorage.getItem('portfolio-lang');
      if (saved === 'es' || saved === 'en') return saved;
    } catch (_) {}
    const browserLang = (navigator.language || 'es').toLowerCase();
    return browserLang.startsWith('en') ? 'en' : 'es';
  }

  const initialLang = resolveInitialLang();
  document.documentElement.lang = initialLang;
  const langTextEl = document.querySelector('.lang-text');
  if (langTextEl) langTextEl.textContent = initialLang.toUpperCase();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.i18nLoad(initialLang));
  } else {
    window.i18nLoad(initialLang);
  }

  document.addEventListener('i18n:change', (e) => {
    const lang = e?.detail?.lang || document.documentElement.lang || 'es';
    window.i18nLoad(lang);
  });
})();
