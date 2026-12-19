'use strict';
/* ============================================================
   GROUP 3 — NOTIFICATION MANAGEMENT (shared)
   ============================================================ */
function notify(type, title, msg) {
  const wrap = adminState.active ? el('toast-admin') : el('toast-public');
  const icons = { success: '✅', error: '❌', warn: '⚠️', info: 'ℹ️' };
  const node = document.createElement('div');
  node.className = 'ui-toast t-' + (type || 'info');
  node.innerHTML =
    '<div class="t-ico">' + (icons[type] || icons.info) + '</div>' +
    '<div><div class="t-title">' + esc(title) + '</div>' +
    (msg ? '<div class="t-msg">' + esc(msg) + '</div>' : '') + '</div>';
  wrap.appendChild(node);
  setTimeout(() => {
    node.style.animation = 'uiToastOut .4s ease forwards';
    setTimeout(() => node.remove(), 420);
  }, 3600);
}

/* ============================================================
   GROUP 4 — PUBLIC NAVIGATION (progress bar, toggles, menu)
   ============================================================ */
function wirePublicNav() {
  const nav = el('pub-nav');
  const fab = el('pub-fab');
  const progress = el('scroll-progress');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 60);
    fab.classList.toggle('show', y > 620);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  el('pub-burger').addEventListener('click', () => el('pub-mobile-menu').classList.toggle('open'));
  $$('#pub-mobile-menu a').forEach((a) => a.addEventListener('click', () => el('pub-mobile-menu').classList.remove('open')));

  el('pub-search-open').addEventListener('click', () => {
    el('pub-search-overlay').classList.remove('is-hidden');
    syncBodyScroll();
    el('pub-global-q').focus();
    runGlobalSearch('');
  });
  el('pub-global-q').addEventListener('input', (e) => runGlobalSearch(e.target.value));

  fab.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  $$('[data-open-admin]').forEach((b) => b.addEventListener('click', () => {
    el('pub-mobile-menu').classList.remove('open');
    openAdminGate();
  }));

  /* theme + language toggles (public + admin) */
  $$('.theme-btn').forEach((b) => b.addEventListener('click', toggleTheme));
  $$('.lang-btn').forEach((b) => b.addEventListener('click', toggleLang));
}

/* ============================================================
   GROUP 5 — PUBLIC RENDERING
   ============================================================ */
function renderSiteIdentity() {
  const s = DB.settings;
  const name = state.lang === 'en' ? s.siteNameEn : s.siteNameBn;
  el('nav-site-name').textContent = name;
  el('footer-site-name').textContent = name;
  el('footer-copy-name').textContent = name;
  el('footer-tagline').textContent = pick(s, 'tagline');
  el('hero-sub').textContent = pick(s, 'heroSub');
  const title = pick(s, 'heroTitle');
  const parts = String(title || '').split(',');
  el('hero-title').innerHTML = parts.length > 1
    ? esc(parts[0]) + ', <span class="grad">' + esc(parts.slice(1).join(',').trim()) + '</span>'
    : esc(title);
  el('footer-year').textContent = String(new Date().getFullYear());
  const cinTitle = el('cin-title');
  if (cinTitle) cinTitle.textContent = name;
}

function renderStats() {
  const stats = [
    { n: DB.businesses.length, bn: 'ব্যবসাপ্রতিষ্ঠান', en: 'Businesses' },
    { n: DB.healthcare.length, bn: 'স্বাস্থ্য সেবা', en: 'Healthcare' },
    { n: DB.education.length, bn: 'শিক্ষা প্রতিষ্ঠান', en: 'Institutions' },
    { n: DB.services.length + DB.notices.length, bn: 'সেবা ও নোটিশ', en: 'Services & Notices' }
  ];
  el('pub-stats-grid').innerHTML = stats.map((s, i) =>
    '<div class="pub-stat reveal" style="--i:' + i + '"><div class="num" data-count-to="' + s.n + '">০</div>' +
    '<div class="lbl">' + esc(B(s.bn, s.en)) + '</div><div class="sub">' + esc(s.en) + '</div></div>'
  ).join('');
  wireCountUp();
}

