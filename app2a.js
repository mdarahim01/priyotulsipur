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
  const waRaw = String(s.whatsapp || '').split('wa.me/').pop().split('?')[0];
  const waNum = waRaw ? (waRaw.charAt(0) === '+' ? waRaw : '+' + waRaw) : String(s.phone || '');
  el('footer-contact').innerHTML =
    '<li><span class="c-ico">📞</span><a class="c-link" href="tel:' + esc(String(s.phone || '').split(' ').join('')) + '">' + esc(s.phone) + '</a></li>' +
    '<li><span class="c-ico">💬</span><a class="c-link" href="' + esc(s.whatsapp) + '" target="_blank" rel="noopener">' + esc(waNum) + '</a></li>' +
    '<li><span class="c-ico">✉️</span><a class="c-link" href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a></li>' +
    '<li><span class="c-ico">📍</span><span>' + esc(pick(s, 'address')) + '</span></li>';
  const ico = {
    fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877F2"/><path fill="#fff" d="M13.35 21v-7.2h2.42l.36-2.81h-2.78V9.2c0-.81.22-1.37 1.39-1.37h1.49V5.31c-.26-.03-1.14-.11-2.16-.11-2.14 0-3.6 1.3-3.6 3.7v2.08H8.05v2.81h2.42V21h2.88z"/></svg>',
    yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="5" width="22" height="14" rx="4" fill="#FF0000"/><path fill="#fff" d="M10 8.8v6.4l5.6-3.2z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#25D366"/><path fill="#fff" d="M12 5.6a6.3 6.3 0 0 0-5.36 9.64l-.86 3.14 3.22-.84A6.3 6.3 0 1 0 12 5.6zm0 1.55a4.75 4.75 0 1 1-2.42 8.82l-.2-.12-1.92.5.51-1.87-.13-.21a4.75 4.75 0 0 1 4.16-7.12zm-2.2 2.25c-.09 0-.24.04-.37.18-.13.14-.5.5-.5 1.22s.51 1.41.59 1.51c.08.1 1.06 1.69 2.6 2.33 1.29.52 1.55.42 1.83.39.27-.03.88-.36 1-.7.13-.34.13-.64.09-.71-.04-.06-.13-.09-.27-.17-.15-.07-.88-.43-1.01-.48-.14-.05-.24-.07-.34.07-.1.15-.39.48-.48.58-.09.1-.18.11-.33.04-.1-.07-.4-.25-.76-.48-.28-.18-.47-.4-.52-.47-.05-.07-.01-.16.04-.21.05-.05.1-.13.15-.2.05-.06.07-.11.1-.18.04-.07.02-.13-.01-.18-.03-.06-.27-.66-.37-.9-.1-.24-.2-.21-.27-.21z"/></svg>',
    gm: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4caf50" d="M45 16.2l-5 2.75-5 4.75V40h7.3c1.49 0 2.7-1.21 2.7-2.7V16.2z"/><path fill="#1e88e5" d="M3 16.2l3.61 4.07L13 18.95V40H6.7C5.21 40 4 38.79 4 37.3V16.2z"/><path fill="#e53935" d="M35 11.2L24 19.45 13 11.2 12 17l1 6.7 11 8.25 11-8.25 1-6.7z"/><path fill="#c62828" d="M3 12.298V16.2l10 7.5V11.2L9.876 8.859C9.132 8.301 8.228 8 7.298 8 4.924 8 3 9.924 3 12.298z"/><path fill="#fbc02d" d="M45 12.298V16.2l-10 7.5V11.2l3.124-2.341C38.868 8.301 39.772 8 40.702 8 43.076 8 45 9.924 45 12.298z"/></svg>'
  };
  el('footer-social').innerHTML =
    '<a href="' + esc(s.facebook) + '" target="_blank" rel="noopener" title="Facebook" aria-label="Facebook">' + ico.fb + '</a>' +
    '<a href="' + esc(s.youtube) + '" target="_blank" rel="noopener" title="YouTube" aria-label="YouTube">' + ico.yt + '</a>' +
    '<a href="' + esc(s.whatsapp) + '" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp">' + ico.wa + '</a>' +
    '<a href="mailto:' + esc(s.email) + '" title="Email" aria-label="Email">' + ico.gm + '</a>';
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
