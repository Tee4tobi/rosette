/* Rosette: contact form validation. Nothing is sent anywhere; the form shows a confirmation. */
(function () {
  var form = document.getElementById('contact-form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, bad = null;
    function check(name, ok, msg) {
      var el = f[name], out = form.querySelector('[data-err="' + name + '"]');
      el.setAttribute('aria-invalid', !ok); out.textContent = ok ? '' : msg;
      if (!ok && !bad) bad = el;
    }
    check('name', f.name.value.trim().length > 1, 'Tell us your name so we know who to reply to.');
    check('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim()), 'Enter an email address like name@example.com.');
    check('message', f.message.value.trim().length > 9, 'Write at least a short sentence so we can help.');
    if (bad) { bad.focus(); return; }
    document.getElementById('form-panel').innerHTML =
      '<div class="notice ok" role="status"><h2 style="font-size:1.6rem;margin-bottom:.4rem">Thank you, ' + f.name.value.trim().split(' ')[0].replace(/[<>&]/g, '') + '.</h2>' +
      '<p>We have your message and will reply within one working day.</p></div>' +
      '<p style="margin-top:1.2rem"><a class="btn" href="shop.html">Keep browsing</a></p>';
  });
})();
