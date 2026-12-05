/* Floating AI assistant (bottom-right corner). Answers only from the resume through POST {CHAT_API_BASE}/api/chat (streamed).
   Exposes window.DKWidget.open(question) so the hero box can hand a question over. */
(function () {
  'use strict';
  if (document.body.classList.contains('chat-page')) return;
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var base = window.CHAT_API_BASE || ((location.protocol === 'file:' || (local && location.port !== '8010')) ? 'http://localhost:8010' : '');
  var API = base.replace(/\/$/, '') + '/api/chat';
  var convo = [], busy = false;

  var esc = function (s) { return s.replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (t) { return t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>'); };
  var safe = function (u) { return /^(https?:\/\/|mailto:|tel:|assets\/)/i.test(u); };
  function link(url, label) {
    url = url.replace(/&amp;/g, '&');
    if (!safe(url)) return fmt(label);
    var ext = /^https?:/i.test(url);
    return '<a href="' + esc(url) + '"' + (ext || /^assets\//i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + fmt(label) + '</a>';
  }
  var INLINE = /\[([^\]]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<]+[^\s<.,;:!?)])|((?:linkedin\.com|github\.com)\/[\w\-./]*[\w\-/])|([\w.+-]+@[\w-]+\.[\w.-]*\w)|(\+\d{2}[ -]?\d{5}[ -]?\d{5})/g;
  function inline(t) {
    var out = '', last = 0, m; INLINE.lastIndex = 0;
    while ((m = INLINE.exec(t))) {
      out += fmt(t.slice(last, m.index));
      if (m[1]) out += link(m[2], m[1]); else if (m[3]) out += link(m[3], m[3]); else if (m[4]) out += link('https://' + m[4], m[4]);
      else if (m[5]) out += link('mailto:' + m[5], m[5]); else out += link('tel:' + m[6].replace(/[ -]/g, ''), m[6]);
      last = INLINE.lastIndex;
    }
    return out + fmt(t.slice(last));
  }
  function md(text) {
    var html = '', list = '';
    function close() { if (list) { html += '</' + list + '>'; list = ''; } }
    esc(text).split('\n').forEach(function (raw) {
      var ul = raw.match(/^\s*[-*•]\s+(.*)$/), ol = raw.match(/^\s*\d+[.)]\s+(.*)$/), h = raw.match(/^\s*#{1,4}\s+(.*)$/);
      if (ul || ol) { var kind = ul ? 'ul' : 'ol'; if (list !== kind) { close(); html += '<' + kind + '>'; list = kind; } html += '<li>' + inline((ul || ol)[1]) + '</li>'; }
      else { close(); if (h) html += '<p><b>' + inline(h[1]) + '</b></p>'; else if (raw.trim()) html += '<p>' + inline(raw) + '</p>'; }
    });
    close(); return html;
  }

  /* ---- DOM ---- */
  var wrap = document.createElement('div'); wrap.className = 'aw';
  wrap.innerHTML =
    '<button class="aw-fab" type="button" aria-label="Open AI assistant" aria-expanded="false"><span class="aw-ping"></span>' +
    '<svg class="aw-i-chat" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/><path d="M9 11.5h.01M12 11.5h.01M15 11.5h.01" stroke-width="2.6"/></svg>' +
    '<svg class="aw-i-x" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
    '<section class="aw-panel" role="dialog" aria-label="Ask Deepak\'s AI assistant" hidden>' +
    '<header class="aw-head"><span class="aw-av">✦</span><div><b>Deepak\'s AI</b><small><i></i>Answers only from his resume</small></div><button class="aw-zoom" type="button" aria-label="Full screen" title="Full screen"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg></button><button class="aw-min" type="button" aria-label="Close">×</button></header>' +
    '<div class="aw-log" aria-live="polite"></div>' +
    '<div class="aw-chips"><button type="button" data-q="Tell me about Deepak">Who is Deepak?</button><button type="button" data-q="Give me detailed information about Deepak\'s work experience">Experience</button><button type="button" data-q="What projects has Deepak built? Share the links">Projects</button><button type="button" data-q="Share Deepak\'s contact details and resume link">Contact &amp; resume</button></div>' +
    '<form class="aw-form" autocomplete="off"><input type="text" maxlength="500" placeholder="Ask about Deepak…" aria-label="Your question"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/></svg></button></form></section>';
  document.body.appendChild(wrap);
  var fab = wrap.querySelector('.aw-fab'), panel = wrap.querySelector('.aw-panel'), log = wrap.querySelector('.aw-log'), chips = wrap.querySelector('.aw-chips'),
    form = wrap.querySelector('.aw-form'), input = form.querySelector('input'), send = form.querySelector('button');

  function open(q) {
    panel.hidden = false; wrap.classList.add('on'); fab.setAttribute('aria-expanded', 'true');
    if (!log.children.length) hello();
    if (q) ask(q); else setTimeout(function () { input.focus({ preventScroll: true }); }, 60);
  }
  function close() { panel.hidden = true; wrap.classList.remove('on', 'full'); fab.setAttribute('aria-expanded', 'false'); zoom.setAttribute('aria-label', 'Full screen'); zoom.title = 'Full screen'; }
  fab.addEventListener('click', function () { panel.hidden ? open() : close(); });
  wrap.querySelector('.aw-min').addEventListener('click', close);
  var zoom = wrap.querySelector('.aw-zoom');
  zoom.addEventListener('click', function () { var big = wrap.classList.toggle('full'); zoom.setAttribute('aria-label', big ? 'Exit full screen' : 'Full screen'); zoom.title = big ? 'Exit full screen' : 'Full screen'; log.scrollTop = log.scrollHeight; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { if (wrap.classList.contains('full')) zoom.click(); else close(); } });

  function row(role, html, extra) {
    var r = document.createElement('div'); r.className = 'aw-row ' + role;
    r.innerHTML = '<div class="aw-msg ' + role + (extra ? ' ' + extra : '') + '">' + html + '</div>';
    log.appendChild(r); log.scrollTop = log.scrollHeight; return r;
  }
  function hello() { row('bot', md("Hey there! I'm **Deepak AI**, Deepak Kumar's personal portfolio assistant. I'd love to introduce you to him!" + String.fromCharCode(10, 10) + "Ask me about his experience, projects, skills, education or how to reach him.")); }
  function reset() { log.innerHTML = ''; convo.length = 0; chips.hidden = false; hello(); }

  function ask(q) {
    q = (q || '').trim(); if (!q || busy) return;
    if (/^\/?(clear|reset|restart)$/i.test(q)) { input.value = ''; reset(); return; }
    busy = true; send.disabled = true; input.value = ''; chips.hidden = true;
    row('user', '<p>' + esc(q) + '</p>');
    var t = row('bot', '<p><i></i><i></i><i></i></p>', 'typing'), box = t.querySelector('.aw-msg'), full = '', started = false, pending = false;
    function paint() { pending = false; box.innerHTML = md(full); log.scrollTop = log.scrollHeight; }
    function fail(m) { box.className = 'aw-msg bot error'; box.innerHTML = md(m); }
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q, history: convo.slice(-6) }) })
      .then(function (r) {
        if (!r.ok) return r.json().catch(function () { return {}; }).then(function (d) { fail((r.status === 404 || r.status === 405 || r.status === 501) ? 'The chat backend is not running. Start it with `python backend/server.py`.' : (d.error || 'Something went wrong. Please try again.')); });
        var reader = r.body.getReader(), dec = new TextDecoder(), buf = '', err = '';
        function pump() {
          return reader.read().then(function (x) {
            if (x.done) return;
            buf += dec.decode(x.value, { stream: true }); var i;
            while ((i = buf.indexOf('\n\n')) >= 0) {
              var evt = buf.slice(0, i).trim(); buf = buf.slice(i + 2); if (evt.indexOf('data:') !== 0) continue;
              var o; try { o = JSON.parse(evt.slice(5)); } catch (_) { continue; }
              if (o.t) { if (!started) { started = true; box.className = 'aw-msg bot streaming'; } full += o.t; if (!pending) { pending = true; requestAnimationFrame(paint); } } else if (o.error) err = o.error;
            }
            return pump();
          });
        }
        return pump().then(function () {
          if (err && !full) return fail(err); if (!full) return fail('I did not get an answer. Please try again.');
          box.classList.remove('streaming'); paint(); convo.push({ role: 'user', content: q }, { role: 'assistant', content: full });
        });
      })
      .catch(function () { fail('Can\'t reach the chat backend. Start it with `python backend/server.py`, or check CHAT_API_BASE in js/config.js.'); })
      .then(function () { busy = false; send.disabled = false; input.focus({ preventScroll: true }); });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
  chips.addEventListener('click', function (e) { var b = e.target.closest('button[data-q]'); if (b) ask(b.dataset.q); });
  window.DKWidget = { open: open, close: close };
})();
