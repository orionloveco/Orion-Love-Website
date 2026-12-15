/* ============================================================
   Orion Love | Keller Williams Colorado West Realty — Shared Script
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  document.documentElement.classList.add('js');

  const BUSINESS_IDENTITY = {
    name: 'Orion Love',
    title: 'Real Estate Broker',
    brokerage: 'Keller Williams Colorado West Realty',
    attribution: 'Orion Love | Keller Williams Colorado West Realty',
    email: 'orion.love.co@gmail.com',
    phoneDisplay: '(970) 644-6781',
    phoneLink: '9706446781',
    addressLine1: '2474 Patterson Rd #100',
    cityStateZip: 'Grand Junction, CO 81505',
    serviceAreaPrimary: 'Mesa County, Colorado',
  };

  /* ============================================================
     Page identity fallback
     Adds body class from filename if missing
     example: about.html -> page-about
     ============================================================ */
  const path = window.location.pathname === '/' ? '/' : window.location.pathname;


  const normalizePath = (value) => {
    if (!value || value === '/') return '/';
    return value
      .replace(/^https?:\/\/[^/]+/i, '')
      .replace(/\/$/, '')
      .replace(/\.html$/i, '');
  };

  const pageSlug = path
    .replace(/^\//, '')
    .replace(/\.html?$/i, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();

  if (pageSlug && document.body) {
    document.body.classList.add(`page-${pageSlug}`);
  }


  const AREA_NAV_GROUPS = [
    {
      label: 'Grand Junction',
      items: [
        { href: '/sell-redlands', label: 'Redlands' },
        { href: '/sell-orchard-mesa', label: 'Orchard Mesa' },
        { href: '/sell-downtown-grand-junction', label: 'Central GJ' },
        { href: '/sell-north-grand-junction', label: 'North GJ' },
        { href: '/sell-northeast-grand-junction', label: 'Northeast GJ' },
        { href: '/sell-northwest-grand-junction', label: 'Northwest GJ' },
      ],
    },
    {
      label: 'Surrounding Areas',
      items: [
        { href: '/sell-fruita', label: 'Fruita' },
        { href: '/sell-palisade', label: 'Palisade' },
        { href: '/sell-clifton', label: 'Clifton' },
        { href: '/sell-loma-mack', label: 'Loma / Mack' },
      ],
    },
  ];

  syncSharedNavState(path);

  function syncSharedNavState(currentPath) {
    const normalizedCurrent = normalizePath(currentPath);
    const areaLinks = AREA_NAV_GROUPS.flatMap((group) => group.items.map((item) => item.href));
    const topLevelNavActive = [...document.querySelectorAll('#navMenu > li > a')]
      .some((link) => normalizePath(link.getAttribute('href')) === normalizedCurrent);

    document.querySelectorAll('#navMenu a, #mobileNavOverlay a').forEach((link) => {
      const isActive = normalizePath(link.getAttribute('href')) === normalizedCurrent;
      const isAreaSubnavLink = !!link.closest('.nav-dropdown-menu') || (!!link.closest('.mobile-nav-areas') && !link.classList.contains('mobile-nav-title'));
      const shouldShowActive = isActive && !link.classList.contains('btn-nav') && !(topLevelNavActive && isAreaSubnavLink);
      link.classList.toggle('active', shouldShowActive);
      if (shouldShowActive) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    const areaDropdown = document.querySelector('.nav-dropdown');
    if (areaDropdown) {
      const groupActive = !topLevelNavActive && areaLinks.some((href) => normalizePath(href) === normalizedCurrent);
      areaDropdown.classList.toggle('active', groupActive);
    }
  }

  /* ============================================================
     Scroll reveal
     ============================================================ */
  const revealEls = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (revealEls.length) {
    if (prefersReducedMotion) {
      revealEls.forEach((el) => el.classList.add('visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
      );

      revealEls.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ============================================================
     Header scroll state
     ============================================================ */
  const header = document.getElementById('mainHeader');
  if (header) {
    const pageHeroSelector = [
      '.eh-cover',
      '.seller-hero',
      '.profile-hero',
      '.contact-composition',
      '.home-value-hero',
      '.li-cover',
      '.area-hero',
      '.buyer-hero',
      '.support-cover',
      '.faq-hero',
    ].join(',');
    const hasHero = !!document.querySelector(pageHeroSelector);

    const updateHeader = () => {
      const isScrolled = window.scrollY > 40;
      header.classList.toggle('scrolled', isScrolled);
      header.classList.toggle('solid', !hasHero || isScrolled);
    };

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* ============================================================
     Mobile nav overlay
     ============================================================ */
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const overlay = document.getElementById('mobileNavOverlay');

  // If any piece of the menu is missing, skip the menu only; the forms below must still start.
  if (mobileToggle && navMenu && overlay) {
    // While the menu is open, everything else on the page is set aside (inert), so
    // keyboard and screen reader users stay in the menu, the same as a sighted tap user.
    const pageOutsideMenu = () =>
      Array.from(document.body.children).filter((el) => el !== overlay && el.tagName !== 'SCRIPT');
    const focusableInMenu = () =>
      Array.from(overlay.querySelectorAll('a[href], button:not([disabled])'));

    const isMenuOpen = () => overlay.classList.contains('open');

    const openMenu = () => {
      overlay.classList.add('open');
      mobileToggle.classList.add('active');
      mobileToggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('mobile-nav-open');
      pageOutsideMenu().forEach((el) => el.setAttribute('inert', ''));
      const closeBtn = overlay.querySelector('.mobile-nav-close');
      if (closeBtn) closeBtn.focus();
    };

    // returnFocus: put the keyboard back on the menu button (not wanted when a link
    // is followed, since the browser is leaving the page or jumping to a section).
    const closeMenu = ({ returnFocus = true } = {}) => {
      if (!isMenuOpen()) return;
      overlay.classList.remove('open');
      mobileToggle.classList.remove('active');
      mobileToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('mobile-nav-open');
      pageOutsideMenu().forEach((el) => el.removeAttribute('inert'));
      if (returnFocus) mobileToggle.focus();
    };

    // Tab and Shift+Tab loop inside the open menu instead of leaving it.
    overlay.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const items = focusableInMenu();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (overlay.classList.contains('open')) closeMenu();
      else openMenu();
    });

    overlay.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeMenu({ returnFocus: false }));
    });

    const mobileClose = overlay.querySelector('.mobile-nav-close');
    if (mobileClose) {
      mobileClose.addEventListener('click', () => closeMenu());
    }

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeMenu();
    });

    const areaToggle = document.querySelector('.nav-dropdown-toggle');
    const areaDropdown = document.querySelector('.nav-dropdown');
    if (areaToggle && areaDropdown) {
      const syncAreaAria = (isOpen) => {
        areaDropdown.classList.toggle('open', isOpen);
        areaToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      };

      areaDropdown.addEventListener('mouseenter', () => syncAreaAria(true));
      areaDropdown.addEventListener('mouseleave', () => syncAreaAria(false));

      areaDropdown.addEventListener('focusin', () => syncAreaAria(true));
      areaDropdown.addEventListener('focusout', () => {
        requestAnimationFrame(() => {
          if (!areaDropdown.contains(document.activeElement)) {
            syncAreaAria(false);
          }
        });
      });

      document.addEventListener('click', (e) => {
        if (!areaDropdown.contains(e.target)) {
          syncAreaAria(false);
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960) closeMenu({ returnFocus: false });
    });
  }

  /* ============================================================
     Shared helpers
     ============================================================ */
  const PROXY_URL =
    'https://fub-contact-proxy.orion-love-co.workers.dev';

  function showFormMsg(el, text, type) {
    if (!el) return;
    el.textContent = text;
    el.classList.remove('success', 'error');
    if (type) el.classList.add(type);
    el.style.display = 'block';
  }

  // Tells Google Analytics a form was sent successfully. Sends only the form's name and the page;
  // never the visitor's name, email, phone or message. Must never interfere with the form itself.
  function trackLead(formName) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', { form_name: formName, page_path: window.location.pathname });
      }
    } catch (_err) {
      /* analytics must not break lead capture */
    }
  }

  // Counts taps on Orion's phone and email links (click_phone / click_email in Google Analytics).
  // Sends only which part of the page the link was in and the page path; never anything about
  // the visitor. One listener covers every page, including links added later.
  document.addEventListener('click', (e) => {
    try {
      const link = e.target.closest && e.target.closest('a[href^="tel:"], a[href^="mailto:"], a[href^="sms:"]');
      if (!link || typeof window.gtag !== 'function') return;
      const href = link.getAttribute('href');
      const eventName = href.startsWith('mailto:') ? 'click_email' : href.startsWith('sms:') ? 'click_text' : 'click_phone';
      const linkLocation =
        link.closest('#mobileNavOverlay') ? 'phone_menu'
          : link.closest('.main-header') ? 'header'
          : link.closest('.main-footer, footer') ? 'footer'
          : link.closest('form') ? 'form'
          : 'page';
      window.gtag('event', eventName, { link_location: linkLocation, page_path: window.location.pathname });
    } catch (_err) {
      /* analytics must never stop the call or email from opening */
    }
  });

  // Give up after 20 seconds so a stuck request shows the "please call" message instead of hanging.
  const SUBMIT_TIMEOUT_MS = 20000;

  async function submitToProxy(formData) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS) : null;

    let res;
    try {
      res = await fetch(PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
        signal: controller ? controller.signal : undefined,
      });
    } finally {
      if (timer) clearTimeout(timer);
    }

    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Server error');
    }

    return data;
  }

  /* ------------------------------------------------------------
     Lead source: remembers, for this browser tab, where the visitor came from
     (the referring site, any campaign link) and the first page they saw, then
     adds a short note to the end of the lead's message. Only site addresses and
     campaign tags; nothing about the person.
     ------------------------------------------------------------ */
  const LEAD_SOURCE_KEY = 'olLeadSource';
  const clip = (value) => String(value || '').slice(0, 100);

  try {
    const params = new URLSearchParams(window.location.search);
    const campaign = ['utm_source', 'utm_medium', 'utm_campaign']
      .map((key) => clip(params.get(key)))
      .filter(Boolean)
      .join(' / ');
    const stored = window.sessionStorage.getItem(LEAD_SOURCE_KEY);

    // Keep the first page of the visit, unless a new campaign link brings them back.
    if (!stored || campaign) {
      let referrer = '';
      if (document.referrer) {
        try {
          const ref = new URL(document.referrer);
          if (ref.hostname !== window.location.hostname) referrer = clip(ref.hostname || document.referrer);
        } catch (_err) {
          referrer = clip(document.referrer);
        }
      }
      window.sessionStorage.setItem(LEAD_SOURCE_KEY, JSON.stringify({
        referrer,
        campaign,
        landing: clip(normalizePath(window.location.pathname)),
      }));
    }
  } catch (_err) {
    /* storage can be blocked; lead source is a nice-to-have */
  }

  function leadSourceNote() {
    try {
      const source = JSON.parse(window.sessionStorage.getItem(LEAD_SOURCE_KEY) || 'null');
      if (!source) return '';
      const lines = ['Website details:'];
      if (source.referrer) lines.push(`Came from: ${source.referrer}`);
      if (source.campaign) lines.push(`Campaign link: ${source.campaign}`);
      if (!source.referrer && !source.campaign) lines.push('Came from: direct visit (typed, bookmarked or an app link)');
      lines.push(`First page viewed: ${source.landing || '/'}`);
      lines.push(`Form sent from: ${normalizePath(window.location.pathname)}`);
      return lines.join('\n');
    } catch (_err) {
      return '';
    }
  }

  const withLeadSource = (message) => [message, leadSourceNote()].filter(Boolean).join('\n\n');

  // Spam trap: every lead form has a hidden field people never see. Bots that fill every
  // field fill it too; those submissions get the normal thank-you but are never sent.
  function isSpamTrapFilled(form) {
    const trap = form.querySelector('[data-spam-trap]');
    return !!(trap && trap.value.trim());
  }

  /* ============================================================
     Shared neighborhood stats loader
     ============================================================ */
  /* ============================================================
     Page initializers
     ============================================================ */
  const getTrimmedValue = (id) => document.getElementById(id)?.value.trim() || '';

  const submitForm = ({
    formId,
    submitBtnId,
    messageId,
    payloadBuilder,
    successMessage,
    submitButtonDefaultText,
    errorMessage = `Something went wrong. Please call ${BUSINESS_IDENTITY.phoneDisplay}.`,
    validate,
  }) => {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Prefer neutral data hooks; keep legacy class/id fallbacks during the form primitive migration.
      const btn =
        form.querySelector('[data-submit-button]') ||
        document.getElementById(submitBtnId) ||
        form.querySelector('.form-submit, button[type="submit"]');
      const msg =
        form.querySelector('[data-form-message]') ||
        (messageId ? document.querySelector(`[data-form-message][id="${messageId}"]`) : null) ||
        document.getElementById(messageId) ||
        form.querySelector('.form-message');

      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Sending…';
      }

      try {
        const validationError = validate ? validate(form) : '';
        if (validationError) {
          showFormMsg(msg, validationError, 'error');
          return;
        }

        if (isSpamTrapFilled(form)) {
          showFormMsg(msg, successMessage, 'success');
          form.reset();
          return;
        }

        await submitToProxy(payloadBuilder());
        trackLead(formId);
        showFormMsg(msg, successMessage, 'success');
        form.reset();
      } catch (err) {
        console.error(err);
        showFormMsg(msg, errorMessage, 'error');
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = submitButtonDefaultText;
        }
      }
    });
  };

  const getLeadFieldValue = (form, fieldKey) => {
    const field = form.querySelector(`[data-lead-field="${fieldKey}"]`);
    return field ? field.value.trim() : '';
  };

  const getStructuredProperty = (form) => {
    const property = {};

    form.querySelectorAll('[data-property-field]').forEach((field) => {
      const key = field.getAttribute('data-property-field');
      const value = field.value.trim();
      if (!key || !value) return;
      property[key] = key === 'state' ? value.toUpperCase() : value;
    });

    return Object.keys(property).length ? property : null;
  };

  const formatStructuredPropertyAddress = (property) => {
    if (!property) return '';

    const street = property.street || '';
    const city = property.city || '';
    const stateZip = [property.state, property.code].filter(Boolean).join(' ');

    return [street, city, stateZip].filter(Boolean).join(', ');
  };

  const buildSellerLeadMessage = (form) => {
    const lines = [];
    const propertyAddress = formatStructuredPropertyAddress(getStructuredProperty(form));

    if (propertyAddress) {
      lines.push(`Property Address: ${propertyAddress}`);
    }

    form.querySelectorAll('[data-message-line]').forEach((field) => {
      const label = field.getAttribute('data-message-line');
      const value = field.value.trim();
      if (!value) return;
      lines.push(`${label}: ${value}`);
    });
    return lines.join('\n');
  };

  const initSellerLeadForm = (form) => {
    if (!form || form.dataset.initialized === 'true') return;

    // Prefer neutral data hooks; keep legacy class fallbacks until the broad CSS cleanup pass.
    const submitBtn = form.querySelector('[data-submit-button], .form-submit, button[type="submit"]');
    const msgEl = form.querySelector('[data-form-message], .form-message');
    const successMessage =
      form.dataset.successMessage || "Thank you! I'll be in touch within one business day.";
    const inquiry = form.dataset.inquiry || 'Home Value Request';
    const submitDefaultText = submitBtn ? submitBtn.textContent.trim() : 'Submit';
    const errorMessage =
      form.dataset.errorMessage || `Something went wrong. Please call ${BUSINESS_IDENTITY.phoneDisplay}.`;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!form.checkValidity()) {
        showFormMsg(msgEl, 'Please fill in all required fields.', 'error');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }

      try {
        if (isSpamTrapFilled(form)) {
          showFormMsg(msgEl, successMessage, 'success');
          form.reset();
          return;
        }

        const payload = {
          firstName: getLeadFieldValue(form, 'firstName'),
          lastName: getLeadFieldValue(form, 'lastName'),
          email: getLeadFieldValue(form, 'email'),
          phone: getLeadFieldValue(form, 'phone'),
          inquiry,
          message: withLeadSource(buildSellerLeadMessage(form)),
        };
        const eventType = form.dataset.fubEventType;
        const property = getStructuredProperty(form);

        if (eventType) payload.type = eventType;
        if (property) payload.property = property;

        await submitToProxy(payload);
        trackLead(form.id || inquiry);

        showFormMsg(msgEl, successMessage, 'success');
        form.reset();
      } catch (err) {
        console.error(err);
        showFormMsg(msgEl, errorMessage, 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitDefaultText;
        }
      }
    });

    form.dataset.initialized = 'true';
  };

  const initSellerLeadForms = () => {
    document.querySelectorAll('form[data-lead-form="seller"]:not([data-form-handler="contact"])').forEach((form) => {
      initSellerLeadForm(form);
    });
  };

  const initContactForm = () => {
    submitForm({
      formId: 'contactForm',
      submitBtnId: 'submitBtn',
      messageId: 'formMessage',
      validate: (form) => {
        if (!form.checkValidity()) {
          return 'Please fill in all required fields with valid information.';
        }
        return '';
      },
      payloadBuilder: () => ({
        firstName: getTrimmedValue('contactFirstName'),
        lastName: getTrimmedValue('contactLastName'),
        email: getTrimmedValue('contactEmail'),
        phone: getTrimmedValue('contactPhone'),
        inquiry: document.getElementById('contactInquiry')?.value || 'General Inquiry',
        message: withLeadSource(getTrimmedValue('contactMessage')),
      }),
      successMessage: "Thank you for reaching out. I'll be in touch within one business day.",
      submitButtonDefaultText: 'Send Message',
      errorMessage: 'Something went wrong. Please call or email me directly.',
    });
  };

  const runtimeFeatureInitializers = [
    {
      key: 'contact-form',
      when: () => !!document.getElementById('contactForm'),
      init: initContactForm,
    },
    {
      key: 'seller-lead-forms',
      when: () => document.querySelector('form[data-lead-form="seller"]'),
      init: initSellerLeadForms,
    },
  ];

  // Each form starts on its own, so a problem with one can't stop another.
  runtimeFeatureInitializers.forEach((feature) => {
    try {
      if (feature.when()) {
        feature.init();
      }
    } catch (err) {
      console.error(`Could not start ${feature.key}`, err);
    }
  });

});
