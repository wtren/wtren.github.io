/* =====================================================================
   Weitong Ren — Academic homepage
   All visible content comes from window.SITE (assets/js/data.js).
   ===================================================================== */
(function () {
  'use strict';

  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const icon = (id, cls = '') => `<svg class="${cls}"><use href="#i-${id}"/></svg>`;
  const doiUrl = (doi) => 'https://doi.org/' + encodeURI(doi);
  const external = 'target="_blank" rel="noopener noreferrer"';

  /* ---------------------------------------------------------------
     Theme
  --------------------------------------------------------------- */
  const themeToggle = $('#themeToggle');
  const savedTheme = localStorage.getItem('wr-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = savedTheme || (prefersDark ? 'dark' : 'light');
  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('wr-theme', next);
    drawNetwork(); // recolor particles for the new theme
  });

  /* ---------------------------------------------------------------
     Mobile nav
  --------------------------------------------------------------- */
  const menuBtn = $('#menuBtn');
  const nav = $('#nav');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }));

  /* ---------------------------------------------------------------
     Hero
  --------------------------------------------------------------- */
  const p = S.profile;
  $('#heroRole').innerHTML = `${esc(p.role)} <span>@ ${esc(p.affiliation)}</span>`;
  $('#heroTagline').textContent = p.tagline;
  $('#nowCardText').textContent = `${p.role} · ${p.affiliation}`;
  $('#heroOrcid').href = S.links.orcid;

  $('#heroStats').innerHTML = S.stats.map(s => `
    <div class="stat-card reveal">
      <span class="stat-value">${esc(s.value)}</span>
      <span class="stat-label">${esc(s.label)}</span>
      <span class="stat-sub">${esc(s.sub)}</span>
    </div>`).join('');

  const social = [
    { label: 'Google Scholar', text: 'GS', url: S.links.googleScholar },
    { label: 'ResearchGate', text: 'RG', url: S.links.researchgate },
    { label: 'ORCID', text: 'iD', url: S.links.orcid },
  ];
  if (S.links.github) social.push({ label: 'GitHub', text: 'GH', url: S.links.github });
  if (p.email) social.push({ label: 'Email', html: icon('mail'), url: 'mailto:' + p.email });
  $('#heroSocial').innerHTML = social.map((s, i) => `
      ${i === 3 ? '<span class="social-sep"></span>' : ''}
      <a class="social-link" href="${esc(s.url)}" ${s.url.startsWith('http') ? external : ''}
         title="${esc(s.label)}" aria-label="${esc(s.label)}">${s.html || esc(s.text)}</a>`).join('')
    + `<span class="social-sep"></span><span class="social-note">Verified profiles ↗</span>`;

  /* ---------------------------------------------------------------
     About
  --------------------------------------------------------------- */
  $('#aboutCopy').innerHTML = `
    <p>${esc(p.intro)}</p>
    <p>${esc(p.introExtra)}</p>
    <p>My research sits at the boundary between physics-based modelling and machine learning: using simulation to explain mechanisms, and using AI-derived structural information to ask questions that were previously out of reach.</p>
    <div class="about-tags">
      ${['Molecular Dynamics', 'Coarse-Grained Models', 'AlphaFold2', 'Free-Energy Landscapes',
         'Phase Separation', 'Allostery', 'Protein Language Models', 'Enhanced Sampling']
        .map(t => `<span>${esc(t)}</span>`).join('')}
    </div>`;

  const facts = [
    { k: 'Current', v: `${p.role}, ${p.affiliation}`, ic: 'briefcase' },
    { k: 'Based in', v: p.location, ic: 'pin' },
    { k: 'Previously', v: 'RIKEN (Japan) · Wenzhou Institute, UCAS', ic: 'globe' },
    { k: 'Active since', v: '2015 – present', ic: 'calendar' },
    { k: 'ORCID', v: p.orcid, ic: 'check' },
  ];
  $('#factList').innerHTML = facts.map(f => `
    <li>${icon(f.ic)}<span class="fk">${esc(f.k)}</span><span class="fv">${esc(f.v)}</span></li>`).join('');
  $('#factQuote').textContent = S.metricsNote;

  /* ---------------------------------------------------------------
     Research interests
  --------------------------------------------------------------- */
  $('#interestGrid').innerHTML = S.interests.map(it => `
    <article class="interest-card reveal">
      <div class="interest-top">
        <span class="interest-icon">${icon(it.icon)}</span>
        <span class="interest-no">${esc(it.no)}</span>
      </div>
      <h3>${esc(it.title)}</h3>
      <p>${esc(it.desc)}</p>
      <div class="interest-tags">${it.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
    </article>`).join('');

  /* ---------------------------------------------------------------
     Publications
  --------------------------------------------------------------- */
  const pubs = S.publications;
  const allTopics = [...new Set(pubs.flatMap(x => x.topics))]
    .sort((a, b) => pubs.filter(x => x.topics.includes(b)).length - pubs.filter(x => x.topics.includes(a)).length);

  const pubYears = pubs.map(x => x.year).filter(Boolean);
  const pubRange = pubYears.length ? `${Math.min(...pubYears)}–${Math.max(...pubYears)}` : '';
  $('#pubSubtitle').innerHTML = `${pubs.length} works indexed on ORCID (${pubRange}). ${esc(S.featuredNote)}`;

  // Featured cards
  const featured = pubs.filter(x => x.featured).slice(0, 4);
  $('#featuredGrid').innerHTML = featured.map((x, i) => `
    <a class="featured-card reveal" href="${x.doi ? esc(doiUrl(x.doi)) : '#'}" ${x.doi ? external : ''}>
      <span class="fn">0${i + 1} / Selected</span>
      <h3>${esc(x.title)}</h3>
      <span class="featured-meta">${esc(x.journal || 'Preprint')} <i class="dot"></i> ${x.year}</span>
    </a>`).join('');

  // Topic filter chips
  $('#topicFilters').innerHTML = `<button class="filter-chip is-active" data-topic="all">All topics</button>`
    + allTopics.map(t => `<button class="filter-chip" data-topic="${esc(t)}">${esc(t)}</button>`).join('');

  let state = { q: '', type: 'all', topic: 'all' };

  function authorsHtml(list) {
    return list.map(a => /^(weitong\s*ren|wei[\s-]?tong\s*ren)$/i.test(a.trim())
      ? `<span class="self">${esc(a)}</span>` : esc(a)).join(', ');
  }

  function itemHtml(x) {
    const badges = [
      `<span class="badge badge-${x.type}">${x.type === 'preprint' ? 'Preprint' : 'Article'}</span>`,
      x.firstAuthor ? `<span class="badge badge-first">1st author</span>` : '',
      x.featured ? `<span class="badge badge-featured">${icon('spark')} Featured</span>` : '',
    ].filter(Boolean).join('');
    const link = x.doi ? esc(doiUrl(x.doi)) : null;
    return `
      <article class="pub-item">
        <div class="pub-badges">${badges}</div>
        <div>
          <h3 class="pub-title">${link
            ? `<a href="${link}" ${external}>${esc(x.title)}${icon('arrow-up-right')}</a>`
            : esc(x.title)}</h3>
          <p class="pub-authors">${authorsHtml(x.authors)}</p>
          <div class="pub-meta">
            ${x.journal ? `<span class="pub-journal">${esc(x.journal)}</span><span class="sep">•</span>` : ''}
            <span>${x.year}</span>
            ${x.doi ? `<span class="sep">•</span><a class="doi-link" href="${link}" ${external}>doi:${esc(x.doi)}</a>` : ''}
          </div>
          ${x.topics.length ? `<div class="pub-topics">${x.topics.map(t => `<span class="topic-tag">${esc(t)}</span>`).join('')}</div>` : ''}
        </div>
      </article>`;
  }

  function matches(x) {
    if (state.type !== 'all' && x.type !== state.type) return false;
    if (state.topic !== 'all' && !x.topics.includes(state.topic)) return false;
    if (!state.q) return true;
    const hay = [x.title, x.journal, x.doi, x.year, ...x.authors, ...x.topics].join(' ').toLowerCase();
    return state.q.toLowerCase().split(/\s+/).every(term => hay.includes(term));
  }

  function renderPubs() {
    const list = pubs.filter(matches);
    // pubs are pre-sorted by year (descending), so a Map preserves the order
    const byYear = new Map();
    list.forEach(x => { if (!byYear.has(x.year)) byYear.set(x.year, []); byYear.get(x.year).push(x); });

    $('#pubList').innerHTML = [...byYear.entries()].map(([year, items]) => `
      <div class="pub-year-group">
        <div class="year-heading"><span>${year}</span><i></i><small>${items.length} ${items.length === 1 ? 'work' : 'works'}</small></div>
        ${items.map(itemHtml).join('')}
      </div>`).join('');

    const bits = [];
    if (state.type !== 'all') bits.push(state.type === 'preprint' ? 'preprints' : 'journal articles');
    if (state.topic !== 'all') bits.push(esc(state.topic));
    if (state.q) bits.push(`“${esc(state.q)}”`);
    $('#resultCount').textContent = `Showing ${list.length} of ${pubs.length} publications${bits.length ? ' · ' + bits.join(' · ') : ''}`;
    $('#emptyState').hidden = list.length > 0;
  }

  $('#pubSearch').addEventListener('input', e => { state.q = e.target.value.trim(); renderPubs(); });
  $('#typeFilters').addEventListener('click', e => {
    const b = e.target.closest('[data-type]'); if (!b) return;
    $$('#typeFilters .filter-chip').forEach(c => c.classList.toggle('is-active', c === b));
    state.type = b.dataset.type; renderPubs();
  });
  $('#topicFilters').addEventListener('click', e => {
    const b = e.target.closest('[data-topic]'); if (!b) return;
    $$('#topicFilters .filter-chip').forEach(c => c.classList.toggle('is-active', c === b));
    state.topic = b.dataset.topic; renderPubs();
  });
  $('#resetFilters').addEventListener('click', () => {
    state = { q: '', type: 'all', topic: 'all' };
    $('#pubSearch').value = '';
    $$('#typeFilters .filter-chip').forEach(c => c.classList.toggle('is-active', c.dataset.type === 'all'));
    $$('#topicFilters .filter-chip').forEach(c => c.classList.toggle('is-active', c.dataset.topic === 'all'));
    renderPubs();
  });
  renderPubs();

  /* ---------------------------------------------------------------
     Experience timeline
  --------------------------------------------------------------- */
  $('#timeline').innerHTML = S.appointments.map(a => `
    <div class="tl-item reveal ${a.current ? 'current' : ''}">
      <span class="tl-dot"></span>
      <div class="tl-card">
        <div class="tl-top">
          <span class="tl-role">${esc(a.role)}</span>
          <span class="tl-period">${esc(a.start)} – ${esc(a.end)}</span>
        </div>
        <div class="tl-org">${icon('briefcase')} ${esc(a.org)} · ${esc(a.place)}</div>
        <p class="tl-desc">${esc(a.desc)}</p>
      </div>
    </div>`).join('');

  /* ---------------------------------------------------------------
     Education & Funding — render real entries, or a wired-up placeholder
  --------------------------------------------------------------- */
  function entryCard(e, kind) {
    const title = e.degree || e.name || e.title || 'Untitled entry';
    const org = e.org || e.funder || e.institution || '';
    const period = e.period || [e.start, e.end].filter(Boolean).join(' – ');
    const extra = [e.field, e.grantNo && 'Grant ' + e.grantNo, e.amount, e.role].filter(Boolean).join(' · ');
    const note = e.note || e.desc || '';
    return `
      <article class="entry-card reveal">
        ${period ? `<span class="entry-period">${esc(period)}</span>` : ''}
        <h3>${esc(title)}</h3>
        ${org ? `<div class="entry-org">${esc(org)}${e.place ? ' · ' + esc(e.place) : ''}</div>` : ''}
        ${extra ? `<div class="entry-extra">${esc(extra)}</div>` : ''}
        ${note ? `<p>${esc(note)}</p>` : ''}
      </article>`;
  }

  function sectionContent(entries, kind) {
    if (entries && entries.length) {
      return `<div class="entry-grid">${entries.map(e => entryCard(e, kind)).join('')}</div>`;
    }
    const cards = kind === 'education' ? [
      { icon: 'graduation', title: 'Doctoral degree', desc: 'Degree, institution, advisor and thesis topic.' },
      { icon: 'graduation', title: 'Earlier degrees', desc: 'B.Sc. / M.Sc. — institution, field and year.' },
      { icon: 'award', title: 'Training & schools', desc: 'Summer schools, workshops and visiting positions.' },
    ] : [
      { icon: 'award', title: 'Principal grants', desc: 'Funder, project title, grant number and amount.' },
      { icon: 'award', title: 'Project period', desc: 'Start / end dates and role (PI or Co-I).' },
      { icon: 'award', title: 'Fellowships & awards', desc: 'Fellowships, travel grants and honours.' },
    ];
    const example = kind === 'education'
      ? '{ degree: "Ph.D. in Physics", org: "...", start: "2015", end: "2020", note: "Advisor: ..." }'
      : '{ name: "NSFC General Program", funder: "NSFC", grantNo: "...", start: "2025", end: "2028" }';
    return `
      <div class="placeholder-grid">
        ${cards.map(c => `
          <div class="placeholder-card reveal">
            <span class="placeholder-icon">${icon(c.icon)}</span>
            <span class="coming-soon">Coming soon</span>
            <h3>${esc(c.title)}</h3>
            <p>${esc(c.desc)}</p>
          </div>`).join('')}
      </div>
      <div class="placeholder-hint">
        ${icon('plus')}
        <span>To fill this section, add objects to the <code>${kind}</code> array in
        <code>assets/js/data.js</code> and refresh — the cards above are replaced automatically.
        Example: <code>${esc(example)}</code></span>
      </div>`;
  }
  $('#educationContent').innerHTML = sectionContent(S.education, 'education');
  $('#fundingContent').innerHTML = sectionContent(S.funding, 'funding');

  /* ---------------------------------------------------------------
     Profiles
  --------------------------------------------------------------- */
  const citations = (S.stats.find(s => /citation/i.test(s.label)) || {}).value || '—';
  const hindex = (S.stats.find(s => /h-index/i.test(s.label)) || {}).value || '—';
  const profiles = [
    {
      logo: 'GS', cls: 'logo-scholar', name: 'Google Scholar',
      desc: 'Full citation record, co-author network and up-to-date metrics for all publications.',
      stat: `<strong>${esc(citations)}</strong> citations · <strong>${esc(hindex)}</strong> h-index`,
      url: S.links.googleScholar,
    },
    {
      logo: 'RG', cls: 'logo-rg', name: 'ResearchGate',
      desc: 'Publications, full texts, reads and the computational biophysics skill profile.',
      stat: 'Publications · full texts · reads',
      url: S.links.researchgate,
    },
    {
      logo: 'iD', cls: 'logo-orcid', name: 'ORCID',
      desc: 'The authoritative, persistent identifier linking all my works and appointments.',
      stat: `<strong>${pubs.length}</strong> works · <strong>${S.appointments.length}</strong> appointments · ${esc(p.orcid)}`,
      url: S.links.orcid,
    },
  ];
  $('#profileGrid').innerHTML = profiles.map(x => `
    <a class="profile-card reveal" href="${esc(x.url)}" ${external}>
      <span class="profile-logo ${x.cls}">${esc(x.logo)}</span>
      <h3>${esc(x.name)}</h3>
      <p>${esc(x.desc)}</p>
      <span class="profile-stat">${x.stat}</span>
      <span class="profile-go">Visit profile ${icon('arrow-up-right')}</span>
    </a>`).join('');

  $('#sourceNote').innerHTML = `<strong>Data provenance.</strong> Publication metadata, appointments and DOIs are synced from the
    ORCID public record <a class="doi-link" href="${esc(S.links.orcid)}" ${external}>${esc(p.orcid)}</a> on ${esc(S.lastSynced)}.
    Citation metrics are a Google Scholar snapshot and change over time — update <code>stats</code> in
    <code>assets/js/data.js</code>. Re-run <code>python3 scripts/sync_orcid.py</code> to refresh the works list.`;

  /* ---------------------------------------------------------------
     Footer
  --------------------------------------------------------------- */
  const year = (S.lastSynced || '').slice(0, 4) || String(new Date().getFullYear());
  $('#footerSub').textContent = `${p.role} · ${p.affiliation}`;
  $('#footerNote').innerHTML = `© ${year} Weitong Ren · Built from ORCID &amp; Google Scholar data · Last synced ${esc(S.lastSynced)}.`;
  $('#footerLinks').innerHTML = social.map(s =>
    `<a href="${esc(s.url)}" ${s.url.startsWith('http') ? external : ''} title="${esc(s.label)}" aria-label="${esc(s.label)}">${s.html || esc(s.text)}</a>`).join('');

  /* ---------------------------------------------------------------
     Scroll behaviour
  --------------------------------------------------------------- */
  const header = $('#header');
  const progress = $('#scrollProgress');
  const toTop = $('#toTop');
  const navLinks = $$('#nav a');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);

  function onScroll() {
    const y = window.scrollY;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    header.classList.toggle('scrolled', y > 12);
    toTop.classList.toggle('show', y > 600);

    let active = sections[0];
    for (const s of sections) if (s.getBoundingClientRect().top <= 160) active = s;
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + active.id));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------------------------------------------------------------
     Reveal on scroll — deterministic scroll-position check so that
     deep links (#publications, #education, …) always show content.
  --------------------------------------------------------------- */
  const revealEls = $$('.reveal');
  revealEls.forEach((el, i) => { el.style.transitionDelay = (i % 4) * 60 + 'ms'; });
  function checkReveals() {
    revealEls.forEach(el => {
      if (el.classList.contains('visible')) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight - 40 && r.bottom > 0) el.classList.add('visible');
    });
  }
  window.addEventListener('load', checkReveals);
  window.addEventListener('hashchange', checkReveals);
  window.addEventListener('scroll', checkReveals, { passive: true });
  window.addEventListener('resize', checkReveals);
  checkReveals();

  /* ---------------------------------------------------------------
     Hero particle network (a nod to molecular interactions)
  --------------------------------------------------------------- */
  const canvas = $('#networkCanvas');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let particles = [], raf = null, W = 0, H = 0, dpr = 1;

  function drawNetwork() {
    if (!canvas || !ctx) return;
    const dark = document.documentElement.dataset.theme === 'dark';
    const line = dark ? 'rgba(125,160,255,' : 'rgba(150,180,255,';
    const dot = dark ? '#8aa6ff' : '#9ec5ff';
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 19000) {
          const alpha = (1 - d2 / 19000) * .34;
          ctx.strokeStyle = line + alpha.toFixed(3) + ')';
          ctx.lineWidth = .7;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    particles.forEach(p => {
      ctx.fillStyle = dot;
      ctx.globalAlpha = .55;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function tick() {
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    });
    drawNetwork();
    raf = requestAnimationFrame(tick);
  }

  function sizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(28, Math.min(72, Math.round(W * H / 22000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
      r: Math.random() * 1.5 + .8,
    }));
    drawNetwork();
  }
  sizeCanvas();
  window.addEventListener('resize', () => { sizeCanvas(); }, { passive: true });
  if (!reduceMotion) tick();

})();
