(function () {
  'use strict';

  const form = document.getElementById('contact-form');
  if (!form) return;

  const feedbackEl = document.getElementById('form-feedback');
  const submitBtn = form.querySelector('button[type="submit"]');

  const fields = {
    name: {
      el: form.querySelector('#name'),
      errorEl: form.querySelector('#name-error'),
      validate: function (value) {
        if (!value.trim()) return 'Name is required.';
        if (value.trim().length < 2) return 'Name must be at least 2 characters.';
        return '';
      }
    },
    email: {
      el: form.querySelector('#email'),
      errorEl: form.querySelector('#email-error'),
      validate: function (value) {
        if (!value.trim()) return 'Email is required.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Please enter a valid email address.';
        return '';
      }
    },
    message: {
      el: form.querySelector('#message'),
      errorEl: form.querySelector('#message-error'),
      validate: function (value) {
        if (!value.trim()) return 'Message is required.';
        if (value.trim().length < 10) return 'Message must be at least 10 characters.';
        return '';
      }
    }
  };

  function showFeedback(message, type) {
    if (!feedbackEl) return;
    feedbackEl.textContent = message;
    feedbackEl.className = 'form-feedback ' + type;
    feedbackEl.hidden = !message;
  }

  function validateField(field) {
    const error = field.validate(field.el.value);
    field.errorEl.textContent = error;
    field.el.setAttribute('aria-invalid', error ? 'true' : 'false');
    return !error;
  }

  Object.values(fields).forEach(function (field) {
    field.el.addEventListener('blur', function () {
      validateField(field);
    });

    field.el.addEventListener('input', function () {
      if (field.el.getAttribute('aria-invalid') === 'true') {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    showFeedback('', '');

    const isValid = Object.values(fields).every(validateField);
    if (!isValid) return;

    const endpoint = typeof SITE_CONFIG !== 'undefined' ? SITE_CONFIG.FORM_ENDPOINT : '';

    if (!endpoint) {
      showFeedback('Form endpoint not configured. Please set FORM_ENDPOINT in config.js.', 'error');
      return;
    }

    submitBtn.disabled = true;
    const formData = new FormData(form);

    fetch(endpoint, {
      method: 'POST',
      body: formData,
      headers: { Accept: 'application/json' }
    })
      .then(function (response) {
        if (response.ok) {
          showFeedback('Thank you! Your message has been sent successfully.', 'success');
          form.reset();
          Object.values(fields).forEach(function (field) {
            field.el.setAttribute('aria-invalid', 'false');
            field.errorEl.textContent = '';
          });
        } else {
          return response.json().then(function (data) {
            throw new Error(data.error || 'Something went wrong. Please try again.');
          });
        }
      })
      .catch(function (err) {
        showFeedback(err.message || 'Failed to send message. Please try again.', 'error');
      })
      .finally(function () {
        submitBtn.disabled = false;
      });
  });
})();
