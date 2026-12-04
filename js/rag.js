/* Animated RAG (Retrieval-Augmented Generation) flow in the hero.
   It indexes the documents once, then answers 5 different questions in turn:
   embed the question -> similarity search -> augment the prompt -> LLM -> streamed answer.
   Every answer below is taken from Deepak's resume. */
(function () {
  'use strict';
  const host = document.getElementById('rag-svg');
  if (!host) return;

  const QA = [
    { q: 'What did Deepak build at Fairdeal?',
      a: ['Rebuilt real-time dispatch with OR-Tools VRP + OSRM: rider auto-assignment 34% → ~97%', '(18 warehouses, 3,300+ orders/day) [1], and built Hawkeye, cutting RCA effort 70% [2]'],
      src: 'fairdeal-dispatch.md · hawkeye-rca.md', hits: [3, 8, 13], sc: '0.93 · 0.88 · 0.81' },
    { q: 'Which LLM fine-tuning has he done?',
      a: ['LaYRA: fine-tuned TinyLlama-1.1B for agriculture (DAPT → SFT → DPO, LoRA, dual T4 GPUs);', 'DPO reward accuracy 91.67%, BERTScore F1 0.45 → 0.82 [1][2]'],
      src: 'layra-training.md · layra-results.md', hits: [1, 10, 18], sc: '0.95 · 0.90 · 0.79' },
    { q: 'Has he built agentic AI systems?',
      a: ['TravelMind: 4 parallel LangGraph agents calling live flight, hotel, weather and currency', 'APIs; 98.7% complete plans (77/78), 95% correct refusals (19/20), 373 tests in CI [1][2]'],
      src: 'travelmind.md · travelmind-ci.md', hits: [5, 12, 20], sc: '0.92 · 0.86 · 0.80' },
    { q: 'Which MLOps tools does he use?',
      a: ['DVC + MLflow for tracking, Dockerised Flask API, GitHub Actions CI/CD; Jenkins +', 'SonarQube on TravelMind. Automation cut ML preparation time by 30% at Learnbay [1][2]'],
      src: 'learnbay-mlops.md · skills-devops.md', hits: [2, 9, 16], sc: '0.91 · 0.87 · 0.78' },
    { q: 'How good is his churn model?',
      a: ['XGBoost won a 6-model benchmark at Learnbay: 94.08% ROC-AUC, 82.13% recall and', '89.47% precision (vs KNN, SVC, Logistic Regression, Decision Tree, Random Forest) [1]'],
      src: 'learnbay-churn.md · churn-mlops.md', hits: [6, 14, 21], sc: '0.94 · 0.85 · 0.77' }
  ];
  const IDX = 6, QL = 14, TOTAL = IDX + QL * QA.length, L = 20;     // indexing 6s, then 14s per question
  const STEPS = [
    [0, 6.0, 'Indexing (once): split the resume into chunks, embed them, store the vectors'],
    [6.0, 8.0, '1 · A visitor asks a question'],
    [8.0, 9.8, '2 · The question is turned into an embedding vector'],
    [9.8, 11.8, '3 · Similarity search in the vector DB finds the most relevant chunks'],
    [11.8, 13.6, '4 · Augment: the retrieved chunks are added to the prompt'],
    [13.6, 15.4, '5 · The LLM reads the question together with the retrieved context'],
    [15.4, L, '6 · The answer is streamed back, grounded in the sources it cites']
  ];
  const NS = 'http://www.w3.org/2000/svg';

  const box = (id, x, y, w, h, title, sub) =>
    '<g class="rg-node" id="n-' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="11"/>' +
    '<text class="rg-t" x="' + (x + w / 2) + '" y="' + (y + h / 2 - 2) + '" text-anchor="middle">' + title + '</text>' +
    '<text class="rg-s" x="' + (x + w / 2) + '" y="' + (y + h / 2 + 13) + '" text-anchor="middle">' + sub + '</text></g>';
  const links = {
    f1: 'M118 55 H168', f2: 'M264 55 H314', f3: 'M410 55 H470',
    q1: 'M106 195 H136', q2: 'M216 195 H246', q3: 'M292 170 V128 H490 V102', ctx: 'M600 102 V150 H416 V170',
    q5: 'M464 195 H494', q6: 'M536 220 V244'
  };
  const arrows = [links.f1, links.f2, links.f3, links.q1, links.q2, links.q5, links.q6];
  const dots = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 24; i++) dots.push([488 + rnd() * 114, 50 + rnd() * 38]);

  let svg = '<svg viewBox="0 0 640 336" xmlns="' + NS + '" role="img" aria-label="Animated RAG pipeline: documents are chunked and embedded into a vector database; each question is embedded, similar chunks are retrieved and added to the prompt, and the LLM streams an answer grounded in Deepak\'s resume.">' +
    '<defs><marker id="rg-ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="rg-arrowhead"/></marker>' +
    '<filter id="rg-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
    '<text class="rg-lane" x="10" y="18">INDEXING · once</text><text class="rg-lane" x="10" y="124">QUERY · every question</text>';
  arrows.forEach(d => { svg += '<path class="rg-arrow" d="' + d + '" marker-end="url(#rg-ah)"/>'; });
  svg += '<path class="rg-route" d="' + links.q3 + '" marker-end="url(#rg-ah)"/><path class="rg-route" d="' + links.ctx + '" marker-end="url(#rg-ah)"/>' +
    '<text class="rg-s" x="298" y="122">similarity search</text><text class="rg-s" x="450" y="144">top-3 chunks</text>';
  svg += box('docs', 10, 30, 108, 50, 'Resume', 'PDF · repos') + box('chunk', 168, 30, 96, 50, 'Chunk', 'split text') + box('embA', 314, 30, 96, 50, 'Embed', 'text → vector');
  svg += '<g class="rg-node" id="n-db"><path d="M475 38 V88 A70 11 0 0 0 615 88 V38" class="rg-cyl"/><ellipse cx="545" cy="38" rx="70" ry="11" class="rg-cyl"/>';
  dots.forEach((d, i) => { svg += '<circle class="rg-dot" id="d' + i + '" cx="' + d[0] + '" cy="' + d[1] + '" r="3"/>'; });
  svg += '<text class="rg-t" x="545" y="16" text-anchor="middle">Vector DB</text><text class="rg-score" id="rg-scores" x="545" y="122" text-anchor="middle"></text></g>';
  svg += '<g id="rg-bubble"><rect x="10" y="132" width="262" height="26" rx="13" class="rg-bubble"/><text class="rg-q" id="rg-qtext" x="24" y="149"></text></g>';
  svg += box('q', 10, 170, 96, 50, 'Question', 'user asks') + box('embB', 136, 170, 80, 50, 'Embed', 'query → vec') + box('search', 246, 170, 92, 50, 'Search', 'top-k similar') +
    box('prompt', 368, 170, 96, 50, 'Prompt', 'Q + context') + box('llm', 494, 170, 84, 50, 'LLM', 'generates');
  svg += '<g class="rg-node" id="n-ans"><rect x="10" y="244" width="620" height="84" rx="13"/><text class="rg-lane" x="26" y="263">ANSWER · streamed</text>' +
    '<text class="rg-a" id="rg-a0" x="26" y="287"></text><text class="rg-a" id="rg-a1" x="26" y="308"></text>' +
    '<text class="rg-src" id="rg-src" x="614" y="263" text-anchor="end"></text></g>';
  for (let k = 0; k < 3; k++) svg += '<circle class="rg-packet p' + k + '" id="pk' + k + '" r="5" cx="-20" cy="-20" filter="url(#rg-glow)"/>';
  svg += '</svg>';
  host.innerHTML = svg;

  const $ = id => document.getElementById(id);
  const paths = {};
  Object.keys(links).forEach(k => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', links[k]); paths[k] = { el: p, len: p.getTotalLength() }; });
  const on = {}, nodes = {};
  ['docs', 'chunk', 'embA', 'db', 'q', 'embB', 'search', 'prompt', 'llm', 'ans'].forEach(n => nodes[n] = $('n-' + n));
  const win = { docs: [[0, 1.6]], chunk: [[1.3, 3.0]], embA: [[2.9, 4.6]], db: [[4.7, 6.2], [10.3, 12.2]], q: [[6.0, 8.0]], embB: [[8.0, 9.6]], search: [[9.6, 11.8]], prompt: [[12.0, 13.8]], llm: [[13.6, 15.6]], ans: [[14.9, L]] };
  const flows = [['f1', 0.5, 1.5, 1], ['f2', 2.2, 3.2, 1], ['f3', 4.0, 5.0, 1], ['q1', 7.5, 8.3, 1], ['q2', 9.0, 9.8, 1], ['q3', 9.8, 11.0, 1], ['ctx', 11.3, 12.7, 3], ['q5', 13.3, 14.1, 1], ['q6', 14.6, 15.4, 1]];
  const pk = [$('pk0'), $('pk1'), $('pk2')];
  const dotEls = dots.map((_, i) => $('d' + i));
  const caption = $('rag-step'), qtext = $('rg-qtext'), bubble = $('rg-bubble'), scores = $('rg-scores'), src = $('rg-src');
  const aEls = [$('rg-a0'), $('rg-a1')];
  const inWin = (t, ws) => ws.some(w => t >= w[0] && t < w[1]);
  let lastStep = -1, lastAns = '', lastQ = '', lastQi = -1;

  function render(E) {
    E = E % TOTAL;
    let t, qi;
    if (E < IDX) { t = E; qi = 0; } else { const u = E - IDX; qi = Math.floor(u / QL); t = IDX + (u % QL); }
    const qa = QA[qi], total = qa.a[0].length + qa.a[1].length;
    if (qi !== lastQi) { lastQi = qi; src.textContent = 'sources: ' + qa.src; scores.textContent = qa.sc; lastAns = ''; lastQ = ''; }
    for (const n in nodes) { const v = inWin(t, win[n]); if (on[n] !== v) { on[n] = v; nodes[n].classList.toggle('on', v); } }
    pk.forEach(p => p.style.opacity = 0);
    flows.forEach(([id, a, b, cnt]) => {
      if (t < a || t > b + 0.5) return;
      for (let k = 0; k < cnt; k++) {
        const u = Math.min(1, Math.max(0, (t - a - k * 0.18) / (b - a - 0.4)));
        if (u <= 0 || u >= 1) continue;
        const pt = paths[id].el.getPointAtLength(u * paths[id].len);
        pk[k].setAttribute('cx', pt.x); pk[k].setAttribute('cy', pt.y); pk[k].style.opacity = 1;
      }
    });
    const filled = E < IDX + 0.2 ? Math.max(0, Math.min(dots.length, Math.floor((t - 4.6) / 1.2 * dots.length))) : dots.length;
    const searching = t >= 9.8 && t < 11.8, hit = t >= 11.0 && t < L - 0.5;
    dotEls.forEach((d, i) => {
      const isHit = hit && qa.hits.indexOf(i) >= 0;
      d.style.opacity = i < filled ? 1 : 0;
      d.setAttribute('r', isHit ? 5.5 : (searching ? 3 + 1.4 * Math.sin(t * 12 + i) : 3));
      d.classList.toggle('hit', isHit);
    });
    scores.style.opacity = t >= 11.2 && t < L - 0.5 ? 1 : 0;
    bubble.style.opacity = E >= IDX && t >= 6.0 && t < L - 0.4 ? 1 : 0;
    const q = E < IDX ? '' : qa.q.slice(0, Math.min(qa.q.length, Math.floor((t - 6.0) / 1.3 * qa.q.length)));
    if (q !== lastQ) { qtext.textContent = q; lastQ = q; }
    const n = (E < IDX || t < 15.2) ? 0 : Math.min(total, Math.floor((t - 15.2) / 2.8 * total));
    const key = n + '|' + (t > L - 0.4);
    if (key !== lastAns) {
      lastAns = key; let left = n;
      qa.a.forEach((line, i) => { const take = Math.max(0, Math.min(line.length, left)); aEls[i].textContent = t > L - 0.4 ? '' : line.slice(0, take); left -= line.length; });
    }
    src.style.opacity = n >= total && t < L - 0.4 ? 1 : 0;
    let si = STEPS.findIndex(s => t >= s[0] && t < s[1]); if (si < 0) si = STEPS.length - 1;
    if (si !== lastStep) { lastStep = si; caption.textContent = STEPS[si][2]; }
  }

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { render(IDX + 11); return; }
  const offset = (parseFloat(new URLSearchParams(location.search).get('at')) || 0) * 1000;
  let start = performance.now() - offset, visible = true, lastE = 0;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) start = performance.now() - lastE * 1000; }, { threshold: 0.05 }).observe(host);
  (function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    lastE = ((now - start) / 1000) % TOTAL;
    render(lastE);
  })(performance.now());
})();
