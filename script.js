/* ==========================================================================
   script.js
   Phase 4: Navigation.
   Phase 5: Hero and About, filled from projects.json.
   Later phases add their functions to this file and call them from init().
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Shared helpers
     ------------------------------------------------------------------------ */

  // Creates an element. Text goes in with textContent, so JSON values are never read as HTML.
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // Accepts http(s) and mailto links. Relative paths (images, CV) are accepted only when allowRelative is true.
  function safeUrl(value, allowRelative) {
    if (typeof value !== 'string') return '';
    const v = value.trim();
    if (!v) return '';
    if (/^(https?:\/\/|mailto:)/i.test(v)) return v;
    if (allowRelative && !/^[a-z][a-z0-9+.-]*:/i.test(v) && !v.startsWith('//')) return v;
    return '';
  }

  // Sets text on an element by id. Hides the element when there is no text.
  function setText(id, value) {
    const node = document.getElementById(id);
    if (!node) return;
    node.textContent = value || '';
    node.hidden = !value;
  }

  // Static markup only. Never built from JSON values.
  const ICON_PERSON =
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>';

  // An empty label means the image is decorative, so the placeholder is hidden from screen readers
  function createPlaceholder(label) {
    const box = el('div', 'photo__placeholder');
    if (label) {
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', label);
    } else {
      box.setAttribute('aria-hidden', 'true');
    }
    box.innerHTML = ICON_PERSON;
    return box;
  }

  // Replaces a broken image with the placeholder.
  function handleImageFallback(img) {
    const frame = img.parentElement;
    if (!frame) return;
    frame.replaceChildren(createPlaceholder(img.alt));
  }

  // Builds a photo frame. Shows the image when it loads, or the placeholder when
  // there is no image path or the file fails to load.
  function createPhoto(src, alt, className, eager) {
    const frame = el('div', 'photo ' + className);
    const url = safeUrl(src, true);
    if (!url) {
      frame.appendChild(createPlaceholder(alt));
      return frame;
    }
    const img = el('img', 'photo__img');
    img.alt = alt;
    img.decoding = 'async';
    img.loading = eager ? 'eager' : 'lazy';
    img.addEventListener('error', () => handleImageFallback(img), { once: true });
    img.src = url;
    frame.appendChild(img);
    return frame;
  }

  /* ------------------------------------------------------------------------
     Data loading
     Every section reads projects.json through loadData(), so the file is
     fetched once. A failed load is cleared so it can be retried.
     ------------------------------------------------------------------------ */
  let dataPromise = null;

  function loadData() {
    if (!dataPromise) {
      dataPromise = fetch('./projects.json', { cache: 'no-cache' })
        .then((response) => {
          if (!response.ok) throw new Error('projects.json returned ' + response.status);
          return response.json();
        })
        .catch((error) => {
          dataPromise = null;
          throw error;
        });
    }
    return dataPromise;
  }

  /* ------------------------------------------------------------------------
     Navigation
     Menu open/close (link click, outside click, Escape), focus return,
     scrolled header state, and the active link.
     ------------------------------------------------------------------------ */
  function setupNavigation() {
    const header = document.getElementById('site-header');
    const nav = document.getElementById('site-nav');
    const toggle = document.getElementById('nav-toggle');
    if (!header || !nav) return;

    const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
    const desktopQuery = window.matchMedia('(min-width: 768px)');

    const isOpen = () => nav.classList.contains('is-open');

    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      if (toggle) {
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      }
    }

    function openMenu() {
      setOpen(true);
      if (links[0]) links[0].focus();
    }

    // Focus the hamburger without scrolling; the header is always on screen anyway.
    function focusToggle() {
      if (toggle) toggle.focus({ preventScroll: true });
    }

    // Closing returns focus to the hamburger button, unless the caller says
    // otherwise (for example, when the user clicked outside the menu).
    function closeMenu(options) {
      const returnFocus = !options || options.returnFocus !== false;
      if (!isOpen()) return;
      setOpen(false);
      if (returnFocus) focusToggle();
    }

    if (toggle) {
      toggle.addEventListener('click', () => {
        if (isOpen()) {
          closeMenu();
        } else {
          openMenu();
        }
      });
    }

    // Close when a link is chosen (on phones the menu covers the page).
    // The browser jumps to the section after the click, which would drop focus,
    // so focus moves to the hamburger once that jump has finished.
    links.forEach((link) => {
      link.addEventListener('click', () => {
        if (!isOpen()) return;
        setOpen(false);
        window.setTimeout(focusToggle, 0);
      });
    });

    // Close when clicking outside the menu and the toggle
    document.addEventListener('click', (event) => {
      if (!isOpen()) return;
      const target = event.target;
      if (nav.contains(target) || (toggle && toggle.contains(target))) return;
      closeMenu({ returnFocus: nav.contains(document.activeElement) });
    });

    // Close on Escape
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        closeMenu();
      }
    });

    // If the window grows to desktop size while the menu is open, close it
    const onBreakpointChange = (event) => {
      if (event.matches) closeMenu({ returnFocus: false });
    };
    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener('change', onBreakpointChange);
    } else {
      desktopQuery.addListener(onBreakpointChange);
    }

    // Header gets a subtle backdrop once the page has scrolled
    let ticking = false;
    const updateHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateHeader);
          ticking = true;
        }
      },
      { passive: true }
    );
    updateHeader();

    // Active link follows the section in view
    const setActive = (id) => {
      links.forEach((link) => {
        if (link.getAttribute('href') === '#' + id) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const sections = links
      .map((link) => document.getElementById(link.getAttribute('href').slice(1)))
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActive(entry.target.id);
          });
        },
        // A thin band across the middle of the viewport decides the active section
        { rootMargin: '-45% 0px -50% 0px' }
      );
      sections.forEach((section) => observer.observe(section));
    }
  }

  /* ------------------------------------------------------------------------
     Profile: hero and about (Phase 5)
     ------------------------------------------------------------------------ */

  // Feather-style stroke icons, in the order they appear in the hero.
  const SOCIALS = [
    {
      key: 'github',
      label: 'GitHub',
      paths:
        '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      paths:
        '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    },
    {
      key: 'twitter',
      label: 'Twitter',
      paths:
        '<path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/>',
    },
    {
      key: 'instagram',
      label: 'Instagram',
      paths:
        '<rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>',
    },
    {
      key: 'facebook',
      label: 'Facebook',
      paths:
        '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    },
  ];

  // Renders only the social links that have a URL. Hides the container when none do.
  function renderSocials(container, socials) {
    if (!container) return;
    const links = [];
    SOCIALS.forEach((social) => {
      const href = safeUrl(socials && socials[social.key], false);
      if (!href) return;
      const link = el('a', 'social-link');
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', social.label);
      link.title = social.label;
      link.innerHTML =
        '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
        social.paths +
        '</svg>';
      links.push(link);
    });
    container.replaceChildren(...links);
    container.hidden = links.length === 0;
  }

  function renderHeroPhoto(profile) {
    const container = document.getElementById('hero-image');
    if (!container) return;
    const alt = profile.name ? profile.name + ' photo' : 'Profile photo';
    container.replaceChildren(createPhoto(profile.image, alt, 'hero__photo', true));
  }

  function renderAbout(profile) {
    const grid = document.getElementById('about-grid');
    if (!grid) return;

    const body = el('div', 'about__body');
    if (profile.bio) body.appendChild(el('p', 'about__bio', profile.bio));

    const details = el('dl', 'about__details');
    [
      ['Role', profile.role],
      ['Location', profile.location],
      ['Education', profile.education],
    ].forEach(([label, value]) => {
      if (!value) return;
      const row = el('div', 'about__row');
      row.appendChild(el('dt', 'about__label', label));
      row.appendChild(el('dd', 'about__value', value));
      details.appendChild(row);
    });
    if (details.children.length) body.appendChild(details);

    // The CV button appears only when profile.cv is set
    const cv = safeUrl(profile.cv, true);
    if (cv) {
      const button = el('a', 'btn btn--primary about__cv', 'Download CV');
      button.href = cv;
      button.setAttribute('download', '');
      body.appendChild(button);
    }

    // The hero already shows the same photo with a description, so this copy is decorative
    grid.replaceChildren(createPhoto(profile.image, '', 'about__photo', false), body);
  }

  async function renderProfile() {
    let data;
    try {
      data = await loadData();
    } catch (error) {
      // Other sections keep working; Phase 7 adds the visible retry state for projects.
      console.warn('Portfolio content could not be loaded:', error);
      return;
    }

    const profile = (data && data.profile) || {};
    setText('site-brand', profile.name);
    setText('hero-name', profile.name);
    setText('hero-role', profile.role);
    setText('hero-intro', profile.intro);
    renderSocials(document.getElementById('hero-socials'), data && data.socials);
    renderHeroPhoto(profile);
    renderAbout(profile);
    renderContact(profile, data && data.socials);
    renderFooter(profile, data && data.socials);
  }

  /* ------------------------------------------------------------------------
     Contact and footer (Phase 8)
     The form has no backend. Submitting opens a pre-filled email draft, and the
     page never says the message was sent.
     ------------------------------------------------------------------------ */
  const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  const CONTACT_KEYS = ['name', 'email', 'message'];

  // Shows the email address and the form only when profile.email is a valid address.
  function renderContact(profile, socials) {
    const email = typeof profile.email === 'string' ? profile.email.trim() : '';
    const valid = EMAIL_PATTERN.test(email);

    const link = document.getElementById('contact-email');
    if (link) {
      link.hidden = !valid;
      if (valid) {
        link.href = 'mailto:' + email;
        link.textContent = email;
      }
    }

    const form = document.getElementById('contact-form');
    if (form) {
      form.hidden = !valid;
      if (valid) {
        form.dataset.email = email;
      } else {
        delete form.dataset.email;
      }
    }

    renderSocials(document.getElementById('contact-socials'), socials);
  }

  function contactFieldError(key, fields) {
    const value = fields[key].value.trim();
    if (key === 'name') return value ? '' : 'Please enter your name.';
    if (key === 'email') {
      if (!value) return 'Please enter your email address.';
      return EMAIL_PATTERN.test(value) ? '' : 'Please enter a valid email address.';
    }
    return value.length >= 10 ? '' : 'Please write a message of at least 10 characters.';
  }

  function setFieldError(field, message) {
    const error = document.getElementById(field.id + '-error');
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      if (error) {
        error.textContent = message;
        error.hidden = false;
        field.setAttribute('aria-describedby', error.id);
      }
    } else {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
      if (error) {
        error.textContent = '';
        error.hidden = true;
      }
    }
  }

  // Checks every field and shows its error. Returns the first invalid field, or null.
  function validateContact(fields) {
    let first = null;
    CONTACT_KEYS.forEach((key) => {
      const message = contactFieldError(key, fields);
      setFieldError(fields[key], message);
      if (message && !first) first = fields[key];
    });
    return first;
  }

  function setupContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const fields = {
      name: form.elements.namedItem('name'),
      email: form.elements.namedItem('email'),
      message: form.elements.namedItem('message'),
    };
    if (!fields.name || !fields.email || !fields.message) return;

    const note = document.getElementById('contact-note');

    // A field that is showing an error updates its message while the visitor types
    CONTACT_KEYS.forEach((key) => {
      fields[key].addEventListener('input', () => {
        if (fields[key].getAttribute('aria-invalid') === 'true') {
          setFieldError(fields[key], contactFieldError(key, fields));
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const first = validateContact(fields);
      if (first) {
        first.focus();
        return;
      }

      const email = form.dataset.email;
      if (!email) return;

      const name = fields.name.value.trim();
      const sender = fields.email.value.trim();
      const body = fields.message.value.trim() + '\n\n-- ' + name + ' (' + sender + ')';
      window.location.href =
        'mailto:' + email +
        '?subject=' + encodeURIComponent('Portfolio message from ' + name) +
        '&body=' + encodeURIComponent(body);

      if (note) {
        note.textContent =
          'Your email app should open with the message ready. This page does not send it: press Send in your email app.';
        note.hidden = false;
      }
    });
  }

  function renderFooter(profile, socials) {
    setText('footer-name', profile.name);
    setText('footer-desc', profile.role);
    renderSocials(document.getElementById('footer-socials'), socials);
    setYear(profile.name);
  }

  // Writes the copyright line with the current year. Runs at startup, and again once the name is known.
  function setYear(name) {
    const copy = document.getElementById('footer-copy');
    if (!copy) return;
    const year = new Date().getFullYear();
    copy.textContent = '© ' + year + (name ? ' ' + name : '') + '. All rights reserved.';
    copy.hidden = false;
  }

  /* ------------------------------------------------------------------------
     Scroll reveal (Phase 9)
     Each element animates in once, the first time it comes on screen. The
     hidden state comes from the reveal-* classes in style.css, which apply only
     while JavaScript is running, so content is visible without JavaScript.
     ------------------------------------------------------------------------ */
  let revealObserver = null;

  function getRevealObserver() {
    if (revealObserver || !('IntersectionObserver' in window)) return revealObserver;
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    );
    return revealObserver;
  }

  // Each item starts 80ms after the one before it, capped at six steps (480ms).
  function revealItems(nodes, variant) {
    const observer = getRevealObserver();
    Array.from(nodes).forEach((node, index) => {
      if (!node || node.dataset.reveal) return;
      node.dataset.reveal = variant;
      node.classList.add('reveal-' + variant);
      node.style.setProperty('--reveal-delay', Math.min(index, 6) * 80 + 'ms');
      if (observer) {
        observer.observe(node);
      } else {
        node.classList.add('is-visible');
      }
    });
  }

  // Runs after the sections have rendered. Project cards reveal their photo and body,
  // so the card's own hover lift keeps working.
  function setupScrollReveal() {
    revealItems(document.querySelectorAll('#about-content .about__photo'), 'scale');
    revealItems(document.querySelectorAll('#about-content .about__body'), 'up');

    document.querySelectorAll('.skills__list').forEach((list) => {
      revealItems(list.querySelectorAll('.skill-card'), 'up');
    });

    const cards = Array.from(
      document.querySelectorAll('#projects-grid .project-card:not(.project-card--skeleton)')
    );
    revealItems(cards.map((card) => card.querySelector('.project-card__photo')), 'scale');
    revealItems(cards.map((card) => card.querySelector('.project-card__body')), 'up');

    revealItems(document.querySelectorAll('#contact-content .contact__intro'), 'up');
    revealItems(document.querySelectorAll('#contact-content .contact__form'), 'up');
    revealItems(document.querySelectorAll('#footer .footer__grid'), 'fade');
  }

  // Shows the button after the page scrolls. Keyboard users reach it with Tab, and hidden buttons are skipped.
  function setupBackToTop() {
    const button = document.getElementById('back-to-top');
    if (!button) return;

    let ticking = false;
    const update = () => {
      button.classList.toggle('is-visible', window.scrollY > 480);
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );

    button.addEventListener('click', () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      // Focus moves to the header so keyboard users keep their place
      const brand = document.getElementById('site-brand');
      if (brand) brand.focus({ preventScroll: true });
    });

    update();
  }

  /* ------------------------------------------------------------------------
     Skills (Phase 6)
     Cards grouped by category. Bars fill once, when their card first shows.
     ------------------------------------------------------------------------ */
  const SKILL_CATEGORIES = [
    'Frontend Development',
    'Programming',
    'Tools and Technologies',
    'Other Skills',
  ];

  // Unknown or missing categories go to Other Skills. Empty categories are dropped.
  function groupSkills(skills) {
    const groups = new Map(SKILL_CATEGORIES.map((category) => [category, []]));
    (Array.isArray(skills) ? skills : []).forEach((skill) => {
      if (!skill || typeof skill.name !== 'string' || !skill.name.trim()) return;
      const category = groups.has(skill.category) ? skill.category : 'Other Skills';
      groups.get(category).push(skill);
    });
    return groups;
  }

  // Returns a whole number from 0 to 100, or null when there is no usable level.
  function parseLevel(value) {
    if (typeof value !== 'number' && typeof value !== 'string') return null;
    if (typeof value === 'string' && !value.trim()) return null;
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return Math.min(100, Math.max(0, Math.round(n)));
  }

  function createSkillCard(skill, index) {
    const card = el('li', 'skill-card');
    card.style.setProperty('--i', String(index));

    const top = el('div', 'skill-card__top');
    top.appendChild(el('span', 'skill-card__name', skill.name));

    const level = parseLevel(skill.level);
    if (level !== null) {
      top.appendChild(el('span', 'skill-card__value', level + '%'));
    }
    card.appendChild(top);

    if (level !== null) {
      const bar = el('div', 'skill-card__bar');
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-label', skill.name + ' level');
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', '100');
      bar.setAttribute('aria-valuenow', String(level));

      const fill = el('span', 'skill-card__fill');
      fill.style.setProperty('--level', String(level / 100));
      bar.appendChild(fill);
      card.appendChild(bar);
    }

    return card;
  }

  // Marks each card with a bar as visible once it is on screen. CSS then fills the bar, once.
  function revealSkillBars(root) {
    const cards = Array.from(root.querySelectorAll('.skill-card')).filter(
      (card) => card.querySelector('.skill-card__bar')
    );
    if (!('IntersectionObserver' in window)) {
      cards.forEach((card) => card.classList.add('is-filled'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-filled');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    cards.forEach((card) => observer.observe(card));
  }

  async function renderSkills() {
    const container = document.getElementById('skills-groups');
    if (!container) return;

    let data;
    try {
      data = await loadData();
    } catch (error) {
      container.hidden = true;
      return;
    }

    const groups = [];
    groupSkills(data && data.skills).forEach((skills, category) => {
      if (!skills.length) return;
      const group = el('div', 'skills__group');
      group.appendChild(el('h3', 'skills__heading', category));
      const list = el('ul', 'skills__list');
      skills.forEach((skill, index) => list.appendChild(createSkillCard(skill, index)));
      group.appendChild(list);
      groups.push(group);
    });

    container.replaceChildren(...groups);
    container.hidden = groups.length === 0;
    revealSkillBars(container);
  }

  /* ------------------------------------------------------------------------
     Projects (Phase 7)
     Loading skeletons, error with retry, empty state, filters, and cards.
     ------------------------------------------------------------------------ */
  const PROJECT_CATEGORIES = ['Websites', 'Web Applications', 'UI/UX', 'Other'];
  const FILTER_DURATION = 300; // ms; matches the card fade in style.css
  let activeFilter = 'all';

  // Unknown or missing categories go to Other.
  function projectCategory(category) {
    return PROJECT_CATEGORIES.includes(category) ? category : 'Other';
  }

  function setProjectsStatus(message, showRetry) {
    const status = document.getElementById('projects-status');
    if (!status) return;
    status.replaceChildren();
    if (!message) {
      status.hidden = true;
      return;
    }
    status.appendChild(el('p', 'projects__message', message));
    if (showRetry) {
      const retry = el('button', 'btn btn--ghost', 'Try again');
      retry.type = 'button';
      retry.addEventListener('click', renderProjects);
      status.appendChild(retry);
    }
    status.hidden = false;
  }

  function renderProjectSkeleton(grid) {
    const cards = [0, 1, 2].map(() => {
      const card = el('li', 'project-card project-card--skeleton');
      card.setAttribute('aria-hidden', 'true');
      card.innerHTML =
        '<div class="skeleton skeleton--media"></div>' +
        '<div class="project-card__body">' +
        '<div class="skeleton skeleton--line"></div>' +
        '<div class="skeleton skeleton--line short"></div>' +
        '<div class="skeleton skeleton--line"></div>' +
        '</div>';
      return card;
    });
    grid.replaceChildren(...cards);
    grid.setAttribute('aria-busy', 'true');
  }

  // Link with visible text. The screen-reader suffix names the project.
  function createProjectLink(href, label, suffix, className) {
    const link = el('a', className);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.appendChild(document.createTextNode(label));
    link.appendChild(el('span', 'sr-only', ' for ' + suffix));
    return link;
  }

  function createProjectCard(project) {
    const title = project.title.trim();
    const category = projectCategory(project.category);

    const card = el('li', 'project-card');
    card.dataset.category = category;
    card.appendChild(createPhoto(project.image, title + ' screenshot', 'project-card__photo', false));

    const body = el('div', 'project-card__body');
    body.appendChild(el('p', 'project-card__category', category));
    body.appendChild(el('h3', 'project-card__title', title));

    if (typeof project.description === 'string' && project.description.trim()) {
      body.appendChild(el('p', 'project-card__desc', project.description.trim()));
    }

    const tags = Array.isArray(project.tags)
      ? project.tags.filter((tag) => typeof tag === 'string' && tag.trim())
      : [];
    if (tags.length) {
      const list = el('ul', 'project-card__tags');
      tags.forEach((tag) => list.appendChild(el('li', 'project-card__tag', tag.trim())));
      body.appendChild(list);
    }

    // Empty or unsafe URLs hide their button
    const links = el('div', 'project-card__links');
    const demo = safeUrl(project.demo, false);
    const github = safeUrl(project.github, false);
    if (demo) links.appendChild(createProjectLink(demo, 'Live Demo', title, 'btn btn--primary'));
    if (github) links.appendChild(createProjectLink(github, 'GitHub', title, 'btn btn--ghost'));
    if (links.children.length) body.appendChild(links);

    card.appendChild(body);
    return card;
  }

  // Shows or hides a card with a short fade. Hidden cards leave the layout.
  function setCardVisible(card, show) {
    clearTimeout(card._filterTimer);
    if (show) {
      card.hidden = false;
      // Two frames: the browser paints the hidden state before the fade-in starts
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => card.classList.remove('is-out'));
      });
    } else {
      card.classList.add('is-out');
      card._filterTimer = window.setTimeout(() => {
        card.hidden = true;
      }, FILTER_DURATION);
    }
  }

  function applyProjectFilter(filter) {
    activeFilter = filter;
    const grid = document.getElementById('projects-grid');
    const filters = document.getElementById('project-filters');
    if (grid) {
      Array.from(grid.querySelectorAll('.project-card')).forEach((card) => {
        setCardVisible(card, filter === 'all' || card.dataset.category === filter);
      });
    }
    if (filters) {
      filters.querySelectorAll('.filter-btn').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
      });
    }
  }

  function buildProjectFilters(categories) {
    const filters = document.getElementById('project-filters');
    if (!filters) return;
    const options = ['all'].concat(PROJECT_CATEGORIES.filter((c) => categories.has(c)));
    const buttons = options.map((option) => {
      const button = el('button', 'filter-btn', option === 'all' ? 'All' : option);
      button.type = 'button';
      button.dataset.filter = option;
      button.addEventListener('click', () => applyProjectFilter(option));
      return button;
    });
    filters.replaceChildren(...buttons);
    filters.hidden = false;
  }

  async function renderProjects() {
    const grid = document.getElementById('projects-grid');
    const filters = document.getElementById('project-filters');
    if (!grid) return;

    renderProjectSkeleton(grid);
    if (filters) filters.hidden = true;
    setProjectsStatus('');

    let data;
    try {
      data = await loadData();
    } catch (error) {
      console.warn('Projects could not be loaded:', error);
      grid.replaceChildren();
      grid.removeAttribute('aria-busy');
      setProjectsStatus('Projects could not be loaded right now.', true);
      return;
    }

    const projects = (data && Array.isArray(data.projects) ? data.projects : []).filter(
      (project) => project && typeof project.title === 'string' && project.title.trim()
    );

    grid.removeAttribute('aria-busy');

    if (!projects.length) {
      grid.replaceChildren();
      setProjectsStatus('No projects to show yet.', false);
      return;
    }

    const cards = projects.map(createProjectCard);
    grid.replaceChildren(...cards);

    const categories = new Set(projects.map((project) => projectCategory(project.category)));
    buildProjectFilters(categories);
    activeFilter = categories.has(activeFilter) || activeFilter === 'all' ? activeFilter : 'all';
    applyProjectFilter(activeFilter);
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  function init() {
    setupNavigation();
    Promise.allSettled([renderProfile(), renderSkills(), renderProjects()]).then(setupScrollReveal);
    setupContactForm();
    setupBackToTop();
    setYear('');
    // Later phase: setupOptionalEffects() (Phase 10).
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