/* count-up animation for stat numbers */
let countObserver = null;
function wireCountUp() {
  if (!('IntersectionObserver' in window)) {
    $$('.num[data-count-to]').forEach((n) => { n.textContent = (state.lang === 'en' ? n.getAttribute('data-count-to') : bnDigits(n.getAttribute('data-count-to'))) + '+'; });
    return;
  }
  if (!countObserver) {
    countObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          animateCount(en.target);
          countObserver.unobserve(en.target);
        }
      });
    }, { threshold: 0.4 });
  }
  $$('.num[data-count-to]').forEach((n) => countObserver.observe(n));
}
function animateCount(node) {
  const target = parseInt(node.getAttribute('data-count-to'), 10) || 0;
  const dur = 1100;
  const t0 = performance.now();
  const step = (t) => {
    const p = Math.min((t - t0) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = Math.round(target * eased);
    node.textContent = (state.lang === 'en' ? String(val) : bnDigits(val)) + (p === 1 ? '+' : '');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** market price ticker (marquee) */
function renderTicker() {
  const rows = DB.marketPrices || [];
  const item = (r) => {
    const diff = Number(r.price) - Number(r.prevPrice || r.price);
    const arrow = diff > 0 ? '<span class="t-up">▲</span>' : diff < 0 ? '<span class="t-down">▼</span>' : '<span class="t-same">—</span>';
    return '<span class="pub-ticker-item">' + esc(pick(r, 'item')) + ' <b>৳' + esc(r.price) + '</b> ' + arrow + '</span>';
  };
  const html = rows.map(item).join('');
  el('pub-ticker-track').innerHTML = html + html;
}

function renderNoticesPublic() {
  const list = el('pub-notices-list');
  const items = [...DB.notices].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  if (!items.length) {
    list.innerHTML = '<div class="ui-empty"><div class="e-ico">📭</div>' + esc(B('কোনো নোটিশ পাওয়া যায়নি', 'No notices found')) + '</div>';
    return;
  }
  list.innerHTML = items.map((n) => {
    const cat = catInfo('notice', n.category);
    return '<article class="pub-notice reveal" data-detail="notices:' + n.id + '">' +
      '<div class="pub-notice-top"><span class="ui-badge ui-badge-gold">' + cat.ico + ' ' + esc(catName(cat)) + '</span>' +
      (n.priority === 'high' ? '<span class="ui-badge ui-badge-red">' + esc(L('common.urgent')) + '</span>' : '') +
      '<span class="pub-notice-date">🗓️ ' + fmtDate(n.date) + '</span></div>' +
      '<h4>' + esc(pick(n, 'title')) + '</h4>' +
      '<p>' + esc(pick(n, 'content')) + '</p>' +
      '<span class="more">' + esc(L('common.readMore')) + ' →</span></article>';
  }).join('');
}

function renderSocialPublic() {
  const s = DB.social;
  const cards = [
    { ico: 'f', cls: 'fb', bn: 'ফেসবুক গ্রুপ', en: 'Facebook Group', url: s.facebook, val: s.facebook },
    { ico: '▶', cls: 'yt', bn: 'ইউটিউব চ্যানেল', en: 'YouTube Channel', url: s.youtube, val: s.youtube },
    { ico: '💬', cls: 'wa', bn: 'হোয়াটসঅ্যাপ', en: 'WhatsApp', url: s.whatsapp, val: B('WhatsApp এ মেসেজ করুন', 'Message us on WhatsApp') },
    { ico: '✉️', cls: 'em', bn: 'ইমেইল', en: 'Email', url: 'mailto:' + s.email, val: s.email },
    { ico: '📞', cls: 'ph', bn: 'ফোন', en: 'Phone', url: 'tel:' + String(s.phone || '').replace(/\s/g, ''), val: s.phone },
    { ico: '📍', cls: 'lo', bn: 'ঠিকানা', en: 'Address', url: '', val: pick(s, 'address') }
  ];
  el('pub-social-grid').innerHTML = cards.map((c) => {
    const tag = c.url ? 'a' : 'div';
    return '<' + tag + ' class="pub-social-card reveal"' + (c.url ? ' href="' + esc(c.url) + '" target="_blank" rel="noopener"' : '') + '>' +
      '<div class="pub-social-ico ' + c.cls + '">' + c.ico + '</div>' +
      '<div><b>' + esc(B(c.bn, c.en)) + '</b><span>' + esc(c.val) + '</span></div></' + tag + '>';
  }).join('');
}

function renderEmergencyPublic() {
  el('pub-emg-grid').innerHTML = DB.emergency.map((em) =>
    '<div class="pub-emg-card reveal"><div class="pub-emg-ico">🚨</div>' +
    '<b>' + esc(pick(em, 'name')) + '</b><small>' + esc(em.nameEn || '') + '</small>' +
    '<a class="pub-emg-num" href="tel:' + esc(String(em.number).replace(/\s/g, '')) + '">📞 ' + esc(em.number) + '</a></div>'
  ).join('');
  el('pub-emg-note').innerHTML = L('emg.note');
}

function renderFooterPublic() {
  const s = DB.social;
  el('footer-contact').innerHTML =
    '<li><span class="c-ico">📞</span><span>' + esc(s.phone) + '</span></li>' +
    '<li><span class="c-ico">✉️</span><span>' + esc(s.email) + '</span></li>' +
    '<li><span class="c-ico">📍</span><span>' + esc(pick(s, 'address')) + '</span></li>';
  el('footer-social').innerHTML =
    '<a href="' + esc(s.facebook) + '" target="_blank" rel="noopener" title="Facebook">f</a>' +
    '<a href="' + esc(s.youtube) + '" target="_blank" rel="noopener" title="YouTube">▶</a>' +
    '<a href="' + esc(s.whatsapp) + '" target="_blank" rel="noopener" title="WhatsApp">💬</a>' +
    '<a href="mailto:' + esc(s.email) + '" title="Email">✉️</a>';
}

function renderPublicAll() {
  renderSiteIdentity();
  renderStats();
  renderTicker();
  renderDirectorySection('businesses');
  renderPriceBoard();
  renderDirectorySection('healthcare');
  renderDirectorySection('education');
  renderDirectorySection('services');
  renderNoticesPublic();
  renderSocialPublic();
  renderGalleryPublic();
  renderEmergencyPublic();
  renderFooterPublic();
  wireReveal();
  wireCountUp(); /* BUGFIX: stats re-rendered after CRUD must re-arm the count-up */
}
// END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · 
