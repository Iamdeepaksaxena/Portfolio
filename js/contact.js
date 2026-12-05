/* Contact form. Works on static hosting with no backend: the message is posted to the FormSubmit relay, which emails it to the
   owner with the visitor's address as Reply-To (hit Reply in Gmail and the answer goes to the visitor).
   window.CONTACT_FORM_URL overrides the endpoint (e.g. your own backend /api/contact, Formspree, Web3Forms).
   If sending fails, a pre-filled email is offered as a fallback so a message is never lost. */
(function () {
  'use strict';
  var form = document.getElementById('contact-form'), status = document.getElementById('ct-status');
  if (!form) return;
  var OWNER = 'deepakkumar.blyy@gmail.com';
  var url = window.CONTACT_FORM_URL || ('https://formsubmit.co/ajax/' + OWNER);
  var btn = form.querySelector('.ct-submit'), label = btn.querySelector('span');

  function say(msg, kind, html) { status.className = 'ct-status ' + (kind || ''); if (html) { status.textContent = ''; status.appendChild(html); } else status.textContent = msg; }
  function mailtoLink(d) {
    var body = 'Hi Deepak,\n\n' + d.message + '\n\n' + d.name + (d.topic ? '\nTopic: ' + d.topic : '') + '\n' + d.email;
    return 'mailto:' + OWNER + '?subject=' + encodeURIComponent('Portfolio message' + (d.topic ? ': ' + d.topic : '')) + '&body=' + encodeURIComponent(body);
  }
  function fallback(d, why) {
    var span = document.createElement('span'); span.appendChild(document.createTextNode(why + ' '));
    var a = document.createElement('a'); a.href = mailtoLink(d); a.textContent = 'Send it from your email app instead →'; span.appendChild(a); say('', 'err', span);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(form), d = { name: (fd.get('name') || '').trim(), email: (fd.get('email') || '').trim(), topic: (fd.get('topic') || '').trim(), message: (fd.get('message') || '').trim(), website: fd.get('website') || '' };
    if (!d.name) { say('Please enter your name.', 'err'); form.name.focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(d.email)) { say('Please enter a valid email address.', 'err'); form.email.focus(); return; }
    if (d.message.length < 5) { say('Please write a short message.', 'err'); form.message.focus(); return; }
    btn.disabled = true; label.textContent = 'Sending...'; say('', '');
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ name: d.name, email: d.email, topic: d.topic || 'General', message: d.message, _subject: 'Portfolio message: ' + (d.topic || 'General') + ' from ' + d.name, _template: 'table', _captcha: 'false', _honey: d.website, _autoresponse: 'Hi ' + d.name.split(' ')[0] + ',\n\nThank you for reaching out. I have received your message and will reply to you soon.\n\nBest regards,\nDeepak Kumar' }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); })
      .then(function (res) {
        var okRes = res.ok && !res.j.error && res.j.success !== false && res.j.success !== 'false';
        if (okRes) { form.reset(); say('Thanks ' + d.name.split(' ')[0] + '! Your message is on its way. I will reply to ' + d.email + '.', 'ok'); }
        else if (!okRes && (res.status === 400 || res.status === 429)) say(res.j.error || 'Please check your details and try again.', 'err');
        else { var why = (res.j && (res.j.error || res.j.message)) || ('Could not send right now (code ' + res.status + ').'); try { console.warn('Contact form:', res.status, res.j); } catch (e) {} fallback(d, why); }
      })
      .catch(function (err) { try { console.warn('Contact form network error:', err); } catch (e) {} fallback(d, 'Could not reach the form service' + (location.protocol === 'file:' ? ' (the page is opened as a file; open it through a web address such as http://localhost:8010 or the live site)' : '') + '.'); })
      .then(function () { btn.disabled = false; label.textContent = 'Send message'; });
  });
})();
