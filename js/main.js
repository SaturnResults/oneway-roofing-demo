(function () {
  // Quote requests go here. To collect submissions without the visitor's email app,
  // swap the mailto step below for a POST to Formspree / Netlify Forms / your own endpoint.
  var EMAIL = 'info@onewayroofingltd.co.uk';

  // Header shadow once the page scrolls
  var header = document.querySelector('.header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });

  // Buttons like "Book gutter cleaning" preselect the service in the form
  var form = document.getElementById('quote-form');
  document.querySelectorAll('[data-service]').forEach(function (link) {
    link.addEventListener('click', function () { form.elements.service.value = link.dataset.service; });
  });

  // Quote form: check the essentials, then open an email to the business with the details filled in
  var note = form.querySelector('.form-note');
  var required = ['name', 'phone'];

  required.forEach(function (name) {
    form.elements[name].addEventListener('input', function () {
      this.closest('.field').classList.remove('is-invalid');
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var firstInvalid = null;
    required.forEach(function (name) {
      var input = form.elements[name];
      var invalid = !input.value.trim();
      input.closest('.field').classList.toggle('is-invalid', invalid);
      input.setAttribute('aria-invalid', String(invalid));
      if (invalid && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) {
      note.textContent = 'Please add your name and phone number so we can get back to you.';
      note.className = 'form-note is-error';
      firstInvalid.focus();
      return;
    }

    var f = Object.fromEntries(new FormData(form));
    var subject = 'Quote request: ' + f.service + (f.town ? ' (' + f.town + ')' : '');
    var lines = ['Name: ' + f.name, 'Phone: ' + f.phone];
    if (f.email) lines.push('Email: ' + f.email);
    if (f.town) lines.push('Town/postcode: ' + f.town);
    lines.push('Service: ' + f.service);
    if (f.message) lines.push('', f.message);

    window.location.href = 'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(lines.join('\n'));

    note.textContent = 'Your email app should now open with your details filled in. Just press send.';
    note.className = 'form-note is-success';
  });

  // Fade sections in as they scroll into view
  var items = document.querySelectorAll('[data-reveal]');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  }

  document.getElementById('year').textContent = new Date().getFullYear();
})();
