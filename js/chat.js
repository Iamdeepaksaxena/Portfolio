/* Resume RAG chat page. Streams the answer word-by-word from POST {CHAT_API_BASE}/api/chat (server-sent events).
   A question can arrive via ?q= from the homepage box. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const log = $('#chat-log'), form = $('#chat-form'), input = $('#chat-input'), send = $('#chat-send'), starters = $('#starters');
  // Opened from file:// or another local dev server (Live Server etc.)? talk to the Python backend on :8010
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const base = window.CHAT_API_BASE || ((location.protocol === 'file:' || (local && location.port !== '8010')) ? 'http://localhost:8010' : '');
  const API = base.replace(/\/$/, '') + '/api/chat';
  const convo = [];
  let busy = false;

  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = t => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*([^\s*][^*]*?)\*(?=$|[\s).,;:!?])/g, '$1<i>$2</i>').replace(/`(.+?)`/g, '<code>$1</code>');
  const safe = u => /^(https?:\/\/|mailto:|tel:|assets\/)/i.test(u);
  function link(url, label) {
    url = url.replace(/&amp;/g, '&');
    if (!safe(url)) return fmt(label);
    const ext = /^https?:/i.test(url);
    return '<a href="' + esc(url) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : (/^assets\//i.test(url) ? ' target="_blank" rel="noopener"' : '')) + '>' + fmt(label) + '</a>';
  }
  // inline: [label](url), bare URLs, e-mails, phone numbers
  const INLINE = /\[([^\]]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<]+[^\s<.,;:!?)])|((?:linkedin\.com|github\.com)\/[\w\-./]*[\w\-/])|([\w.+-]+@[\w-]+\.[\w.-]*\w)|(\+\d{2}[ -]?\d{5}[ -]?\d{5})/g;
  function inline(t) {
    let out = '', last = 0, m;
    INLINE.lastIndex = 0;
    while ((m = INLINE.exec(t))) {
      out += fmt(t.slice(last, m.index));
      if (m[1]) out += link(m[2], m[1]);
      else if (m[3]) out += link(m[3], m[3]);
      else if (m[4]) out += link('https://' + m[4], m[4]);
      else if (m[5]) out += link('mailto:' + m[5], m[5]);
      else out += link('tel:' + m[6].replace(/[ -]/g, ''), m[6]);
      last = INLINE.lastIndex;
    }
    return out + fmt(t.slice(last));
  }
  // small, safe markdown: escape first, then headings, **bold**, `code`, - bullets, 1. lists and links
  function md(text) {
    let html = '', list = '';
    const close = () => { if (list) { html += '</' + list + '>'; list = ''; } };
    for (const raw of esc(text).split('\n')) {
      const ul = raw.match(/^\s*[-*•]\s+(.*)$/), ol = raw.match(/^\s*\d+[.)]\s+(.*)$/), h = raw.match(/^\s*#{1,4}\s+(.*)$/);
      if (ul || ol) {
        const kind = ul ? 'ul' : 'ol';
        if (list !== kind) { close(); html += '<' + kind + '>'; list = kind; }
        html += '<li>' + inline((ul || ol)[1]) + '</li>';
      } else {
        close();
        if (h) html += '<p><b>' + inline(h[1]) + '</b></p>';
        else if (raw.trim()) html += '<p>' + inline(raw) + '</p>';
      }
    }
    close();
    return html;
  }

  function scrollDown(force) {
    const el = document.documentElement;
    if (force || el.scrollHeight - window.scrollY - window.innerHeight < 160) window.scrollTo({ top: el.scrollHeight });
  }
  function row(role, html, extra) {
    const r = document.createElement('div');
    r.className = 'row ' + role;
    r.innerHTML = (role === 'bot' ? '<span class="mini-avatar" aria-hidden="true">✦</span>' : '') +
      '<div class="msg ' + role + (extra ? ' ' + extra : '') + '">' + html + '</div>';
    log.appendChild(r);
    scrollDown(true);
    return r;
  }

  async function ask(q) {
    q = q.trim();
    if (!q || busy) return;
    busy = true; send.disabled = true; input.value = '';
    if (starters) starters.hidden = true;
    row('user', '<p>' + esc(q) + '</p>');
    const t = row('bot', '<p><i></i><i></i><i></i></p>', 'typing');
    const box = t.querySelector('.msg');
    let full = '', started = false, pending = false;
    const paint = () => {
      pending = false;
      box.innerHTML = md(full);
      scrollDown(false);
    };
    const showError = m => { box.className = 'msg bot error'; box.innerHTML = md(m); };
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: q, history: convo.slice(-6) })
      });
      if (!r.ok) {
        let data = {};
        try { data = await r.json(); } catch (_) { /* non-JSON (e.g. 404 page) */ }
        showError((r.status === 404 || r.status === 405 || r.status === 501)
          ? 'The chat backend is not running. Start it with `python backend/server.py` and open http://localhost:8010.'
          : (data.error || 'Something went wrong. Please try again.'));
      } else {
        const reader = r.body.getReader(), dec = new TextDecoder();
        let buf = '', fail = '';
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let i;
          while ((i = buf.indexOf('\n\n')) >= 0) {
            const evt = buf.slice(0, i).trim(); buf = buf.slice(i + 2);
            if (!evt.startsWith('data:')) continue;
            let o; try { o = JSON.parse(evt.slice(5)); } catch (_) { continue; }
            if (o.t) {
              if (!started) { started = true; box.className = 'msg bot streaming'; }
              full += o.t;
              if (!pending) { pending = true; requestAnimationFrame(paint); }
            } else if (o.error) fail = o.error;
          }
        }
        paint();
        box.classList.remove('streaming');
        if (fail && !full) showError(fail);
        else if (!full) showError('I did not get an answer. Please try again.');
        else {
          if (fail) full += '\n\n(' + fail + ')';
          paint();
          convo.push({ role: 'user', content: q }, { role: 'assistant', content: full });
        }
      }
    } catch (err) {
      showError("Can't reach the chat backend. Start it with `python backend/server.py`, or check CHAT_API_BASE in js/config.js.");
    } finally {
      busy = false; send.disabled = false;
      input.focus({ preventScroll: true });
    }
  }

  form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
  if (starters) starters.addEventListener('click', e => { const b = e.target.closest('button[data-q]'); if (b) ask(b.dataset.q); });

  // a question sent from the homepage box
  const q = new URLSearchParams(location.search).get('q');
  if (q) { window.history.replaceState(null, '', location.pathname); ask(q); }
})();
