/* Skills terminal: a small Linux-style shell over a virtual file system (cd, ls, cat, pwd, tree, grep ...).
   Every skill comes from Deepak's resume; "used in" notes come only from his project READMEs and resume. Output is built with textContent. */
(function () {
  'use strict';
  var root = document.getElementById('term'); if (!root) return;
  var out = root.querySelector('.tm-out'), input = root.querySelector('.tm-in'), chips = root.querySelector('.tm-cmds'), body = root.querySelector('.tm-body'), pathEl = root.querySelector('.tm-path');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- data: [file, display name, where it is used (README / resume only)] ---------- */
  var CHURN = 'Customer-Churn-Prediction-MLOps', TM = 'TravelMind', FD = 'Fairdeal.market (resume)';
  var GROUPS = [
    ['programming-data', [['python', 'Python', ['Used across his projects: LaYRA, TravelMind, JobFlow, Fact-Checking, ' + CHURN + ', Movie Recommendation']], ['sql', 'SQL'], ['pandas', 'Pandas', [CHURN + ': tech stack']], ['numpy', 'NumPy', [CHURN + ': tech stack']], ['postgresql', 'PostgreSQL', [TM + ': LangGraph checkpoints + per-browser trip history']], ['data-structures-algorithms', 'Data Structures & Algorithms']]],
    ['ml-ai', [['scikit-learn', 'Scikit-learn', [CHURN + ': six models benchmarked, XGBoost selected (86.23% accuracy, 94.08% ROC-AUC)']], ['tensorflow', 'TensorFlow'], ['lightgbm', 'LightGBM', [FD + ': class-weighted LightGBM predicting next-month ordering tier for 14.9K shops']], ['nlp', 'NLP'], ['transformers', 'Transformers', ['LaYRA: Hugging Face Transformers, TinyLlama-1.1B']], ['cnns', 'CNNs'], ['rnns', 'RNNs'], ['lstms', 'LSTMs']]],
    ['genai-agentic', [['claude-code', 'Claude Code', ['JobFlow: Claude Code drives five job sites live and writes the results to Excel']], ['claude-agent-sdk', 'Claude Agent SDK'], ['hugging-face', 'Hugging Face', ['LaYRA: Transformers, Datasets', 'Movie Recommendation: HuggingFace embeddings']], ['langchain', 'LangChain', ['Movie Recommendation: LangChain + GPT-4o-mini']], ['langgraph', 'LangGraph', [TM + ': four parallel agents (flights, hotels, weather, currency)']], ['rag', 'RAG', ['Movie Recommendation: Chroma vector store + HuggingFace embeddings']], ['multi-agent-systems', 'Multi-Agent Systems', [TM + ': flight, hotel, weather and currency agents run in parallel, then a planner LLM writes the plan', FD + ': 4 parallel Claude vision agents (SKU data entry pipeline)']], ['prompt-engineering', 'Prompt Engineering'], ['tool-calling', 'Tool Calling'], ['lora', 'LoRA', ['LaYRA: parameter-efficient fine-tuning with PEFT']], ['dpo', 'DPO', ['LaYRA: 908 preference pairs, 91.67% reward accuracy']], ['peft', 'PEFT', ['LaYRA: LoRA fine-tuning']]]],
    ['optimization-backend', [['google-or-tools-vrp', 'Google OR-Tools (VRP)', [FD + ': minute-by-minute dispatch optimiser, 3,300+ orders/day']], ['osrm', 'OSRM', [FD + ': routing in the real-time dispatch optimiser']], ['fastapi', 'FastAPI', [TM + ': backend', FD + ': dispatch optimiser service']], ['flask', 'Flask', [CHURN + ': prediction API']], ['mongodb', 'MongoDB', [FD + ': Hawkeye traces root causes across MongoDB, Grafana and backend code']], ['rest-apis', 'REST APIs', [TM + ': /api/travel, /api/travel/stream, /api/threads, /api/health']]]],
    ['devops', [['aws', 'AWS (EC2, S3, IAM, Bedrock, SageMaker)', [TM + ': deployed on an EC2 server (Docker container)', FD + ': Claude vision agents on AWS Bedrock']], ['docker', 'Docker', [CHURN + ': containerised Flask app', TM + ': app image deployed to EC2; Jenkins runs in Docker', 'Resume: shipped with FastAPI, Docker and CI/CD']], ['mlflow', 'MLflow', [CHURN + ': experiment tracking, parameters, metrics, model comparison']], ['dvc', 'DVC', [CHURN + ': dvc repro runs ingestion, preprocessing, feature engineering, model building, evaluation']], ['git', 'Git', [CHURN + ': version control']], ['github', 'GitHub', [CHURN + ': version control, GitHub Actions']], ['linux', 'Linux', [TM + ': Ubuntu (WSL) for Jenkins and SonarQube; Ubuntu 24.04 server on EC2']], ['github-actions', 'GitHub Actions', [CHURN + ': CI on every push / pull request, CD builds and pushes the Docker image']], ['jenkins', 'Jenkins', [TM + ': Jenkinsfile with Clone, Run Tests, SonarQube, Deploy']], ['sonarqube', 'SonarQube', [TM + ': code-quality scan in the Jenkins pipeline']], ['ci-cd', 'CI/CD', [CHURN + ' (GitHub Actions)', TM + ' (Jenkins)']]]]
  ];
  /* running skills line above the terminal: same skills as the terminal, two rows moving in opposite directions */
  (function marquee() {
    var host = document.getElementById('skill-marquee'); if (!host) return;
    var COL = { 'programming-data': '#38bdf8', 'ml-ai': '#ff2d55', 'genai-agentic': '#a78bfa', 'optimization-backend': '#f59e0b', 'devops': '#34d399' };
    var all = []; GROUPS.forEach(function (g) { g[1].forEach(function (s) { all.push({ n: s[1].replace(/\s*\(.*\)\s*$/, ''), c: COL[g[0]] }); }); });
    var rows = host.querySelectorAll('.sm-row'), half = Math.ceil(all.length / 2), sets = [all.slice(0, half), all.slice(half)];
    rows.forEach(function (row, i) {
      var track = document.createElement('div'); track.className = 'sm-track';
      for (var rep = 0; rep < 2; rep++) sets[i].forEach(function (s) {
        var c = document.createElement('span'); c.className = 'sm-chip'; if (rep) c.setAttribute('aria-hidden', 'true');
        var d = document.createElement('i'); d.style.background = s.c; c.appendChild(d); c.appendChild(document.createTextNode(s.n)); track.appendChild(c);
      });
      track.style.animationDuration = (sets[i].length * 2.6) + 's'; row.appendChild(track);
    });
  })();
  var TOTAL = GROUPS.reduce(function (n, g) { return n + g[1].length; }, 0);

  /* ---------- virtual file system ---------- */
  function F(lines) { return { f: 1, lines: lines }; }
  var skillsDir = { d: {} };
  GROUPS.forEach(function (g) {
    var dir = { d: {}, grp: g[0] };
    g[1].forEach(function (s) {
      var lines = [[s[1], 'tm-acc'], ['group: ' + g[0], 'tm-dim']];
      if (s[2] && s[2].length) { lines.push(['used in:', 'tm-dim']); s[2].forEach(function (u) { lines.push(['  - ' + u, '']); }); } else lines.push(['listed in his resume skills.', 'tm-dim']);
      dir.d[s[0]] = F(lines); dir.d[s[0]].title = s[1];
    });
    skillsDir.d[g[0]] = dir;
  });
  var HOME = { d: {
    skills: skillsDir,
    about: { f: 1, anim: 1, lines: [
      ['DEEPAK KUMAR', 'tm-user'], ['AI/ML Engineer  |  builds production AI systems', 'tm-dim'], ['', ''],
      ['SUMMARY', 'tm-acc'],
      ['  6 months at Fairdeal.market building end-to-end AI/ML systems, 4+ of them live in the real world.', ''], ['  Hawkeye, an AI on-call agent, cut manual RCA effort by 70%. Claude vision agents took SKU entry', ''], ['  from 30 minutes to under 5 seconds. A LightGBM model predicts the ordering tier of 14.9K shops.', ''], ['  An OR-Tools dispatch optimiser raised rider auto-assignment from 34% to about 97%.', ''], ['', ''],
      ['EXPERIENCE', 'tm-acc'],
      ['  AI/ML Engineer Intern  |  Fairdeal.market, Gurugram, Haryana  |  06/2026 - 11/2026', 'tm-dir'],
      ['   - Built Hawkeye, an AI on-call agent that cut manual RCA effort by 70% across MongoDB, Grafana', ''], ['     and backend code, with 8-type PII masking and GitHub-PR playbooks', 'tm-dim'],
      ['   - Cut SKU data entry from 30 minutes to under 5 seconds: RapidOCR/ONNX plus 4 parallel Claude', ''], ['     vision agents on AWS Bedrock', 'tm-dim'],
      ['   - Predicted next-month ordering tier for 14.9K shops with a class-weighted LightGBM on 28 features', ''], ['     from 361K+ orders, served via FastAPI', 'tm-dim'],
      ['   - Raised rider auto-assignment from 34% to ~97% (18 warehouses, 3,300+ orders/day) by rebuilding', ''], ['     dispatch with FastAPI, OR-Tools VRP and OSRM, re-planning every minute under SLA', 'tm-dim'],
      ['  Data Scientist Intern  |  Learnbay Pvt. Ltd., Remote  |  12/2025 - 03/2026', 'tm-dir'],
      ['   - Churn model with 94.08% ROC-AUC, 82.13% recall and 89.47% precision: 6 tuned models benchmarked,', ''], ['     XGBoost selected', 'tm-dim'],
      ['   - Cut manual ML preparation time by 30% with DVC and MLflow, and a Dockerised Flask API shipped', ''], ['     through GitHub Actions CI/CD', 'tm-dim'], ['', ''],
      ['FOCUS', 'tm-acc'], ['  AI  .  Machine Learning  .  Generative AI  .  Agentic Systems', ''], ['', ''],
      ['PROJECTS', 'tm-acc'], ['  LaYRA  .  TravelMind  .  JobFlow  .  Fact-Checking Web App  .  Customer Churn MLOps  .  Movie Recommendation Engine', ''], ['', ''],
      ['EDUCATION', 'tm-acc'], ['  B.Tech, Computer Science (2023 - 2026), CGPA 8.0 / 10', ''], ['  Diploma, Electronics Engineering (2019 - 2022)', ''], ['', ''],
      ['STATUS', 'tm-acc'], ['  Open to AI/ML and SDE roles. Run: cat contact', 'tm-ok']
    ] },
    contact: (function () { var n = F([['email     deepakkumar.blyy@gmail.com', ''], ['linkedin  linkedin.com/in/its-deepak-kumar', ''], ['github    github.com/Iamdeepaksaxena', '']]); n.hrefs = ['mailto:deepakkumar.blyy@gmail.com', 'https://linkedin.com/in/its-deepak-kumar', 'https://github.com/Iamdeepaksaxena']; return n; })(),
    'resume.pdf': { f: 1, link: 'assets/Deepak_Kumar_Resume.pdf' }
  } };
  var cwd = [], hist = [], hi = 0, busy = false, queue = Promise.resolve();

  function node(parts) { var n = HOME; for (var i = 0; i < parts.length; i++) { if (!n.d || !n.d[parts[i]]) return null; n = n.d[parts[i]]; } return n; }
  function resolve(path) {
    var parts = (!path || path === '~') ? [] : (/^(~|\/)/.test(path) ? [] : cwd.slice());
    String(path || '').replace(/^(~|\/)/, '').split('/').forEach(function (seg) { if (!seg || seg === '.') return; if (seg === '..') parts.pop(); else parts.push(seg); });
    return { parts: parts, n: node(parts) };
  }
  /* ---------- "did you mean": suggest the right command when a name is mistyped ---------- */
  function lev(a, b) { var m = a.length, n = b.length, d = [], i, j; for (i = 0; i <= m; i++) d[i] = [i]; for (j = 1; j <= n; j++) d[0][j] = j; for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  var squash = function (t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
  function allNodes() { var res = []; (function w(n, parts) { if (parts.length) res.push({ parts: parts, n: n }); if (n.d) Object.keys(n.d).forEach(function (k) { w(n.d[k], parts.concat(k)); }); })(HOME, []); return res; }
  function suggest(word) {
    var q = squash(String(word).replace(/^.*\//, '')); if (!q) return [];
    var hits = [];
    allNodes().forEach(function (x) {
      var nm = squash(x.parts[x.parts.length - 1]), ti = squash(x.n.title), sc = 99;
      if (nm === q) sc = 0; else if (nm.indexOf(q) === 0 || (nm.length > 2 && q.indexOf(nm) === 0)) sc = 1; else if (nm.indexOf(q) >= 0 || (ti && ti.indexOf(q) >= 0)) sc = 2;
      else { var d = lev(nm, q); if (q.length > 2 && d <= Math.max(1, Math.floor(q.length / 3))) sc = 3 + d; }
      if (sc < 99) hits.push({ sc: sc, x: x });
    });
    hits.sort(function (a, b) { return a.sc - b.sc || a.x.parts.length - b.x.parts.length; });
    return hits.slice(0, 4);
  }
  function didYouMean(word, cmds) {
    var lines = [];
    (cmds || []).forEach(function (c) { lines.push(c); });
    suggest(word).forEach(function (h) { lines.push((h.x.n.d ? 'cd ' : 'cat ') + '~/' + h.x.parts.join('/')); });
    if (!lines.length) return;
    say('Did you mean:', 'tm-dim'); lines.slice(0, 5).forEach(function (l) { push(line([['    ', ''], [l, 'tm-acc']])); });
  }

  function shown(parts) { return '~' + (parts.length ? '/' + parts.join('/') : ''); }

  /* ---------- helpers ---------- */
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function line(parts) { var d = el('div', 'tm-l'); parts.forEach(function (p) { d.appendChild(el('span', p[1] || '', p[0])); }); return d; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); }
  function push(n) { out.appendChild(n); body.scrollTop = body.scrollHeight; }
  function say(t, c) { push(line([[t, c || '']])); }
  function err(t) { say(t, 'tm-err'); }
  function names(dir) { return Object.keys(dir.d).sort(function (a, b) { var da = !!dir.d[a].d, db = !!dir.d[b].d; return da === db ? (a < b ? -1 : 1) : (da ? -1 : 1); }); }
  function files(list) { var w = el('div', 'tm-files'); list.forEach(function (x) { w.appendChild(el('span', x[1] ? 'tm-f tm-dir' : 'tm-f', x[0])); }); push(w); }
  function link(text, href) { var d = el('div', 'tm-l'), a = el('a', 'tm-link', text); a.href = href; if (/^http/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } d.appendChild(a); push(d); }
  function tree(n, prefix, label) {
    if (label != null) push(line([[label, 'tm-dir']]));
    var k = names(n);
    k.forEach(function (name, i) { var last = i === k.length - 1, c = n.d[name]; push(line([[prefix + (last ? '└── ' : '├── '), 'tm-dim'], [name + (c.d ? '/' : ''), c.d ? 'tm-dir' : '']])); if (c.d) tree(c, prefix + (last ? '    ' : '│   ')); });
  }
  function walk(n, parts, cb) { if (n.f) { cb(parts, n); return; } Object.keys(n.d).forEach(function (k) { walk(n.d[k], parts.concat(k), cb); }); }

  function download(href, name) {
    var a = document.createElement('a'); a.href = href; a.download = href.split('/').pop(); document.body.appendChild(a); a.click(); a.remove();
    say('downloading ' + (name || a.download) + ' ...', 'tm-ok');
  }

  /* ---------- commands ---------- */
  var CMDS = {
    help: function () {
      [['skills', 'all his skills, grouped as in the resume'], ['ls [-l] [dir]', 'list directory contents'], ['cd [dir]', 'change directory (cd, cd ~, cd ..)'], ['pwd', 'print working directory'], ['cat <file>', 'print a file'], ['tree [dir]', 'list contents as a tree'], ['grep <word> [dir]', 'search every file'], ['find [dir] -name <pat>', 'find files by name'], ['file <name>', 'file type'],
        ['echo, whoami, hostname, date, uname, history, clear', 'the usual'], ['xdg-open resume.pdf', 'open a file (downloads the resume)']].forEach(function (r) { push(line([['  ' + r[0].padEnd(26), 'tm-acc'], [r[1], 'tm-dim']])); });
      say('Try:  tree skills   cd skills   cd devops   cat docker   cd', 'tm-dim'); return Promise.resolve();
    },
    skills: function () {
      var LBL = { 'programming-data': 'Programming & Data', 'ml-ai': 'Machine Learning & AI', 'genai-agentic': 'GenAI & Agentic AI', 'optimization-backend': 'Optimization & Backend', 'devops': 'DevOps, Cloud & MLOps' };
      var q = Promise.resolve();
      GROUPS.forEach(function (g) {
        q = q.then(function () { say(LBL[g[0]] || g[0], 'tm-acc'); return sleep(120); });
        for (var i = 0; i < g[1].length; i += 4) (function (chunk) { q = q.then(function () { say('  ' + chunk.map(function (s) { return s[1]; }).join('  ·  ')); return sleep(90); }); })(g[1].slice(i, i + 4));
        q = q.then(function () { say('', ''); });
      });
      return q.then(function () { say(TOTAL + ' skills. Explore: cd skills, then cat <skill> to see where it was used.', 'tm-dim'); });
    },
    pwd: function () { say('/home/deepak' + (cwd.length ? '/' + cwd.join('/') : '')); },
    whoami: function () { say('deepak'); },
    hostname: function () { say('portfolio'); },
    date: function () { say(new Date().toString()); },
    uname: function (a) { say(/-a/.test(a.join(' ')) ? 'Linux portfolio x86_64 GNU/Linux' : 'Linux'); },
    echo: function (a) { say(a.join(' ')); },
    history: function () { hist.forEach(function (h, i) { say(String(i + 1).padStart(4) + '  ' + h, 'tm-dim'); }); },
    clear: function () { out.textContent = ''; },
    exit: function () { say('logout: this shell lives in the browser, so there is nothing to leave. Try: cat ~/contact', 'tm-dim'); },
    sudo: function () { err('deepak is not in the sudoers file. This incident will be reported.'); },
    cd: function (a) {
      var r = resolve(a[0] || '~');
      if (!r.n) { err('bash: cd: ' + a[0] + ': No such file or directory'); return didYouMean(a[0]); }
      if (r.n.f) return err('bash: cd: ' + a[0] + ': Not a directory');
      cwd = r.parts; pathEl.textContent = shown(cwd);
    },
    ls: function (a) {
      var long = a.some(function (x) { return /^-[a-zA-Z]*l/.test(x); }), recursive = a.some(function (x) { return /^-[a-zA-Z]*R/.test(x); }), paths = a.filter(function (x) { return x[0] !== '-'; });
      var r = resolve(paths[0] || '.');
      if (!r.n) { err("ls: cannot access '" + paths[0] + "': No such file or directory"); return didYouMean(paths[0]); }
      if (r.n.f) return say(paths[0]);
      if (recursive) return tree(r.n, '', shown(r.parts));
      var k = names(r.n);
      if (!k.length) return;
      if (long) { say('total ' + k.length, 'tm-dim'); k.forEach(function (n) { var c = r.n.d[n]; push(line([[(c.d ? 'drwxr-xr-x' : '-rw-r--r--') + ' ' + String(c.d ? Object.keys(c.d).length : 1).padStart(2) + ' deepak deepak  ', 'tm-dim'], [n + (c.d ? '/' : ''), c.d ? 'tm-dir' : '']])); }); return; }
      files(k.map(function (n) { return [n + (r.n.d[n].d ? '/' : ''), !!r.n.d[n].d]; }));
    },
    cat: function (a) {
      if (!a.length) return err('cat: missing file operand');
      var chain = Promise.resolve();
      a.forEach(function (p) { chain = chain.then(function () {
        var r = resolve(p);
        if (!r.n) { err('cat: ' + p + ': No such file or directory'); return didYouMean(p); }
        if (r.n.d) { err('cat: ' + p + ': Is a directory'); return say('Try: ls ' + p, 'tm-dim'); }
        if (r.n.link) return download(r.n.link, p);
        if (r.n.anim) { var q = Promise.resolve(); r.n.lines.forEach(function (l) { q = q.then(function () { say(l[0], l[1]); return sleep(l[0] ? 140 : 60); }); }); return q; }
        r.n.lines.forEach(function (l, i) {
          var href = r.n.hrefs && r.n.hrefs[i];
          if (!href) return say(l[0], l[1]);
          var d = el('div', 'tm-l'), a = el('a', 'tm-open', 'Link ↗'); a.href = href; a.title = href.replace(/^mailto:/, ''); if (/^http/.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
          d.appendChild(el('span', 'tm-dim', l[0].slice(0, 10))); d.appendChild(el('span', '', l[0].slice(10) + '   ')); d.appendChild(a); push(d);
        });
      }); });
      return chain;
    },
    tree: function (a) {
      var r = resolve(a[0] || '.'); if (!r.n) return err('tree: ' + a[0] + ': No such file or directory'); if (r.n.f) return say(a[0]);
      var count = 0; walk(r.n, [], function () { count++; });
      tree(r.n, '', r.parts.length ? r.parts[r.parts.length - 1] : '~'); say(count + ' files', 'tm-dim');
    },
    grep: function (a) {
      var pat = a.filter(function (x) { return x[0] !== '-'; }); if (!pat.length) return err('Usage: grep <word> [dir]');
      var re = new RegExp(pat[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), r = resolve(pat[1] || '.'), n = 0;
      if (!r.n) return err('grep: ' + pat[1] + ': No such file or directory');
      walk(r.n, r.parts, function (parts, f) {
        var ls = f.lines || [[f.link]]; ls.forEach(function (l) { if (re.test(l[0]) || (l === ls[0] && re.test(parts[parts.length - 1]))) { n++; var rel = parts.slice(r.parts.length).join('/') || parts[parts.length - 1]; push(line([[rel, 'tm-dir'], [':', 'tm-dim'], [l[0], '']])); } });
      });
      if (!n) say('(no matches)', 'tm-dim');
    },
    find: function (a) {
      var ni = a.indexOf('-name'), pat = ni >= 0 ? a[ni + 1] : null, rest = a.filter(function (x, i) { return x[0] !== '-' && i !== ni + 1; }), start = rest[0] || '.', r = resolve(start);
      if (!r.n) return err("find: '" + start + "': No such file or directory");
      var re = null;
      if (pat) { var esc = pat.split('*').map(function (t) { return t.replace(/[.+^$(){}|\[\]\\?]/g, function (c) { return c === '?' ? '.' : '\\' + c; }); }).join('.*'); re = new RegExp('^' + esc + '$', 'i'); }
      (function walkFind(nd, parts) {
        var base = parts[parts.length - 1] || '', rel = parts.slice(r.parts.length).join('/'), shownPath = rel ? (start === '.' ? './' : start.replace(/\/$/, '') + '/') + rel : start;
        if (!re || (parts.length > r.parts.length && re.test(base))) push(line([[shownPath, nd.d ? 'tm-dir' : '']]));
        if (nd.d) Object.keys(nd.d).sort().forEach(function (k) { walkFind(nd.d[k], parts.concat(k)); });
      })(r.n, r.parts);
    },
    file: function (a) {
      if (!a.length) return err('Usage: file <name>');
      a.forEach(function (p) { var r = resolve(p); if (!r.n) return err(p + ': cannot open (No such file or directory)'); say(p + ': ' + (r.n.d ? 'directory' : r.n.link ? 'PDF document' : 'ASCII text')); });
    },
    'xdg-open': function (a) { if (!a.length) return err('xdg-open: no file given'); return CMDS.cat(a); },
    touch: function () { err("touch: cannot touch: Read-only file system"); },
    mkdir: function () { err("mkdir: cannot create directory: Read-only file system"); },
    rm: function () { err("rm: cannot remove: Read-only file system"); }
  };
  var ALIAS = { ll: 'ls -l', dir: 'ls' };

  function run(text) {
    var raw = text.trim(); if (!raw) return Promise.resolve();
    var parts = raw.split(/\s+/), cmd = parts[0];
    if (ALIAS[cmd]) { var ap = ALIAS[cmd].split(/\s+/); cmd = ap[0]; parts = ap.concat(parts.slice(1)); } else parts[0] = cmd;
    if (cmd !== 'clear') push(line([['deepak@portfolio', 'tm-user'], [':', 'tm-dim'], [shown(cwd), 'tm-path'], ['$ ', 'tm-dim'], [raw, '']]));
    var fileCmd = resolve(cmd.replace(/^\.\//, ''));  // typing a file name runs it: resume.pdf downloads
    if (!CMDS[cmd] && fileCmd.n && fileCmd.n.link && /^(\.\/)?[^/]+$/.test(cmd)) { download(fileCmd.n.link, cmd.replace(/^\.\//, '')); return Promise.resolve(); }
    if (!CMDS[cmd] && fileCmd.n && fileCmd.n.f && /^\.\//.test(cmd)) { err('bash: ' + cmd + ': Permission denied'); return Promise.resolve(); }
    if (!CMDS[cmd]) {
      say('bash: ' + parts[0] + ': command not found', 'tm-err');
      var near = Object.keys(CMDS).filter(function (c) { return lev(c, cmd.toLowerCase()) <= (cmd.length > 4 ? 2 : 1); });
      didYouMean(cmd, near); if (!near.length && !suggest(cmd).length) say('Type help to see the commands.', 'tm-dim');
      return Promise.resolve();
    }
    return Promise.resolve(CMDS[cmd](parts.slice(1)));
  }
  function exec(text, typed) {
    queue = queue.then(function () {
      busy = true; root.classList.add('busy'); var pre = Promise.resolve();
      if (typed && !reduce) { input.value = ''; pre = (function () { var p = Promise.resolve(); text.split('').forEach(function (ch) { p = p.then(function () { input.value += ch; return sleep(42); }); }); return p.then(function () { return sleep(200); }); })(); }
      return pre.then(function () { input.value = ''; return run(text); }).then(function () { busy = false; root.classList.remove('busy'); renderChips(); }, function () { busy = false; root.classList.remove('busy'); renderChips(); });
    });
    return queue;
  }

  chips.addEventListener('click', function (e) { var b = e.target.closest('button[data-cmd]'); if (!b || busy) return; hist.push(b.dataset.cmd); hi = hist.length; exec(b.dataset.cmd, true); });
  root.querySelector('.tm-form').addEventListener('submit', function (e) { e.preventDefault(); if (busy) return; var v = input.value; if (!v.trim()) return; hist.push(v.trim()); hi = hist.length; input.value = ''; exec(v, false); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp') { if (hi > 0) input.value = hist[--hi] || ''; e.preventDefault(); }
    else if (e.key === 'ArrowDown') { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ''; e.preventDefault(); }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); CMDS.clear(); }
    else if (e.key === 'Tab') {
      e.preventDefault(); var v = input.value, m = v.match(/^(\S*)$/);
      if (m) { var c = Object.keys(CMDS).filter(function (x) { return m[1] && x.indexOf(m[1]) === 0; }); if (c.length === 1) input.value = c[0] + ' '; return; }
      var w = v.match(/^(.*\s)(\S*)$/); if (!w) return; var slash = w[2].lastIndexOf('/'), dirPart = slash >= 0 ? w[2].slice(0, slash + 1) : '', base = w[2].slice(slash + 1), r = resolve(dirPart || '.');
      if (!r.n || !r.n.d) return; var c2 = Object.keys(r.n.d).filter(function (x) { return x.indexOf(base) === 0; });
      if (c2.length === 1) input.value = w[1] + dirPart + c2[0] + (r.n.d[c2[0]].d ? '/' : ' ');
    }
  });
  body.addEventListener('click', function () { if (window.getSelection().toString() === '') input.focus({ preventScroll: true }); });

  function renderChips() {
    var n = node(cwd), list = [['skills', 'skills']];
    if (!cwd.length) list.push(['ls', 'ls'], ['cd skills', 'cd skills'], ['cat about', 'cat about'], ['xdg-open resume.pdf', 'xdg-open resume.pdf'], ['pwd', 'pwd']);
    else if (cwd.length === 1 && cwd[0] === 'skills') { list.push(['ls', 'ls'], ['cd devops', 'cd devops'], ['cd ml-ai', 'cd ml-ai'], ['cd genai-agentic', 'cd genai-agentic'], ['cd ..', 'cd ..']); }
    else if (n && n.d) { var f = Object.keys(n.d).filter(function (k) { return n.d[k].f; }); list.push(['ls', 'ls']); f.slice(0, 2).forEach(function (k) { list.push(['cat ' + k, 'cat ' + k]); }); list.push(['cd ..', 'cd ..'], ['pwd', 'pwd']); }
    list.push(['clear', 'clear']);
    chips.textContent = ''; chips.appendChild(el('span', 'tm-lbl', 'suggested'));
    list.forEach(function (c) { var b = el('button', '', c[0]); b.type = 'button'; b.dataset.cmd = c[1]; chips.appendChild(b); });
  }
  renderChips();
  var started = false;
  function start() { if (started) return; started = true; exec('ls', true); }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); start(); } }, { threshold: 0.35 }); io.observe(root); } else start();
})();
