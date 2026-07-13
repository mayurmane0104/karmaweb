/* ============================================
   KarmaCore — Main JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // --- ELEMENTS ---
  const header = document.querySelector('.site-header');
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');

  // --- MOBILE MENU ---
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const expanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', !expanded);
      mobileDrawer.classList.toggle('open');
    });

    // Close on link click
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.classList.remove('open');
      });
    });
  }

  // --- HEADER SCROLL EFFECT ---
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    if (currentScroll > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    lastScroll = currentScroll;
  }, { passive: true });

  // --- MODAL SYSTEM ---
  const modals = document.querySelectorAll('.modal');
  const demoModal = document.querySelector('#demo-modal');
  const waitlistModal = document.querySelector('#waitlist-modal');
  const successModal = document.querySelector('#success-modal');

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    // Focus first input
    const firstInput = modal.querySelector('input, select, textarea');
    if (firstInput) setTimeout(() => firstInput.focus(), 100);
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function closeAllModals() {
    modals.forEach(m => {
      m.classList.remove('open');
    });
    document.body.style.overflow = '';
  }

  // Open demo modal from hero and CTA buttons
  document.querySelectorAll('a[href="#demo"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(demoModal);
    });
  });

  // Open waitlist modal
  document.querySelectorAll('a[href="#waitlist"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(waitlistModal);
    });
  });

  // Close buttons
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal');
      closeModal(modal);
    });
  });

  // Close on backdrop click
  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', () => {
      const modal = backdrop.closest('.modal');
      closeModal(modal);
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
    }
  });

  // --- FORM VALIDATION ---
  function validateField(field) {
    const group = field.closest('.form-group');
    const error = group ? group.querySelector('.form-error') : null;

    if (field.hasAttribute('required') && !field.value.trim()) {
      if (error) {
        error.textContent = 'This field is required.';
        group.classList.add('error');
      }
      return false;
    }

    if (field.type === 'email' && field.value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(field.value.trim())) {
        if (error) {
          error.textContent = 'Please enter a valid email address.';
          group.classList.add('error');
        }
        return false;
      }
    }

    if (group) {
      group.classList.remove('error');
      if (error) error.textContent = '';
    }
    return true;
  }

  function validateForm(form) {
    const fields = form.querySelectorAll('input, select, textarea');
    let allValid = true;
    fields.forEach(field => {
      if (!validateField(field)) {
        allValid = false;
      }
    });
    return allValid;
  }

  // Real-time validation on blur
  document.querySelectorAll('.form input, .form select, .form textarea').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      // Clear error on input if field was invalid
      const group = field.closest('.form-group');
      if (group && group.classList.contains('error')) {
        if (field.hasAttribute('required') && field.value.trim()) {
          group.classList.remove('error');
          const error = group.querySelector('.form-error');
          if (error) error.textContent = '';
        }
        if (field.type === 'email') {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (emailRegex.test(field.value.trim())) {
            group.classList.remove('error');
            const error = group.querySelector('.form-error');
            if (error) error.textContent = '';
          }
        }
      }
    });
  });

  // --- FORM SUBMISSION ---
  function handleFormSubmit(form, modal) {
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm(form)) return;

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      // Collect data and simulate sending
      const data = new FormData(form);
      const payload = {};
      data.forEach((value, key) => { payload[key] = value; });

      // Log to console for now (replace with actual API call)
      console.log('Form submitted:', payload);

      // Simulate network request
      setTimeout(() => {
        closeModal(modal);
        form.reset();
        // Clear errors
        form.querySelectorAll('.form-group').forEach(g => g.classList.remove('error'));
        form.querySelectorAll('.form-error').forEach(e => e.textContent = '');
        // Show success
        openModal(successModal);

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = modal?.id === 'demo-modal'
            ? 'Submit Demo Request'
            : 'Join the Waitlist';
        }
      }, 1200);
    });
  }

  handleFormSubmit(document.querySelector('#demo-form'), demoModal);
  handleFormSubmit(document.querySelector('#waitlist-form'), waitlistModal);

  // Close success modal and re-enable scroll
  successModal?.querySelector('.modal-close')?.addEventListener('click', () => {
    closeModal(successModal);
  });
  successModal?.querySelector('.modal-backdrop')?.addEventListener('click', () => {
    closeModal(successModal);
  });

  // --- SCROLL ANIMATIONS (Intersection Observer) ---
  const animatedElements = document.querySelectorAll(
    '.section-title, .section-subtitle, .problem-card, .value-feature, .step, .benefit-card, .trust-item, .about-content, .about-quote'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in', 'visible');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  animatedElements.forEach(el => {
    el.classList.add('animate-in');
    observer.observe(el);
  });

  // --- SMOOTH SCROLL FOR ANCHOR LINKS ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const headerHeight = header ? header.offsetHeight : 0;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // --- LOGO INTERACTION (RIpple effect on logo) ---
  const logo = document.querySelector('.logo');
  if (logo) {
    logo.addEventListener('mouseenter', () => {
      const icon = logo.querySelector('.logo-icon');
      if (icon) {
        icon.style.transform = 'rotate(90deg)';
        icon.style.transition = 'transform 0.3s ease';
      }
    });
    logo.addEventListener('mouseleave', () => {
      const icon = logo.querySelector('.logo-icon');
      if (icon) {
        icon.style.transform = 'rotate(0deg)';
        icon.style.transition = 'transform 0.3s ease';
      }
    });
  }

  console.log('KarmaCore — site initialized.');
});