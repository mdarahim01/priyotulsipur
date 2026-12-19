/* ============================================================
   GROUP 8 — ADMIN AUTHENTICATION (remember me + one-tap login)
   ============================================================ */
const AUTH_KEY = 'jcp_admin_auth';
function isAdminAuthed() {
  try { return sessionStorage.getItem(AUTH_KEY) === '1' || localStorage.getItem(AUTH_KEY) === '1'; }
  catch (e) { return false; }
}
function setAuthed(remember) {
  try {
    if (remember) localStorage.setItem(AUTH_KEY, '1');
    else { sessionStorage.setItem(AUTH_KEY, '1'); localStorage.removeItem(AUTH_KEY); }
  } catch (e) { /* ignore */ }
}
function clearAuth() {
  try { sessionStorage.removeItem(AUTH_KEY); localStorage.removeItem(AUTH_KEY); }
  catch (e) { /* ignore */ }
}
function showPublicApp() {
  adminState.active = false;
  el('admin-login').classList.add('is-hidden');
  el('admin-app').classList.add('is-hidden');
  el('public-app').classList.remove('is-hidden');
}
function showAdminLogin() {
  adminState.active = false;
  el('public-app').classList.add('is-hidden');
  el('admin-app').classList.add('is-hidden');
  el('admin-login').classList.remove('is-hidden');
}
function showAdminApp() {
  adminState.active = true;
  el('public-app').classList.add('is-hidden');
  el('admin-login').classList.add('is-hidden');
  el('admin-app').classList.remove('is-hidden');
  renderAdminAll();
}
/** Gate: directly accessing the admin interface NEVER bypasses authentication. */
function openAdminGate() {
  if (isAdminAuthed()) showAdminApp();
  else showAdminLogin();
}
function adminLogout() {
  clearAuth();
  showPublicApp();
  notify('success', B('লগআউট সফল', 'Logged out'), B('আপনি সফলভাবে লগআউট করেছেন।', 'You have been logged out.'));
}

function showLoginError(msg) {
  const box = el('adm-login-error');
  box.textContent = msg;
  box.classList.remove('is-hidden');
  box.classList.remove('shake');
  void box.offsetWidth;
  box.classList.add('shake');
}
function hideLoginError() {
  const box = el('adm-login-error');
  box.classList.add('is-hidden');
  box.classList.remove('shake');
}

function wireAdminAuth() {
  el('adm-login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = el('adm-user').value.trim();
    const p = el('adm-pass').value;
    if (u === DB.settings.adminUsername && p === DB.settings.adminPassword) {
      setAuthed(el('adm-remember').checked);
      hideLoginError();
      showAdminApp();
      notify('success', B('স্বাগতম!', 'Welcome!'), B('অ্যাডমিন ড্যাশবোর্ডে সফলভাবে প্রবেশ করেছেন।', 'You are now in the admin dashboard.'));
    } else {
      showLoginError(B('ইউজারনেম বা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।', 'Wrong username or password. Please try again.'));
      notify('error', B('লগইন ব্যর্থ', 'Login failed'), B('ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।', 'Wrong username or password.'));
    }
  });
  el('adm-pw-toggle').addEventListener('click', () => {
    const inp = el('adm-pass');
    inp.type = inp.type === 'password' ? 'text' : 'password';
  });
  ['adm-user', 'adm-pass'].forEach((id) => el(id).addEventListener('input', hideLoginError));
  el('adm-logout').addEventListener('click', adminLogout);
  el('adm-topbar-logout').addEventListener('click', adminLogout);
  el('adm-view-site').addEventListener('click', showPublicApp);
  $$('[data-close-admin]').forEach((b) => b.addEventListener('click', showPublicApp));

  /* Alt + A opens the Admin Login interface */
  document.addEventListener('keydown', (e) => {
    if (e.altKey && (e.key === 'a' || e.key === 'A')) {
      e.preventDefault();
      openAdminGate();
    }
  });
  if (location.hash.startsWith('#admin')) openAdminGate();
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#admin')) openAdminGate();
  });
}

/* ============================================================
   GROUP 9 — ADMIN DASHBOARD RENDERING
   ============================================================ */
const PAGE_TITLES = {
  dashboard: ['ড্যাশবোর্ড', 'Dashboard Overview'],
  market: ['বাজার ব্যবস্থাপনা', 'Market Management'],
  healthcare: ['স্বাস্থ্য ব্যবস্থাপনা', 'Healthcare Management'],
  education: ['শিক্ষা ব্যবস্থাপনা', 'Education Management'],
  services: ['সেবা ব্যবস্থাপনা', 'Services Management'],
  notices: ['নোটিশ ব্যবস্থাপনা', 'Notice Management'],
  gallery: ['গ্যালারি ব্যবস্থাপনা', 'Gallery Management'],
  settings: ['সেটিংস ও অ্যাকাউন্ট', 'Settings & Account']
};

