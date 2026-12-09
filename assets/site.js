(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EMAIL = 'shubhamsjbh@gmail.com';

  function toast(msg) {
    const t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 1800);
  }

  /* ---------- scroll progress + cursor glow + spotlight ---------- */
  const bar = $('#progress');
  addEventListener('scroll', () => {
    const h = document.documentElement;
    if (bar) bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100 + '%';
  }, { passive: true });

  const glow = $('#glow');
  addEventListener('pointermove', e => {
    if (glow) { document.body.classList.add('has-glow'); glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }
    const c = e.target.closest && e.target.closest('.spot');
    if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }
  }, { passive: true });

  /* ---------- preloader (home, once per session) ---------- */
  const pl = $('#preloader');
  if (pl) {
    if (sessionStorage.getItem('pl') || reduce) { pl.remove(); }
    else {
      sessionStorage.setItem('pl', '1');
      const num = $('.pl-num', pl), fill = $('.pl-bar i', pl);
      const lines = ['loading models…', 'warming up the agent…', 'connecting the data…', 'ready.'];
      const ln = $('.pl-line', pl);
      let n = 0;
      const tick = setInterval(() => {
        n += Math.ceil(Math.random() * 9);
        if (n >= 100) { n = 100; clearInterval(tick); setTimeout(() => { pl.classList.add('done'); setTimeout(() => pl.remove(), 900); }, 250); }
        num.textContent = n; fill.style.width = n + '%';
        ln.textContent = lines[Math.min(3, Math.floor(n / 28))];
      }, 45);
    }
  }

  /* ---------- count-up ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.count), suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = to + suf; return; }
    const t0 = performance.now(), d = 1400;
    (function f(t) { const p = Math.min(1, (t - t0) / d), v = Math.round(to * (1 - Math.pow(1 - p, 3))); el.textContent = v + suf; if (p < 1) requestAnimationFrame(f); })(t0);
  }), { threshold: .5 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- live Mumbai clock ---------- */
  const clk = $('#clock');
  if (clk) { const u = () => clk.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) + ' IST'; u(); setInterval(u, 15000); }

  /* ---------- site-wide network canvas ---------- */
  const cv = $('#net');
  if (cv && !reduce && cv.parentElement === document.body) {
    const ctx = cv.getContext('2d');
    let W, H, pts = [], mouse = { x: -999, y: -999 };
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(110, Math.floor(W * H / 14000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
    };
    size(); addEventListener('resize', size);
    addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    addEventListener('pointerdown', e => { for (const p of pts) { const dx = p.x - e.clientX, dy = p.y - e.clientY, d = Math.hypot(dx, dy); if (d < 220 && d > 0) { p.vx += dx / d * 3; p.vy += dy / d * 3; } } });
    (function draw() {
      requestAnimationFrame(draw); if (document.hidden) return;
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) {
        p.vx *= .985; p.vy *= .985;
        if (Math.abs(p.vx) < .12) p.vx += (Math.random() - .5) * .02;
        if (Math.abs(p.vy) < .12) p.vy += (Math.random() - .5) * .02;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 140 && d > 0) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; }
      }
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let k = i + 1; k < pts.length; k++) {
          const b = pts[k], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 120) { ctx.strokeStyle = `rgba(255,255,255,${.12 * (1 - d / 120)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (dm < 170) { ctx.strokeStyle = `rgba(255,107,43,${.6 * (1 - dm / 170)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
        ctx.fillStyle = dm < 170 ? '#FF6B2B' : 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(a.x, a.y, 2, 0, 7); ctx.fill();
      }
    })();
  }

    if (cv && !reduce && cv.parentElement !== document.body) {
    const ctx = cv.getContext('2d'); let W, H, pts = [], mouse = { x: -999, y: -999 };
    const size = () => { const r = cv.parentElement.getBoundingClientRect(); W = cv.width = r.width; H = cv.height = r.height; const n = Math.min(90, Math.floor(W * H / 14000)); pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 })); };
    size(); addEventListener('resize', size);
    cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    cv.parentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(cv);
    (function draw() {
      requestAnimationFrame(draw); if (!vis) return;
      ctx.clearRect(0, 0, W, H);
      const dark = document.documentElement.classList.contains('dark');
      const base = dark ? '255,255,255' : '24,24,27';
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 140) { p.x -= dx / d * 1.2; p.y -= dy / d * 1.2; }
      }
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let k = i + 1; k < pts.length; k++) {
          const b = pts[k], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 120) { ctx.strokeStyle = `rgba(${base},${.12 * (1 - d / 120)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (dm < 170) { ctx.strokeStyle = `rgba(255,107,43,${.6 * (1 - dm / 170)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
        ctx.fillStyle = dm < 170 ? '#FF6B2B' : `rgba(${base},.35)`; ctx.beginPath(); ctx.arc(a.x, a.y, 2, 0, 7); ctx.fill();
      }
    })();
  }

  /* ---------- interactive build-flow ---------- */
  const flow = $('#flow');
  if (flow) {
    const info = {
      data: ['01 · Data', 'Raw inputs come first: spreadsheets, operational exports, emails and APIs. At DHL and Kaizen this meant automating reports with Excel/VBA and Apps Script so the data arrived clean and on time.', 'SQL · Pandas · Apps Script · Excel/VBA'],
      model: ['02 · Model', 'Features are engineered and models trained and evaluated. The City House Price Prediction project follows this path with preprocessing, feature engineering and a regression model in Scikit-learn.', 'Scikit-learn · PyTorch · TensorFlow · OpenCV'],
      agent: ['03 · Agent', 'LLMs get tools and context. The AI Email Automation Agent uses LangChain with the Gmail API to classify, prioritize and draft replies.', 'LangChain · LlamaIndex · RAG · Prompt engineering'],
      ship: ['04 · Ship', 'Wrap it in an API, containerise it and put it where people can use it, then track the result on a live dashboard.', 'FastAPI · Flask · Docker · AWS · Looker Studio']
    };
    const nodes = $$('.flow-node', flow), t = $('#flow-t'), d = $('#flow-d'), s = $('#flow-s');
    const pick = k => { nodes.forEach(n => n.classList.toggle('on', n.dataset.k === k)); t.textContent = info[k][0]; d.textContent = info[k][1]; s.textContent = info[k][2]; };
    nodes.forEach(n => n.addEventListener('click', () => pick(n.dataset.k)));
    let auto = 0, ks = Object.keys(info);
    const loop = setInterval(() => { if (flow.dataset.touched) return clearInterval(loop); pick(ks[auto++ % 4]); }, 3200);
    flow.addEventListener('click', () => flow.dataset.touched = 1);
    pick('data');
  }

  /* ---------- email triage demo (simulated) ---------- */
  const tri = $('#triage');
  if (tri) {
    const mails = [
      { from: 'Priya · Finance', subj: 'Invoice #4821 overdue, escalating today', body: 'Hi, this invoice is now 12 days overdue. Please confirm payment by EOD or we escalate to the vendor manager.', cls: 'Billing', pri: 'High', why: 'Mentions overdue payment and a same-day deadline.', draft: 'Hi Priya, thanks for flagging this. I\'m checking the payment status now and will confirm by end of day today.' },
      { from: 'Rahul · Recruiter', subj: 'Interview slot for AI Engineer role', body: 'We would like to schedule a 30 minute call this week. Could you share your availability?', cls: 'Recruiting', pri: 'High', why: 'Time-bound request from a recruiter that needs a reply.', draft: 'Hi Rahul, thank you for reaching out. I\'m available on Thursday or Friday afternoon. Please let me know what suits you.' },
      { from: 'Newsletter · DataWeekly', subj: 'This week in machine learning', body: 'Top stories: new open-source models, a guide to RAG evaluation, and more.', cls: 'Newsletter', pri: 'Low', why: 'Bulk sender, no action requested.', draft: 'No reply needed. Archived to Reading list.' },
      { from: 'Anita · Team lead', subj: 'Can you share the weekly KPI dashboard?', body: 'Could you send the latest KPI dashboard link before tomorrow\'s review?', cls: 'Request', pri: 'Medium', why: 'Direct request from a team lead with a soft deadline.', draft: 'Hi Anita, here is the latest dashboard link. Happy to walk through it before the review.' }
    ];
    const list = $('#mail-list'), out = $('#mail-out');
    list.innerHTML = mails.map((m, i) => `<button class="mail w-full text-left rounded-xl p-3" data-i="${i}"><p class="text-xs text-zinc-500">${m.from}</p><p class="text-sm font-medium">${m.subj}</p></button>`).join('');
    const run = i => {
      const m = mails[i];
      $$('.mail', list).forEach((b, k) => b.classList.toggle('on', k === i));
      out.innerHTML = `<div class="scan run rounded-xl border border-zinc-700/40 p-4 mb-4"><p class="text-xs text-zinc-500 mb-1">${m.from}</p><p class="font-medium mb-2">${m.subj}</p><p class="text-sm text-zinc-500">${m.body}</p></div>
        <div class="space-y-3 text-sm">
          <div class="step-row flex gap-3"><span class="text-accent">1</span><span>Classifying… <b class="r1"></b></span></div>
          <div class="step-row flex gap-3"><span class="text-accent">2</span><span>Prioritizing… <b class="r2"></b> <i class="text-zinc-500 not-italic r2w"></i></span></div>
          <div class="step-row flex gap-3"><span class="text-accent">3</span><span>Drafting reply…<span class="block mt-2 p-3 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 r3"></span></span></div>
        </div>`;
      const rows = $$('.step-row', out), scan = $('.scan', out);
      const go = (k, f) => setTimeout(() => { rows[k].classList.add('show'); f(); }, reduce ? 0 : 500 + k * 750);
      go(0, () => $('.r1', out).textContent = m.cls);
      go(1, () => { $('.r2', out).textContent = m.pri; $('.r2w', out).textContent = '· ' + m.why; });
      go(2, () => { $('.r3', out).textContent = m.draft; scan.classList.remove('run'); });
    };
    $$('.mail', list).forEach(b => b.addEventListener('click', () => run(+b.dataset.i)));
    run(0);
  }

  /* ---------- copy email ---------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => { navigator.clipboard && navigator.clipboard.writeText(b.dataset.copy); toast('Copied ' + b.dataset.copy); }));

  /* ---------- command palette ---------- */
  const pal = $('#pal');
  if (pal) {
    const input = $('input', pal), out = $('.out', pal);
    const actions = [
      { t: 'Go to Home', s: 'page', f: () => location.href = 'index.html' },
      { t: 'Go to About', s: 'page', f: () => location.href = 'about.html' },
      { t: 'Go to Experience', s: 'page', f: () => location.href = 'experience.html' },
      { t: 'Go to Projects', s: 'page', f: () => location.href = 'projects.html' },
      { t: 'Email Agent case study', s: 'project', f: () => location.href = 'project-email-agent.html' },
      { t: 'Gesture Control case study', s: 'project', f: () => location.href = 'project-gesture-control.html' },
      { t: 'House Price Prediction case study', s: 'project', f: () => location.href = 'project-house-price-prediction.html' },
      { t: 'Go to Contact', s: 'page', f: () => location.href = 'contact.html' },
      { t: 'Download resume', s: 'action', f: () => { const a = document.createElement('a'); a.href = 'Shubham_Jadhav_Resume.pdf'; a.download = ''; a.click(); } },
      { t: 'Copy email address', s: 'action', f: () => { navigator.clipboard && navigator.clipboard.writeText(EMAIL); toast('Copied ' + EMAIL); } },
      { t: 'Open LinkedIn', s: 'link', f: () => open('https://www.linkedin.com/in/shubham-jadhav-b82096281', '_blank', 'noopener') }
    ];
    const kb = [
      [/skill|stack|tech|tool|know/, '<b>Skills</b>\nLanguages: Python, R, Java, JavaScript, SQL, Apps Script\nLibraries: Pandas, NumPy, Scikit-learn, PyTorch, TensorFlow, OpenCV, PySpark\nGenAI: LangChain, LlamaIndex, RAG, Prompt Engineering, Hugging Face\nCloud: AWS, GCP, Azure AI, Docker, Kubernetes'],
      [/experience|work|job|career|kaizen|dhl/, '<b>Experience</b>\nKaizen Partners, Data Analyst (Dec 2025 – Oct 2026): automated 10+ workflows (−30% manual effort), built 3 Looker Studio dashboards.\nDHL Express, Data Analyst & Operations Coordinator (Oct 2024 – Nov 2025): automated reports (+30% efficiency), Excel/VBA (−50% manual workload), 7 monthly KPI reports.'],
      [/project|build|built|portfolio/, '<b>Projects</b>\n1. AI Email Automation Agent (LangChain, Gmail API)\n2. Vision-Based Gesture Control Interface (OpenCV)\n3. City House Price Prediction (Scikit-learn)'],
      [/email|agent|langchain|gmail/, '<b>AI Email Automation Agent</b>\nClassifies incoming emails, prioritizes them and drafts context-aware replies using LangChain with the Gmail API.'],
      [/gesture|vision|opencv|camera|webcam/, '<b>Gesture Control</b>\nReal-time webcam hand-gesture detection that translates gestures into system commands, built with Python and OpenCV.'],
      [/house|price|predict|regression|scikit/, '<b>House Price Prediction</b>\nRegression model on historical housing data using location, area, age and amenities, built with Python and Scikit-learn.'],
      [/educat|degree|college|study|cgpa|univers/, '<b>Education</b>\nBE Computer Science Engineering (AI & ML), Smt Indira Gandhi College of Engineering (MU), 2024, CGPA 7.8.'],
      [/certif|course|udemy|anudip/, '<b>Certifications</b>\nThe Complete Python Bootcamp (Udemy)\nPython, SQL and Business Communication (Anudip Foundation)'],
      [/contact|reach|hire|phone|mail|linkedin|talk/, `<b>Contact</b>\n${EMAIL}\n+91 81088 19464\nlinkedin.com/in/shubham-jadhav-b82096281\nBhandup (W), Mumbai`],
      [/where|locat|live|mumbai|based/, 'Based in Bhandup (W), Mumbai, India.'],
      [/language|speak|marathi|hindi/, 'English, Marathi, Hindi and Russian (beginner).'],
      [/hobby|hobbies|interest|music|tabla|cricket/, 'Tabla, Harmonium and Cricket.'],
      [/who|about|yourself|shubham/, 'Shubham Jadhav is an AI/ML Engineer & AI Developer from Mumbai. BE in CS (AI & ML). Builds LLM agents, computer vision apps and ML models, with a background in data analytics and automation.']
    ];
    let sel = 0, shown = [];
    const render = q => {
      const ql = q.trim().toLowerCase();
      shown = actions.filter(a => !ql || a.t.toLowerCase().includes(ql));
      sel = 0;
      let html = '';
      if (ql.length > 2) {
        const hit = kb.find(([re]) => re.test(ql));
        html += `<div class="ans">${hit ? hit[1] : 'I only know what\'s on the resume. Try: skills, experience, projects, education, contact.'}</div>`;
      } else if (!ql) html += '<div class="ans" style="color:#71717a">Type a command, or ask a question like “what are his skills?”</div>';
      html += shown.map((a, i) => `<button class="item ${i === 0 ? 'sel' : ''}" data-i="${i}"><span>${a.t}</span><small>${a.s}</small></button>`).join('');
      out.innerHTML = html;
    };
    const mark = () => $$('.item', out).forEach((b, i) => b.classList.toggle('sel', i === sel));
    const run = i => { const a = shown[i]; if (a) { close(); a.f(); } };
    const open_ = () => { pal.classList.add('open'); input.value = ''; render(''); setTimeout(() => input.focus(), 30); };
    const close = () => pal.classList.remove('open');
    addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.classList.contains('open') ? close() : open_(); }
      else if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !pal.classList.contains('open')) { e.preventDefault(); open_(); }
      else if (pal.classList.contains('open')) {
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); mark(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
        else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
      }
    });
    input.addEventListener('input', () => render(input.value));
    out.addEventListener('click', e => { const b = e.target.closest('.item'); if (b) run(+b.dataset.i); });
    pal.addEventListener('click', e => { if (e.target === pal) close(); });
    $$('[data-open-pal]').forEach(b => b.addEventListener('click', open_));
  }
})();
