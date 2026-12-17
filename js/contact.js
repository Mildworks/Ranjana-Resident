/* ==========================================================================
   RANJANA RESIDENT — contact enquiry (mailto draft only)
   ========================================================================== */
(function (root) {
  'use strict';

  var RR = (root.RR = root.RR || {});
  var ADDRESS = 'reservations@ranjana-resident.example';
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function init() {
    var form = RR.qs('[data-contact-form]');
    if (!form) return;

    var fields = {
      name: RR.qs('#contact-name'),
      email: RR.qs('#contact-email'),
      topic: RR.qs('#contact-topic'),
      message: RR.qs('#contact-message'),
      consent: RR.qs('#contact-consent')
    };
    var panel = RR.qs('[data-contact-draft]');
    var lastDraft = null;

    function wrap(input) { return input.closest('.field'); }

    function setError(input, message) {
      var w = wrap(input);
      if (!w) return;
      w.classList.add('has-error');
      input.setAttribute('aria-invalid', 'true');
      var out = w.querySelector('.field__error');
      if (out) out.textContent = message;
    }

    function clearError(input) {
      var w = wrap(input);
      if (!w) return;
      w.classList.remove('has-error');
      input.removeAttribute('aria-invalid');
      var out = w.querySelector('.field__error');
      if (out) out.textContent = '';
    }

    var rules = [
      { input: fields.name, test: function () { return fields.name.value.trim().length >= 2; }, message: 'Please enter your name.' },
      { input: fields.email, test: function () { return EMAIL_RE.test(fields.email.value.trim()); }, message: 'Enter a valid email address, e.g. name@example.com.' },
      { input: fields.topic, test: function () { return fields.topic.value !== ''; }, message: 'Choose a topic.' },
      { input: fields.message, test: function () { return fields.message.value.trim().length >= 10; }, message: 'Please write a short message (at least 10 characters).' },
      { input: fields.consent, test: function () { return fields.consent.checked; }, message: 'Please confirm that you understand this opens an email draft.' }
    ];

    function validate() {
      var firstInvalid = null;
      rules.forEach(function (rule) {
        if (rule.test()) clearError(rule.input);
        else {
          setError(rule.input, rule.message);
          if (!firstInvalid) firstInvalid = rule.input;
        }
      });
      return firstInvalid;
    }

    rules.forEach(function (rule) {
      var evt = rule.input.tagName === 'SELECT' || rule.input.type === 'checkbox' ? 'change' : 'input';
      rule.input.addEventListener(evt, function () {
        var w = wrap(rule.input);
        if (w && w.classList.contains('has-error') && rule.test()) clearError(rule.input);
      });
      rule.input.addEventListener('blur', function () {
        if (!rule.test() && rule.input.value !== '') setError(rule.input, rule.message);
      });
    });

    function buildDraft() {
      var name = fields.name.value.trim().replace(/\s+/g, ' ');
      var email = fields.email.value.trim();
      var topic = fields.topic.value;
      var message = fields.message.value.trim();
      var subject = 'Enquiry — ' + topic + ' — ' + name;
      var body = [
        'Hello Ranjana Resident,',
        '',
        'Topic: ' + topic,
        'Name: ' + name,
        'Email: ' + email,
        '',
        'Message:',
        message,
        '',
        'Kind regards,',
        name
      ].join('\r\n');
      return {
        to: ADDRESS,
        subject: subject,
        body: body,
        href: 'mailto:' + ADDRESS + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
      };
    }

    function openMailto(href) {
      var link = document.createElement('a');
      link.href = href;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var firstInvalid = validate();
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }
      lastDraft = buildDraft();
      openMailto(lastDraft.href);
      if (!panel) return;
      var preview = RR.qs('[data-contact-preview]', panel);
      var openLink = RR.qs('[data-contact-open]', panel);
      if (preview) preview.textContent = 'To: ' + lastDraft.to + '\r\nSubject: ' + lastDraft.subject + '\r\n\r\n' + lastDraft.body;
      if (openLink) openLink.setAttribute('href', lastDraft.href);
      panel.hidden = false;
      var heading = RR.qs('[data-contact-heading]', panel);
      panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (heading) heading.focus({ preventScroll: true });
    });

    var copyBtn = panel ? RR.qs('[data-contact-copy]', panel) : null;
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!lastDraft) return;
        var text = 'To: ' + lastDraft.to + '\r\nSubject: ' + lastDraft.subject + '\r\n\r\n' + lastDraft.body;
        var done = function () {
          copyBtn.textContent = 'Draft copied';
          root.setTimeout(function () { copyBtn.textContent = 'Copy draft text'; }, 2600);
        };
        var fallback = function () {
          var area = document.createElement('textarea');
          area.value = text;
          area.setAttribute('readonly', '');
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          try { document.execCommand('copy'); done(); } catch (err) { /* preview stays selectable */ }
          document.body.removeChild(area);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, fallback);
        } else {
          fallback();
        }
      });
    }
  }

  RR.contact = { init: init };
})(window);