function switchAdminPage(page) {
  adminState.page = page;
  $$('.adm-nav-item').forEach((n) => n.classList.toggle('active', n.getAttribute('data-page') === page));
  $$('.adm-page').forEach((s) => s.classList.toggle('active', s.getAttribute('data-page-view') === page));
  const t = PAGE_TITLES[page] || ['', ''];
  el('adm-page-title').innerHTML = esc(B(t[0], t[1])) + '<small>' + esc(t[1]) + '</small>';
  el('adm-sidebar').classList.remove('open');
  el('adm-scrim').classList.remove('show');
  if (page === 'settings') renderSettingsForms();
  if (page === 'dashboard') renderDashboard();
}

function renderDashboard() {
  const stats = [
    { c: 'businesses', ico: '🛒', bg: 'var(--green-soft)', bn: 'ব্যবসাপ্রতিষ্ঠান', en: 'Businesses' },
    { c: 'marketPrices', ico: '📈', bg: 'var(--gold-soft)', bn: 'বাজার দর', en: 'Prices' },
    { c: 'healthcare', ico: '🏥', bg: 'var(--red-soft)', bn: 'স্বাস্থ্য সেবা', en: 'Healthcare' },
    { c: 'education', ico: '🏫', bg: 'var(--blue-soft)', bn: 'শিক্ষা প্রতিষ্ঠান', en: 'Education' },
    { c: 'services', ico: '🏛️', bg: 'var(--green-soft)', bn: 'সেবা ও দপ্তর', en: 'Services' },
    { c: 'notices', ico: '📢', bg: 'var(--gold-soft)', bn: 'নোটিশ', en: 'Notices' },
    { c: 'gallery', ico: '🖼️', bg: 'var(--blue-soft)', bn: 'গ্যালারি ছবি', en: 'Gallery' },
    { c: 'emergency', ico: '🚨', bg: 'var(--red-soft)', bn: 'জরুরি নম্বর', en: 'Emergency' }
  ];
  el('adm-stat-grid').innerHTML = stats.map((s, i) =>
    '<div class="adm-stat" style="animation-delay:' + (i * 60) + 'ms" data-quick-goto="' + (s.c === 'marketPrices' ? 'market' : s.c === 'emergency' ? 'settings' : s.c) + '">' +
    '<div class="s-ico" style="background:' + s.bg + '">' + s.ico + '</div>' +
    '<div><div class="s-num">' + (state.lang === 'en' ? (DB[s.c] || []).length : bnDigits((DB[s.c] || []).length)) + '</div><div class="s-lbl">' + esc(B(s.bn, s.en)) + '</div></div></div>'
  ).join('');
  const acts = (DB.activity || []).slice(0, 7);
  el('adm-activity').innerHTML = acts.length
    ? acts.map((a) => '<div class="adm-act"><div class="a-ico">📌</div><div><b>' + esc(pick(a, 'text') || a.text) + '</b><small>' + fmtTimeAgo(a.time) + '</small></div></div>').join('')
    : '<div class="ui-empty"><div class="e-ico">📭</div>' + esc(L('common.noData')) + '</div>';
}

function tableRow(collection, item) {
  const acts = '<td><div class="t-actions">' +
    '<button class="adm-icon-btn edit" data-edit="' + collection + ':' + item.id + '" title="Edit">✏️</button>' +
    '<button class="adm-icon-btn del" data-del="' + collection + ':' + item.id + '" title="Delete">🗑️</button></div></td>';
  const nameCell = (it, base) => '<td class="t-name">' + esc(pick(it, base)) + '<small>' + esc(it[base + 'En'] || '') + '</small></td>';
  switch (collection) {
    case 'businesses':
      return '<tr>' + nameCell(item, 'name') + '<td>' + esc(catName(catInfo('business', item.category))) + '</td><td>' + esc(pick(item, 'owner')) + '</td><td>' + esc(item.phone || '—') + '</td><td>' + esc(pick(item, 'address')) + '</td>' + acts + '</tr>';
    case 'marketPrices':
      return '<tr>' + nameCell(item, 'item') + '<td>' + esc(pick(item, 'unit')) + '</td><td>৳' + esc(item.price) + '</td><td>৳' + esc(item.prevPrice != null ? item.prevPrice : '—') + '</td><td>' + fmtDate(item.date) + '</td>' + acts + '</tr>';
    case 'healthcare':
      return '<tr>' + nameCell(item, 'name') + '<td>' + esc(catName(catInfo('health', item.type))) + '</td><td>' + esc(item.phone || '—') + '</td><td>' + esc(pick(item, 'address')) + '</td><td>' + esc(pick(item, 'hours')) + '</td>' + acts + '</tr>';
    case 'education':
      return '<tr>' + nameCell(item, 'name') + '<td>' + esc(catName(catInfo('edu', item.type))) + '</td><td>' + esc(pick(item, 'head')) + '</td><td>' + esc(item.phone || '—') + '</td><td>' + esc(item.est || '—') + '</td>' + acts + '</tr>';
    case 'services':
      return '<tr>' + nameCell(item, 'name') + '<td>' + esc(catName(catInfo('service', item.type))) + '</td><td>' + esc(pick(item, 'official')) + '</td><td>' + esc(item.phone || '—') + '</td><td>' + esc(pick(item, 'address')) + '</td>' + acts + '</tr>';
    case 'notices':
      return '<tr>' + nameCell(item, 'title') + '<td>' + esc(catName(catInfo('notice', item.category))) + '</td><td>' + fmtDate(item.date) + '</td><td>' + (item.priority === 'high' ? '<span class="ui-badge ui-badge-red">' + esc(B('উচ্চ', 'High')) + '</span>' : '<span class="ui-badge ui-badge-gray">' + esc(B('সাধারণ', 'Normal')) + '</span>') + '</td>' + acts + '</tr>';
    case 'gallery':
      return '<tr><td><img class="adm-t-thumb" src="' + esc(item.image || '') + '" alt=""></td>' + nameCell(item, 'title') + '<td>' + esc(catName(catInfo('gallery', item.category))) + '</td><td>' + fmtDate(item.date) + '</td>' + acts + '</tr>';
    case 'emergency':
      return '<tr>' + nameCell(item, 'name') + '<td><b>' + esc(item.number) + '</b></td><td colspan="3"></td>' + acts + '</tr>';
    default:
      return '<tr><td colspan="6">' + esc(JSON.stringify(item)) + '</td>' + acts + '</tr>';
  }
}

function renderTable(collection) {
  const tbody = $('[data-tbody="' + collection + '"]');
  if (!tbody) return;
  const qEl = $('[data-table-q="' + collection + '"]');
  const q = ((qEl && qEl.value) || '').toLowerCase().trim();
  let items = DB[collection] || [];
  if (q) items = items.filter((it) => JSON.stringify(it).toLowerCase().includes(q));
  tbody.innerHTML = items.length
    ? items.map((it) => tableRow(collection, it)).join('')
    : '<tr><td colspan="7"><div class="ui-empty"><div class="e-ico">📭</div>' + esc(L('common.noData')) + '</div></td></tr>';
}

function renderEmergencyAdmin() {
  el('adm-emg-list').innerHTML = (DB.emergency || []).map((em) =>
    '<div class="adm-emg-row"><div>🚨</div><div><b>' + esc(pick(em, 'name')) + '</b><small style="display:block;color:var(--muted);font-size:.74rem">' + esc(em.nameEn || '') + '</small></div>' +
    '<span class="num">' + esc(em.number) + '</span>' +
    '<button class="adm-icon-btn edit" data-edit="emergency:' + em.id + '">✏️</button>' +
    '<button class="adm-icon-btn del" data-del="emergency:' + em.id + '">🗑️</button></div>'
  ).join('');
}

function renderAdminAll() {
  $$('[data-count]').forEach((n) => { n.textContent = (DB[n.getAttribute('data-count')] || []).length; });
  renderDashboard();
  ['businesses', 'marketPrices', 'healthcare', 'education', 'services', 'notices', 'gallery'].forEach(renderTable);
  renderEmergencyAdmin();
  el('adm-user-chip-name').textContent = DB.settings.adminUsername;
  el('adm-avatar').textContent = String(DB.settings.adminUsername || 'A').charAt(0).toUpperCase();
  if (adminState.page === 'settings') renderSettingsForms();
}

function renderSettingsForms() {
  const sf = el('adm-site-form');
  Object.keys(DB.settings).forEach((k) => { if (sf.elements[k]) sf.elements[k].value = DB.settings[k] == null ? '' : DB.settings[k]; });
  const so = el('adm-social-form');
  Object.keys(DB.social).forEach((k) => { if (so.elements[k]) so.elements[k].value = DB.social[k] == null ? '' : DB.social[k]; });
}
// END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · 
