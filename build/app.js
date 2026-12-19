'use strict';
/* ============================================================================
   PRIYO TULSIPUR — প্রিয় তুলসীপুর · SINGLE FILE ARCHITECTURE (v2)
   Features: dark/light theme · বাংলা/English one-tap language · animations
   Two separated applications sharing one data layer:
     #public-app  → PUBLIC USER WEBSITE
     #admin-login → ADMIN AUTHENTICATION INTERFACE
     #admin-app   → PRIVATE MANAGEMENT DASHBOARD
   ========================================================================== */

/* ============================================================
   GROUP 0 — UTILITIES (shared)
   ============================================================ */
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const el = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = (p) => p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
const bnDigits = (n) => String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
const MONTHS_BN = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
const MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const adminState = { active: false, page: 'dashboard' };
const state = { lang: 'bn', theme: 'light' };
/** bilingual quick pick for ad-hoc strings */
const B = (bn, en) => (state.lang === 'en' ? en : bn);
/** bilingual field pick: item.nameBn / item.nameEn with fallback */
const pick = (item, base) => {
  const v = item[base + (state.lang === 'en' ? 'En' : 'Bn')] != null ? item[base + (state.lang === 'en' ? 'En' : 'Bn')] : null;
  return v || item[base + 'Bn'] || item[base] || '';
};
function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return esc(iso);
  return state.lang === 'en'
    ? MONTHS_EN[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear()
    : bnDigits(d.getDate()) + ' ' + MONTHS_BN[d.getMonth()] + ' ' + bnDigits(d.getFullYear());
}
function fmtTimeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (isNaN(diff)) return '—';
  if (diff < 60) return B('এইমাত্র', 'just now');
  if (diff < 3600) return (state.lang === 'en' ? Math.floor(diff / 60) + ' min ago' : bnDigits(Math.floor(diff / 60)) + ' মিনিট আগে');
  if (diff < 86400) return (state.lang === 'en' ? Math.floor(diff / 3600) + 'h ago' : bnDigits(Math.floor(diff / 3600)) + ' ঘণ্টা আগে');
  return (state.lang === 'en' ? Math.floor(diff / 86400) + 'd ago' : bnDigits(Math.floor(diff / 86400)) + ' দিন আগে');
}

/* ============================================================
   GROUP 0.5 — I18N (বাংলা / English) + THEME (dark / light)
   ============================================================ */
const T = {
  'intro.enter': ['প্রবেশ করুন · Enter', 'Enter'],
  'intro.skip': ['ইন্ট্রো বাদ দিন · Skip', 'Skip Intro'],
  'nav.home': ['হোম', 'Home'], 'nav.market': ['বাজার', 'Market'], 'nav.health': ['স্বাস্থ্য', 'Health'],
  'nav.edu': ['শিক্ষা', 'Education'], 'nav.services': ['সেবা', 'Services'], 'nav.notices': ['নোটিশ', 'Notices'],
  'nav.gallery': ['গ্যালারি', 'Gallery'], 'nav.emergency': ['জরুরি', 'Emergency'],
  'nav.admin': ['অ্যাডমিন', 'Admin'], 'nav.adminPanel': ['অ্যাডমিন প্যানেল · Admin Panel', 'Admin Panel'],
  'hero.badge': ['স্মার্ট কমিউনিটি পোর্টাল', 'Smart Community Portal'],
  'hero.cta1': ['ডিরেক্টরি দেখুন · Explore', 'Explore Directories'],
  'hero.cta2': ['জরুরি নম্বর · Emergency', 'Emergency Numbers'],
  'hero.note1': ['হালনাগাদ তথ্য', 'Updated Info'], 'hero.note2': ['সরাসরি যোগাযোগ', 'Direct Contact'],
  'hero.note3': ['অ্যাডমিন দ্বারা পরিচালিত', 'Admin Managed'], 'hero.scroll': ['Scroll', 'Scroll'],
  'market.title': ['বাজার ও ব্যবসা ডিরেক্টরি', 'Market & Business Directory'],
  'market.sub': ['Market & Business Directory', 'Local Shops & Businesses'],
  'market.desc': ['স্থানীয় দোকান, ব্যবসাপ্রতিষ্ঠান ও সেবার তালিকা — সার্চ ও ক্যাটাগরি ফিল্টারসহ।', 'A directory of local shops and businesses — with search and category filters.'],
  'market.searchPh': ['দোকান বা ব্যবসা খুঁজুন…', 'Search businesses…'],
  'health.title': ['স্বাস্থ্য সেবা ডিরেক্টরি', 'Healthcare Directory'],
  'health.sub': ['Healthcare Directory', 'Hospitals · Clinics · Doctors'],
  'health.desc': ['হাসপাতাল, ক্লিনিক, ফার্মেসি ও চিকিৎসকের তথ্য — প্রয়োজনে সরাসরি কল করুন।', 'Hospitals, clinics, pharmacies and doctors — call directly when you need them.'],
  'health.searchPh': ['হাসপাতাল, ফার্মেসি বা ডাক্তার খুঁজুন…', 'Search hospitals, pharmacies, doctors…'],
  'edu.title': ['শিক্ষা প্রতিষ্ঠান ডিরেক্টরি', 'Education Directory'],
  'edu.sub': ['Education Directory', 'Schools · Colleges · Institutes'],
  'edu.desc': ['স্কুল, কলেজ, মাদ্রাসা ও প্রশিক্ষণ কেন্দ্রের তথ্য — ভর্তি ও যোগাযোগের নির্ভরযোগ্য ঠিকানা।', 'Schools, colleges, madrasahs and training centres — reliable information for admissions and contact.'],
  'edu.searchPh': ['বিদ্যালয় বা প্রতিষ্ঠান খুঁজুন…', 'Search schools or institutes…'],
  'services.title': ['সেবা ও দপ্তর ডিরেক্টরি', 'Services & Offices Directory'],
  'services.sub': ['Services & Offices Directory', 'Government · Banks · Utilities'],
  'services.desc': ['সরকারি দপ্তর, ব্যাংক, উপযোগিতা সেবা ও স্থানীয় সংগঠনের তথ্য একসাথে।', 'Government offices, banks, utilities and local organisations in one place.'],
  'services.searchPh': ['দপ্তর বা সেবা খুঁজুন…', 'Search offices or services…'],
  'price.title': ['আজকের বাজার দর', "Today's Market Prices"],
  'price.sub': ["Today's Market Prices", 'Live Price Board'],
  'price.hItem': ['পণ্য / Item', 'Item'], 'price.hUnit': ['পরিমাণ / Unit', 'Unit'],
  'price.hPrice': ['দাম / Price', 'Price'], 'price.hChange': ['পরিবর্তন / Change', 'Change'],
  'notices.title': ['শিক্ষামূলক তথ্য ও নোটিশ', 'Educational Info & Notices'],
  'notices.sub': ['Educational Information & Notices', 'Notice Board'],
  'notices.desc': ['ভর্তি, পরীক্ষা, সরকারি বিজ্ঞপ্তি ও কমিউনিটি ইভেন্টের সর্বশেষ আপডেট।', 'Latest updates on admissions, exams, government notices and community events.'],
  'notices.i1t': ['শিক্ষা তথ্য কেন্দ্র', 'Education Info Centre'],
  'notices.i1d': ['ভর্তি প্রক্রিয়া, বৃত্তির সুযোগ ও পরীক্ষার রুটিন সম্পর্কে হালনাগাদ তথ্য এক জায়গায়।', 'Admissions, scholarships and exam routines — updated information in one place.'],
  'notices.i2t': ['স্কলারশিপ ও বৃত্তি', 'Scholarships & Grants'],
  'notices.i2d': ['সরকারি ও বেসরকারি বৃত্তির আবেদন সময়সীমা ও যোগ্যতার তথ্য নিয়মিত প্রকাশিত হয়।', 'Application deadlines and eligibility for government and private scholarships.'],
  'notices.i3t': ['সরকারি বিজ্ঞপ্তি', 'Government Notices'],
  'notices.i3d': ['জন্ম-মৃত্যু নিবন্ধন, জাতীয় পরিচয়পত্র ও অন্যান্য নাগরিক সেবার নির্দেশনা দেখুন।', 'Guidance on birth registration, NID and other citizen services.'],
  'community.title': ['কমিউনিটি ও সামাজিক লিংক', 'Community & Social Links'],
  'community.sub': ['Community & Social Links', 'Stay Connected'],
  'community.desc': ['আমাদের সাথে যুক্ত থাকুন — ফেসবুক, হোয়াটসঅ্যাপ ও ইউটিউবে কমিউনিটির সব খবর।', 'Stay with us — all community news on Facebook, WhatsApp and YouTube.'],
  'gallery.title': ['ফটো গ্যালারি', 'Photo Gallery'],
  'gallery.sub': ['Photo Gallery', 'Moments of Tulsipur'],
  'gallery.desc': ['আমাদের এলাকার প্রকৃতি, বাজার, শিক্ষা ও সংস্কৃতির ঝলক — ছবিতে ক্লিক করে বড় করে দেখুন।', 'Glimpses of our nature, markets, education and culture — click a photo to enlarge.'],
  'emg.title': ['জরুরি যোগাযোগ নম্বর', 'Emergency Contacts'],
  'emg.sub': ['Emergency Contacts', 'Tap to Call'],
  'emg.desc': ['প্রয়োজনে সরাসরি কল করুন — সব নম্বর ট্যাপ করলেই ডায়াল হবে।', 'Call directly in need — every number is tap-to-dial.'],
  'emg.note': ['⚠️ জরুরি অবস্থায় জাতীয় জরুরি সেবা <b>৯৯৯</b> নম্বরে কল করুন — পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্স সবই এক নম্বরে পাওয়া যায়।', '⚠️ In an emergency call <b>999</b> — police, fire service and ambulance are all available on one number.'],
  'footer.quick': ['দ্রুত লিংক', 'Quick Links'], 'footer.dirs': ['বিভাগসমূহ', 'Directories'], 'footer.contact': ['যোগাযোগ', 'Contact'],
  'footer.rights': ['সর্বস্বত্ব সংরক্ষিত', 'All rights reserved'],
  'footer.d1': ['ব্যবসাপ্রতিষ্ঠান', 'Businesses'], 'footer.d2': ['আজকের বাজার দর', "Today's Market Prices"],
  'footer.d3': ['ফার্মেসি ও ক্লিনিক', 'Pharmacies & Clinics'], 'footer.d4': ['চিকিৎসক তালিকা', 'Doctor List'],
  'fab.tip': ['উপরে যান · Back to top', 'Back to top'],
  'search.title': ['সার্বিক অনুসন্ধান', 'Global Search'],
  'search.ph': ['নাম, প্রতিষ্ঠান বা নম্বর লিখুন…', 'Type a name, place or number…'],
  'search.hint': ['ESC চেপে বন্ধ করুন · Press ESC to close', 'Press ESC to close'],
  'common.all': ['সব · All', 'All'], 'common.details': ['বিস্তারিত · Details', 'Details'],
  'common.call': ['কল করুন · Call', 'Call'], 'common.close': ['বন্ধ করুন', 'Close'],
  'common.readMore': ['বিস্তারিত পড়ুন', 'Read more'], 'common.urgent': ['জরুরি', 'Urgent'],
  'common.save': ['সংরক্ষণ করুন · Save', 'Save'], 'common.cancel': ['বাতিল', 'Cancel'],
  'common.confirm': ['হ্যাঁ, নিশ্চিত', 'Yes, confirm'], 'common.add': ['যোগ করুন', 'Add'],
  'common.update': ['আপডেট করুন', 'Update'], 'common.empty': ['কিছু পাওয়া যায়নি', 'Nothing found'],
  'common.noData': ['কোনো তথ্য নেই', 'No data'], 'common.detailsTitle': ['বিস্তারিত', 'Details'],
  'adm.loginTitle': ['অ্যাডমিন প্যানেল', 'Admin Panel'], 'adm.loginSub': ['Admin Panel · Access Control', 'Secure Access'],
  'adm.loginDesc': ['ব্যবস্থাপনা ড্যাশবোর্ডে প্রবেশ করতে পরিচিতি যাচাই করুন।', 'Sign in to access the management dashboard.'],
  'adm.quickLogin': ['এক ট্যাপে ডেমো প্রবেশ · One-tap Login', 'One-tap Demo Login'],
  'adm.username': ['ব্যবহারকারীর নাম / Username', 'Username'], 'adm.password': ['পাসওয়ার্ড / Password', 'Password'],
  'adm.remember': ['মনে রাখুন · Remember me', 'Remember me'],
  'adm.demoHint': ['ডেমো তথ্য', 'Demo login'], 'adm.signin': ['প্রবেশ করুন · Sign in', 'Sign in'],
  'adm.backSite': ['পাবলিক ওয়েবসাইটে ফিরে যান', 'Back to public website'],
  'adm.loginNote': ['⚠️ এটি ডেমো-স্তরের ফ্রন্টএন্ড অথেনটিকেশন। প্রোডাকশনে সার্ভার-সাইড অথেনটিকেশন প্রয়োজন।', '⚠️ Demo-level frontend auth only. Production requires server-side authentication.'],
  'adm.console': ['অ্যাডমিন ড্যাশবোর্ড', 'Admin Dashboard'], 'adm.dashboard': ['ড্যাশবোর্ড', 'Dashboard'],
  'adm.tabMarket': ['বাজার ব্যবস্থাপনা', 'Market'], 'adm.tabHealth': ['স্বাস্থ্য ব্যবস্থাপনা', 'Healthcare'],
  'adm.tabEdu': ['শিক্ষা ব্যবস্থাপনা', 'Education'], 'adm.tabServices': ['সেবা ব্যবস্থাপনা', 'Services'],
  'adm.tabNotices': ['নোটিশ ব্যবস্থাপনা', 'Notices'], 'adm.tabGallery': ['গ্যালারি ব্যবস্থাপনা', 'Gallery'],
  'adm.tabSettings': ['সেটিংস ও অ্যাকাউন্ট', 'Settings & Account'],
  'adm.superAdmin': ['সুপার অ্যাডমিনিস্ট্রেটর', 'Super Administrator'],
  'adm.logout': ['লগআউট · Logout', 'Logout'], 'adm.viewSite': ['পাবলিক সাইট', 'View Site'],
  'adm.recentActivity': ['সাম্প্রতিক কার্যকলাপ', 'Recent Activity'], 'adm.quickActions': ['দ্রুত কাজ', 'Quick Actions'],
  'adm.qBiz': ['ব্যবসা যোগ', 'Add business'], 'adm.qPrice': ['বাজার দর', 'Add price'],
  'adm.qHealth': ['স্বাস্থ্য সেবা', 'Add healthcare'], 'adm.qEdu': ['শিক্ষা প্রতিষ্ঠান', 'Add institution'],
  'adm.qServ': ['সেবা/দপ্তর', 'Add service'], 'adm.qNotice': ['নোটিশ', 'Add notice'],
  'adm.qPhoto': ['ছবি যোগ', 'Add photo'], 'adm.qSettings': ['সেটিংস', 'Settings'],
  'adm.bizMgmt': ['ব্যবসাপ্রতিষ্ঠান ব্যবস্থাপনা', 'Business Management'], 'adm.addBiz': ['নতুন ব্যবসা', 'New business'],
  'adm.priceMgmt': ['বাজার দর ব্যবস্থাপনা', 'Price Management'], 'adm.addPrice': ['নতুন পণ্য', 'New item'],
  'adm.healthMgmt': ['স্বাস্থ্য সেবা ব্যবস্থাপনা', 'Healthcare Management'], 'adm.addEntry': ['নতুন এন্ট্রি', 'New entry'],
  'adm.eduMgmt': ['শিক্ষা প্রতিষ্ঠান ব্যবস্থাপনা', 'Education Management'], 'adm.addInst': ['নতুন প্রতিষ্ঠান', 'New institution'],
  'adm.servMgmt': ['সেবা ও দপ্তর ব্যবস্থাপনা', 'Services Management'], 'adm.addServ': ['নতুন সেবা', 'New service'],
  'adm.noticeMgmt': ['নোটিশ ব্যবস্থাপনা', 'Notice Management'], 'adm.addNotice': ['নতুন নোটিশ', 'New notice'],
  'adm.galleryMgmt': ['গ্যালারি ব্যবস্থাপনা', 'Gallery Management'], 'adm.addPhoto': ['নতুন ছবি', 'New photo'],
  'adm.searchPh': ['খুঁজুন…', 'Search…'],
  'adm.thName': ['নাম', 'Name'], 'adm.thCat': ['ক্যাটাগরি', 'Category'], 'adm.thOwner': ['স্বত্বাধিকারী', 'Owner'],
  'adm.thPhone': ['ফোন', 'Phone'], 'adm.thAddress': ['ঠিকানা', 'Address'], 'adm.thActions': ['অ্যাকশন', 'Actions'],
  'adm.thItem': ['পণ্য', 'Item'], 'adm.thUnit': ['পরিমাণ', 'Unit'], 'adm.thPrice': ['দাম', 'Price'],
  'adm.thPrev': ['পূর্বের', 'Prev'], 'adm.thDate': ['তারিখ', 'Date'], 'adm.thType': ['ধরন', 'Type'],
  'adm.thHours': ['সময়', 'Hours'], 'adm.thHead': ['প্রধান', 'Head'], 'adm.thEst': ['প্রতিষ্ঠা', 'Est.'],
  'adm.thOfficial': ['দায়িত্বপ্রাপ্ত', 'Official'], 'adm.thTitle': ['শিরোনাম', 'Title'],
  'adm.thPriority': ['অগ্রাধিকার', 'Priority'], 'adm.thImage': ['ছবি', 'Image'],
  'adm.siteIdentity': ['সাইট পরিচিতি', 'Site Identity'], 'adm.fSiteBn': ['সাইটের নাম (বাংলা)', 'Site name (Bangla)'],
  'adm.fSiteEn': ['Site Name (English)', 'Site name (English)'], 'adm.fTagBn': ['ট্যাগলাইন (বাংলা)', 'Tagline (Bangla)'],
  'adm.fTagEn': ['Tagline (English)', 'Tagline (English)'], 'adm.fHeroBn': ['হিরো শিরোনাম (বাংলা)', 'Hero title (Bangla)'],
  'adm.fHeroEn': ['Hero Title (English)', 'Hero title (English)'], 'adm.fHeroSubBn': ['হিরো বিবরণ (বাংলা)', 'Hero text (Bangla)'],
  'adm.fHeroSubEn': ['Hero Description (English)', 'Hero text (English)'],
  'adm.socialLinks': ['সোশ্যাল লিংক', 'Social Links'], 'adm.fPhone': ['ফোন', 'Phone'],
  'adm.fAddressBn': ['ঠিকানা (বাংলা)', 'Address (Bangla)'], 'adm.fAddressEn': ['Address (English)', 'Address (English)'],
  'adm.emergencyMgmt': ['জরুরি যোগাযোগ', 'Emergency Contacts'],
  'adm.accountSecurity': ['অ্যাকাউন্ট ও নিরাপত্তা', 'Account & Security'],
  'adm.fNewUser': ['নতুন ইউজারনেম', 'New username'], 'adm.fNewPass': ['নতুন পাসওয়ার্ড', 'New password'],
  'adm.fConfirmPass': ['পাসওয়ার্ড পুনরায় লিখুন', 'Confirm password'],
  'adm.dataMgmt': ['ডেটা পরিচালনা', 'Data Management'],
  'adm.dataDesc': ['সব তথ্য আপনার ব্রাউজারে সংরক্ষিত হয়। ডেমো ডেটা রিসেট করলে সব পরিবর্তন মুছে যাবে।', 'All data is stored in your browser. Resetting demo data removes all changes.'],
  'adm.resetData': ['ডেমো ডেটা রিসেট করুন', 'Reset demo data']
};
function L(key) { const p = T[key]; return p ? B(p[0], p[1]) : key; }
function applyStaticI18n() {
  document.documentElement.lang = state.lang === 'en' ? 'en' : 'bn';
  $$('[data-i18n]').forEach((n) => { n.textContent = L(n.getAttribute('data-i18n')); });
  $$('[data-i18n-ph]').forEach((n) => { n.setAttribute('placeholder', L(n.getAttribute('data-i18n-ph'))); });
  $$('[data-i18n-html]').forEach((n) => { n.innerHTML = L(n.getAttribute('data-i18n-html')); });
}
function toggleLang() {
  state.lang = state.lang === 'en' ? 'bn' : 'en';
  try { localStorage.setItem('jcp_lang', state.lang); } catch (e) { /* ignore */ }
  $$('.lang-btn').forEach((b) => { b.textContent = state.lang === 'en' ? 'বাং' : 'EN'; });
  applyStaticI18n();
  renderPublicAll();
  if (adminState.active) renderAdminAll();
}
function applyTheme(t) {
  state.theme = t === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  try { localStorage.setItem('jcp_theme', state.theme); } catch (e) { /* ignore */ }
  $$('.theme-btn .t-ico').forEach((ic) => { ic.textContent = state.theme === 'dark' ? '☀️' : '🌙'; });
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#0e1611' : '#0a5b39');
}
function toggleTheme() { applyTheme(state.theme === 'dark' ? 'light' : 'dark'); }

/* ============================================================
   GROUP 1 — DATA STORAGE & SYNCHRONIZATION (shared data layer)
   ============================================================ */
const STORAGE_KEY = 'jcp_portal_db_v2';

const CATS = {
  business: [
    { v: 'grocery', bn: 'মুদি', en: 'Grocery', ico: '🛒' },
    { v: 'electronics', bn: 'ইলেকট্রনিক্স', en: 'Electronics', ico: '📱' },
    { v: 'clothing', bn: 'পোশাক', en: 'Clothing', ico: '👕' },
    { v: 'agriculture', bn: 'কৃষি', en: 'Agriculture', ico: '🌾' },
    { v: 'hardware', bn: 'হার্ডওয়্যার', en: 'Hardware', ico: '🔧' },
    { v: 'restaurant', bn: 'রেস্টুরেন্ট', en: 'Restaurant', ico: '🍽️' }
  ],
  health: [
    { v: 'hospital', bn: 'হাসপাতাল', en: 'Hospital', ico: '🏥' },
    { v: 'pharmacy', bn: 'ফার্মেসি', en: 'Pharmacy', ico: '💊' },
    { v: 'doctor', bn: 'চিকিৎসক', en: 'Doctor', ico: '🩺' },
    { v: 'diagnostic', bn: 'ডায়াগনস্টিক', en: 'Diagnostic', ico: '🧪' }
  ],
  edu: [
    { v: 'school', bn: 'স্কুল', en: 'School', ico: '🏫' },
    { v: 'college', bn: 'কলেজ', en: 'College', ico: '🎓' },
    { v: 'madrasa', bn: 'মাদ্রাসা', en: 'Madrasah', ico: '📖' },
    { v: 'training', bn: 'প্রশিক্ষণ', en: 'Training', ico: '🛠️' }
  ],
  service: [
    { v: 'government', bn: 'সরকারি', en: 'Government', ico: '🏛️' },
    { v: 'bank', bn: 'ব্যাংক', en: 'Bank', ico: '🏦' },
    { v: 'utility', bn: 'উপযোগিতা', en: 'Utility', ico: '⚡' },
    { v: 'ngo', bn: 'এনজিও', en: 'NGO', ico: '🤝' },
    { v: 'transport', bn: 'পরিবহন', en: 'Transport', ico: '🚌' }
  ],
  notice: [
    { v: 'admission', bn: 'ভর্তি', en: 'Admission', ico: '📝' },
    { v: 'exam', bn: 'পরীক্ষা', en: 'Exam', ico: '📋' },
    { v: 'event', bn: 'ইভেন্ট', en: 'Event', ico: '🎪' },
    { v: 'holiday', bn: 'ছুটি', en: 'Holiday', ico: '📅' },
    { v: 'government', bn: 'সরকারি', en: 'Government', ico: '🏛️' },
    { v: 'health', bn: 'স্বাস্থ্য', en: 'Health', ico: '❤️' }
  ],
  gallery: [
    { v: 'nature', bn: 'প্রকৃতি', en: 'Nature', ico: '🌿' },
    { v: 'market', bn: 'বাজার', en: 'Market', ico: '🛒' },
    { v: 'education', bn: 'শিক্ষা', en: 'Education', ico: '🏫' },
    { v: 'event', bn: 'ইভেন্ট', en: 'Event', ico: '🎪' },
    { v: 'landmark', bn: 'ল্যান্ডমার্ক', en: 'Landmark', ico: '🕌' }
  ]
};
const catInfo = (group, v) => CATS[group].find((c) => c.v === v) || { v: v, bn: v, en: v, ico: '🏷️' };
const catName = (c) => (state.lang === 'en' ? c.en : c.bn);

function seedData() {
  return {
    settings: {
      siteNameBn: 'প্রিয় তুলসীপুর', siteNameEn: 'Priyo Tulsipur',
      taglineBn: 'আমাদের গ্রামের স্মার্ট ডিজিটাল পোর্টাল', taglineEn: "Our village's smart digital portal",
      heroTitleBn: 'তুলসীপুরের সব তথ্য, এক জায়গায়', heroTitleEn: 'Everything about Tulsipur, in one place',
      heroSubBn: 'বাজার, স্বাস্থ্য, শিক্ষা ও সেবার নির্ভরযোগ্য তথ্য — আপনার নিজের গ্রাম তুলসীপুরের ডিজিটাল পোর্টাল।',
      heroSubEn: "Trusted information on markets, healthcare, education and services — your own village Tulsipur's digital portal.",
      adminUsername: 'admin', adminPassword: 'admin123'
    },
    social: {
      facebook: 'https://www.facebook.com/groups/priyotulsipur',
      youtube: 'https://www.youtube.com/@priyotulsipur',
      whatsapp: 'https://wa.me/8801712000000',
      email: 'hello@priyotulsipur.example',
      phone: '+880 1712-000000',
      addressBn: 'তুলসীপুর সদর, বাংলাদেশ', addressEn: 'Tulsipur Sadar, Bangladesh'
    },
    businesses: [
      { id: 'biz-1', nameBn: 'রহমান জেনারেল স্টোর', nameEn: 'Rahman General Store', category: 'grocery', ownerBn: 'মোঃ রহমান আলী', ownerEn: 'Md. Rahman Ali', phone: '01712-345601', addressBn: 'কলেজ রোড, তুলসীপুর', addressEn: 'College Road, Tulsipur', hoursBn: 'সকাল ৮:০০ – রাত ১০:০০', hoursEn: '8:00 AM – 10:00 PM', descriptionBn: 'দৈনন্দিন নিত্যপ্রয়োজনীয় পণ্য, মুদি ও খাদ্যসামগ্রীর নির্ভরযোগ্য দোকান। পাইকারি ও খুচরা বিক্রয় সুবিধা রয়েছে।', descriptionEn: 'A trusted grocery shop for daily necessities. Wholesale and retail available.' },
      { id: 'biz-2', nameBn: 'তুলসীপুর ইলেকট্রনিক্স', nameEn: 'Tulsipur Electronics', category: 'electronics', ownerBn: 'সাইফুল ইসলাম', ownerEn: 'Saiful Islam', phone: '01712-345602', addressBn: 'স্টেশন রোড, তুলসীপুর', addressEn: 'Station Road, Tulsipur', hoursBn: 'সকাল ৯:০০ – রাত ৯:০০', hoursEn: '9:00 AM – 9:00 PM', descriptionBn: 'টিভি, ফ্রিজ, ফ্যান ও গৃহস্থালি ইলেকট্রনিক্স পণ্যের বিশাল সংগ্রহ। ওয়ারেন্টিসহ বিক্রয় ও সার্ভিসিং।', descriptionEn: 'A wide range of TVs, fridges, fans and home electronics. Sales and servicing with warranty.' },
      { id: 'biz-3', nameBn: 'নিউ ফ্যাশন হাউস', nameEn: 'New Fashion House', category: 'clothing', ownerBn: 'লিপি আক্তার', ownerEn: 'Lipi Akter', phone: '01712-345603', addressBn: 'বাসস্ট্যান্ড মোড়, তুলসীপুর', addressEn: 'Bus Stand More, Tulsipur', hoursBn: 'সকাল ১০:০০ – রাত ৯:৩০', hoursEn: '10:00 AM – 9:30 PM', descriptionBn: 'পুরুষ, নারী ও শিশুদের পোশাক, থ্রি-পিস ও পাঞ্জাবির আধুনিক কালেকশন।', descriptionEn: 'Modern clothing collections for men, women and children — three-piece, panjabi and more.' },
      { id: 'biz-4', nameBn: 'কৃষি সেবা কেন্দ্র', nameEn: 'Krishi Seba Kendra', category: 'agriculture', ownerBn: 'আব্দুল করিম', ownerEn: 'Abdul Karim', phone: '01712-345604', addressBn: 'কৃষি বাজার, তুলসীপুর', addressEn: 'Krishi Market, Tulsipur', hoursBn: 'সকাল ৮:০০ – সন্ধ্যা ৭:০০', hoursEn: '8:00 AM – 7:00 PM', descriptionBn: 'বীজ, সার, কীটনাশক ও কৃষি যন্ত্রপাতি। কৃষকদের জন্য বিশেষ পরামর্শ সেবা।', descriptionEn: 'Seeds, fertiliser, pesticides and farm equipment. Advisory service for farmers.' },
      { id: 'biz-5', nameBn: 'মেসার্স হার্ডওয়্যার', nameEn: 'M/s Hardware', category: 'hardware', ownerBn: 'জাহাঙ্গীর আলম', ownerEn: 'Jahangir Alam', phone: '01712-345605', addressBn: 'পুরাতন বাজার, তুলসীপুর', addressEn: 'Old Market, Tulsipur', hoursBn: 'সকাল ৯:০০ – রাত ৮:০০', hoursEn: '9:00 AM – 8:00 PM', descriptionBn: 'সিমেন্ট, রড, পাইপ ও নির্মাণ সামগ্রীর পাইকারি ও খুচরা বিক্রয় কেন্দ্র।', descriptionEn: 'Wholesale and retail of cement, rods, pipes and construction materials.' },
      { id: 'biz-6', nameBn: 'তানভীর রেস্টুরেন্ট', nameEn: 'Tanvir Restaurant', category: 'restaurant', ownerBn: 'তানভীর হোসেন', ownerEn: 'Tanvir Hossain', phone: '01712-345606', addressBn: 'হাইওয়ে রোড, তুলসীপুর', addressEn: 'Highway Road, Tulsipur', hoursBn: 'সকাল ৭:০০ – রাত ১১:০০', hoursEn: '7:00 AM – 11:00 PM', descriptionBn: 'পরিচ্ছন্ন পরিবেশে খাবার, বিরিয়ানি, কাচ্চি ও পারিবারিক ভোজনের সুবিধা।', descriptionEn: 'Clean dining with biriyani, kacchi and family seating arrangements.' },
      { id: 'biz-7', nameBn: 'সিটি মোবাইল হাউস', nameEn: 'City Mobile House', category: 'electronics', ownerBn: 'রুবেল মিয়া', ownerEn: 'Rubel Mia', phone: '01712-345607', addressBn: 'কলেজ রোড, তুলসীপুর', addressEn: 'College Road, Tulsipur', hoursBn: 'সকাল ১০:০০ – রাত ৯:০০', hoursEn: '10:00 AM – 9:00 PM', descriptionBn: 'স্মার্টফোন, এক্সেসরিজ ও মোবাইল সার্ভিসিং। সব ব্র্যান্ডের অফিসিয়াল পণ্য।', descriptionEn: 'Smartphones, accessories and mobile servicing. Official products of all brands.' },
      { id: 'biz-8', nameBn: 'ঈদ গার্মেন্টস', nameEn: 'Eid Garments', category: 'clothing', ownerBn: 'সাবরিনা ইয়াসমিন', ownerEn: 'Sabrina Yasmin', phone: '01712-345608', addressBn: 'পৌর মার্কেট, তুলসীপুর', addressEn: 'Poura Market, Tulsipur', hoursBn: 'সকাল ১০:০০ – রাত ৯:০০', hoursEn: '10:00 AM – 9:00 PM', descriptionBn: 'নারী ও শিশুদের পোশাকের কালেকশন, বিশেষ উৎসবের অফার।', descriptionEn: "Women's and children's clothing with special festival offers." }
    ],
    marketPrices: [
      { id: 'mp-1', itemBn: 'চাল (মিনিকেট)', itemEn: 'Rice (Miniket)', unitBn: 'কেজি', unitEn: 'kg', price: 68, prevPrice: 66, date: '2026-12-10' },
      { id: 'mp-2', itemBn: 'আটা', itemEn: 'Flour', unitBn: 'কেজি', unitEn: 'kg', price: 55, prevPrice: 55, date: '2026-12-10' },
      { id: 'mp-3', itemBn: 'মুগ ডাল', itemEn: 'Moong Lentil', unitBn: 'কেজি', unitEn: 'kg', price: 132, prevPrice: 128, date: '2026-12-10' },
      { id: 'mp-4', itemBn: 'সয়াবিন তেল', itemEn: 'Soybean Oil', unitBn: 'লিটার', unitEn: 'litre', price: 168, prevPrice: 172, date: '2026-12-10' },
      { id: 'mp-5', itemBn: 'পেঁয়াজ', itemEn: 'Onion', unitBn: 'কেজি', unitEn: 'kg', price: 80, prevPrice: 75, date: '2026-12-10' },
      { id: 'mp-6', itemBn: 'আলু', itemEn: 'Potato', unitBn: 'কেজি', unitEn: 'kg', price: 32, prevPrice: 32, date: '2026-12-10' },
      { id: 'mp-7', itemBn: 'মুরগি (দেশি)', itemEn: 'Chicken (Local)', unitBn: 'কেজি', unitEn: 'kg', price: 280, prevPrice: 285, date: '2026-12-10' },
      { id: 'mp-8', itemBn: 'ডিম', itemEn: 'Egg', unitBn: 'পিস', unitEn: 'piece', price: 7, prevPrice: 6, date: '2026-12-10' },
      { id: 'mp-9', itemBn: 'রুই মাছ', itemEn: 'Rohu Fish', unitBn: 'কেজি', unitEn: 'kg', price: 320, prevPrice: 315, date: '2026-12-10' },
      { id: 'mp-10', itemBn: 'চিনি', itemEn: 'Sugar', unitBn: 'কেজি', unitEn: 'kg', price: 128, prevPrice: 128, date: '2026-12-10' }
    ],
    healthcare: [
      { id: 'hc-1', nameBn: 'তুলসীপুর ২৫০ শয্যা সদর হাসপাতাল', nameEn: 'Tulsipur 250-Bed Sadar Hospital', type: 'hospital', phone: '01712-345701', addressBn: 'হাসপাতাল রোড, তুলসীপুর', addressEn: 'Hospital Road, Tulsipur', hoursBn: '২৪ ঘণ্টা', hoursEn: '24 hours', specialtyBn: '', specialtyEn: '', descriptionBn: 'এলাকার প্রধান সরকারি হাসপাতাল। জরুরি বিভাগ, শল্য চিকিৎসা ও ডায়াগনস্টিক সেবাসহ সম্পূর্ণ চিকিৎসা সুবিধা।', descriptionEn: 'The main government hospital of the area. Emergency, surgery and diagnostic services.' },
      { id: 'hc-2', nameBn: 'তুলসীপুর উপজেলা স্বাস্থ্য কমপ্লেক্স', nameEn: 'Tulsipur Upazila Health Complex', type: 'hospital', phone: '01712-345702', addressBn: 'সদর, তুলসীপুর', addressEn: 'Sadar, Tulsipur', hoursBn: '২৪ ঘণ্টা (জরুরি)', hoursEn: '24 hours (emergency)', specialtyBn: '', specialtyEn: '', descriptionBn: 'প্রাথমিক ও পারিবারিক স্বাস্থ্য সেবা, টিকাদান ও মা-শিশু স্বাস্থ্য কার্যক্রম।', descriptionEn: 'Primary and family healthcare, vaccination and mother-child health services.' },
      { id: 'hc-3', nameBn: 'লাইফলাইন ডায়াগনস্টিক সেন্টার', nameEn: 'Lifeline Diagnostic Centre', type: 'diagnostic', phone: '01712-345703', addressBn: 'স্টেশন রোড, তুলসীপুর', addressEn: 'Station Road, Tulsipur', hoursBn: 'সকাল ৭:০০ – রাত ১০:০০', hoursEn: '7:00 AM – 10:00 PM', specialtyBn: '', specialtyEn: '', descriptionBn: 'আধুনিক প্যাথলজি, এক্স-রে, আল্ট্রাসনোগ্রাফি ও ইসিজি পরীক্ষার সুবিধা।', descriptionEn: 'Modern pathology, X-ray, ultrasonography and ECG facilities.' },
      { id: 'hc-4', nameBn: 'সেবা ফার্মেসি', nameEn: 'Seba Pharmacy', type: 'pharmacy', phone: '01712-345704', addressBn: 'কলেজ রোড, তুলসীপুর', addressEn: 'College Road, Tulsipur', hoursBn: 'সকাল ৮:০০ – রাত ১১:০০', hoursEn: '8:00 AM – 11:00 PM', specialtyBn: '', specialtyEn: '', descriptionBn: 'অরিজিনাল ওষুধের নির্ভরযোগ্য দোকান। ব্র্যান্ডেড ও জেনেরিক ওষুধ পাওয়া যায়।', descriptionEn: 'Trusted pharmacy for authentic medicines — branded and generic.' },
      { id: 'hc-5', nameBn: 'আরোগ্য ফার্মেসি', nameEn: 'Arogya Pharmacy', type: 'pharmacy', phone: '01712-345705', addressBn: 'বাসস্ট্যান্ড, তুলসীপুর', addressEn: 'Bus Stand, Tulsipur', hoursBn: '২৪ ঘণ্টা', hoursEn: '24 hours', specialtyBn: '', specialtyEn: '', descriptionBn: 'রাত-দিন খোলা ফার্মেসি। জরুরি ওষুধ ও মেডিকেল সহায়তা।', descriptionEn: 'Open day and night. Emergency medicines and medical assistance.' },
      { id: 'hc-6', nameBn: 'ডা. নাসরিন সুলতানা', nameEn: 'Dr. Nasrin Sultana', type: 'doctor', phone: '01712-345706', addressBn: 'মহিলা চিকিৎসা কেন্দ্র, সদর', addressEn: "Women's Medical Centre, Sadar", hoursBn: 'বিকাল ৪:০০ – রাত ৮:০০', hoursEn: '4:00 PM – 8:00 PM', specialtyBn: 'স্ত্রীরোগ বিশেষজ্ঞ', specialtyEn: 'Gynecologist', descriptionBn: 'এমবিবিএস, এফসিপিএস (গাইনী)। ১৫ বছরের অভিজ্ঞতায় মাতৃ ও শিশু স্বাস্থ্য সেবা।', descriptionEn: 'MBBS, FCPS (Gynae). Maternal and child healthcare with 15 years of experience.' },
      { id: 'hc-7', nameBn: 'ডা. মাহবুব হাসান', nameEn: 'Dr. Mahbub Hasan', type: 'doctor', phone: '01712-345707', addressBn: 'সিটি কেয়ার ক্লিনিক, সদর', addressEn: 'City Care Clinic, Sadar', hoursBn: 'সন্ধ্যা ৫:০০ – রাত ৯:০০', hoursEn: '5:00 PM – 9:00 PM', specialtyBn: 'মেডিসিন বিশেষজ্ঞ', specialtyEn: 'Medicine Specialist', descriptionBn: 'এমবিবিএস, এফসিপিএস (মেডিসিন)। ডায়াবেটিস, উচ্চ রক্তচাপ ও সাধারণ রোগ চিকিৎসা।', descriptionEn: 'MBBS, FCPS (Medicine). Diabetes, hypertension and general medicine.' },
      { id: 'hc-8', nameBn: 'ডা. সাবিহা রহমান', nameEn: 'Dr. Sabiha Rahman', type: 'doctor', phone: '01712-345708', addressBn: 'শিশু কেয়ার, কলেজ রোড', addressEn: 'Child Care, College Road', hoursBn: 'সকাল ১০:০০ – দুপুর ২:০০', hoursEn: '10:00 AM – 2:00 PM', specialtyBn: 'শিশু বিশেষজ্ঞ', specialtyEn: 'Pediatrician', descriptionBn: 'এমবিবিএস, ডিসিএইচ। নবজাতক ও শিশুদের স্বাস্থ্য সেবা ও টিকাদান পরামর্শ।', descriptionEn: 'MBBS, DCH. Newborn and child healthcare with vaccination guidance.' }
    ],
    education: [
      { id: 'ed-1', nameBn: 'তুলসীপুর সরকারি উচ্চ বিদ্যালয়', nameEn: 'Tulsipur Government High School', type: 'school', headBn: 'মোঃ আনোয়ার হোসেন, প্রধান শিক্ষক', headEn: 'Md. Anwar Hossain, Head Teacher', phone: '01712-345801', addressBn: 'সদর, তুলসীপুর', addressEn: 'Sadar, Tulsipur', est: '1962', descriptionBn: 'এলাকার অন্যতম প্রাচীন ও সমৃদ্ধ সরকারি বিদ্যালয়। উন্নত একাডেমিক রেকর্ড ও সহ-শিক্ষা কার্যক্রম।', descriptionEn: 'One of the oldest and most reputed schools in the area, with strong academics and co-curriculars.' },
      { id: 'ed-2', nameBn: 'তুলসীপুর সরকারি কলেজ', nameEn: 'Tulsipur Government College', type: 'college', headBn: 'অধ্যাপক মোঃ শফিকুল ইসলাম, অধ্যক্ষ', headEn: 'Prof. Md. Shafiqul Islam, Principal', phone: '01712-345802', addressBn: 'কলেজ রোড, তুলসীপুর', addressEn: 'College Road, Tulsipur', est: '1966', descriptionBn: 'স্নাতক ও স্নাতকোত্তর পর্যায়ে বিজ্ঞান, ব্যবসায় শিক্ষা ও মানবিক বিভাগ চালু রয়েছে।', descriptionEn: 'Honours and masters programmes in science, business studies and humanities.' },
      { id: 'ed-3', nameBn: 'নূরনগর আলিম মাদ্রাসা', nameEn: 'Nurnagar Alim Madrasah', type: 'madrasa', headBn: 'মাওলানা আব্দুর রহমান, সুপার', headEn: 'Maulana Abdur Rahman, Superintendent', phone: '01712-345803', addressBn: 'নূরনগর, তুলসীপুর', addressEn: 'Nurnagar, Tulsipur', est: '1978', descriptionBn: 'ধর্মীয় ও আধুনিক শিক্ষার সমন্বয়ে স্বীকৃত আলিম মাদ্রাসা। হিফজ ও কারিগরি বিভাগসহ।', descriptionEn: 'Recognised Alim madrasah combining religious and modern education, with hifz and technical sections.' },
      { id: 'ed-4', nameBn: 'শহীদ স্মৃতি উচ্চ বিদ্যালয়', nameEn: 'Shaheed Smriti High School', type: 'school', headBn: 'মোঃ রফিকুল ইসলাম, প্রধান শিক্ষক', headEn: 'Md. Rafiqul Islam, Head Teacher', phone: '01712-345804', addressBn: 'পুরাতন বাজার, তুলসীপুর', addressEn: 'Old Market, Tulsipur', est: '1971', descriptionBn: 'মুক্তিযুদ্ধের চেতনায় প্রতিষ্ঠিত বিদ্যালয়। বিজ্ঞান ল্যাব ও কম্পিউটার ল্যাব সুবিধা।', descriptionEn: 'Founded in the spirit of the Liberation War. Science and computer labs available.' },
      { id: 'ed-5', nameBn: 'আনোয়ারা বালিকা উচ্চ বিদ্যালয়', nameEn: "Anwara Girls' High School", type: 'school', headBn: 'মোছা. শাহানা পারভীন, প্রধান শিক্ষক', headEn: 'Ms. Shahana Parvin, Head Teacher', phone: '01712-345805', addressBn: 'সদর, তুলসীপুর', addressEn: 'Sadar, Tulsipur', est: '1985', descriptionBn: 'বালিকা শিক্ষায় নিবেদিত প্রতিষ্ঠান। বৃত্তি ও দক্ষতা উন্নয়ন কার্যক্রম চালু রয়েছে।', descriptionEn: 'Dedicated to girls’ education, with scholarships and skill-development programmes.' },
      { id: 'ed-6', nameBn: 'তুলসীপুর পলিটেকনিক ইনস্টিটিউট', nameEn: 'Tulsipur Polytechnic Institute', type: 'training', headBn: 'ইঞ্জি. মোঃ কামরুল হাসান, অধ্যক্ষ', headEn: 'Engr. Md. Kamrul Hasan, Principal', phone: '01712-345806', addressBn: 'ইন্ডাস্ট্রিয়াল এরিয়া, তুলসীপুর', addressEn: 'Industrial Area, Tulsipur', est: '1995', descriptionBn: 'কারিগরি ও বৃত্তিমূলক শিক্ষায় ডিপ্লোমা প্রোগ্রাম — সিভিল, ইলেকট্রিক্যাল ও কম্পিউটার।', descriptionEn: 'Diploma programmes in civil, electrical and computer engineering.' },
      { id: 'ed-7', nameBn: 'টাউন মডেল কলেজ', nameEn: 'Town Model College', type: 'college', headBn: 'অধ্যাপক নূরুল ইসলাম, অধ্যক্ষ', headEn: 'Prof. Nurul Islam, Principal', phone: '01712-345807', addressBn: 'হাইওয়ে রোড, তুলসীপুর', addressEn: 'Highway Road, Tulsipur', est: '2001', descriptionBn: 'আধুনিক শিক্ষা পরিবেশে এইচএসসি ও স্নাতক পর্যায়ের শিক্ষা কার্যক্রম।', descriptionEn: 'HSC and degree level education in a modern learning environment.' },
      { id: 'ed-8', nameBn: 'বনপুকুর কারিগরি প্রশিক্ষণ কেন্দ্র', nameEn: 'Bonpukur Technical Training Centre', type: 'training', headBn: 'মোঃ জাকির হোসেন, পরিচালক', headEn: 'Md. Zakir Hossain, Director', phone: '01712-345808', addressBn: 'বনপুকুর, তুলসীপুর', addressEn: 'Bonpukur, Tulsipur', est: '2010', descriptionBn: 'দক্ষ জনবল তৈরিতে সংক্ষিপ্ত মেয়াদি কারিগরি প্রশিক্ষণ ও সার্টিফিকেট কোর্স।', descriptionEn: 'Short-term technical training and certificate courses for skilled careers.' }
    ],
    services: [
      { id: 'sv-1', nameBn: 'উপজেলা নির্বাহী অফিসার কার্যালয়', nameEn: 'Upazila Nirbahi Officer (UNO) Office', type: 'government', officialBn: 'মোঃ শাহাদাত হোসেন, ইউএনও', officialEn: 'Md. Shahadat Hossain, UNO', phone: '01712-345901', addressBn: 'উপজেলা কমপ্লেক্স, তুলসীপুর', addressEn: 'Upazila Complex, Tulsipur', hoursBn: 'সকাল ৯:০০ – বিকাল ৫:০০', hoursEn: '9:00 AM – 5:00 PM', descriptionBn: 'উপজেলা পর্যায়ের প্রশাসনিক সেবা, সনদ, নাগরিক সেবা ও জরুরি ব্যবস্থাপনা।', descriptionEn: 'Upazila-level administration, certificates, citizen services and emergency management.' },
      { id: 'sv-2', nameBn: 'ইউনিয়ন পরিষদ কার্যালয়', nameEn: 'Union Parishad Office', type: 'government', officialBn: 'চেয়ারম্যান, ইউনিয়ন পরিষদ', officialEn: 'Chairman, Union Parishad', phone: '01712-345902', addressBn: 'ইউনিয়ন সদর, তুলসীপুর', addressEn: 'Union Sadar, Tulsipur', hoursBn: 'সকাল ৯:০০ – বিকাল ৫:০০', hoursEn: '9:00 AM – 5:00 PM', descriptionBn: 'স্থানীয় সরকার সেবা, ভূমি সনদ, জন্ম-মৃত্যু নিবন্ধন ও নাগরিক অভিযোগ প্রতিকার।', descriptionEn: 'Local government services, land records, birth-death registration and grievance handling.' },
      { id: 'sv-3', nameBn: 'সোনালী ব্যাংক, তুলসীপুর শাখা', nameEn: 'Sonali Bank, Tulsipur Branch', type: 'bank', officialBn: 'মোঃ মিজানুর রহমান, ব্যাংক ম্যানেজার', officialEn: 'Md. Mizanur Rahman, Manager', phone: '01712-345903', addressBn: 'মেইন রোড, তুলসীপুর', addressEn: 'Main Road, Tulsipur', hoursBn: 'সকাল ৯:৩০ – বিকাল ৪:০০', hoursEn: '9:30 AM – 4:00 PM', descriptionBn: 'সঞ্চয়, ঋণ, রেমিট্যান্স ও সরকারি আর্থিক সেবার নির্ভরযোগ্য কেন্দ্র।', descriptionEn: 'Savings, loans, remittance and government financial services.' },
      { id: 'sv-4', nameBn: 'গ্রামীণ ব্যাংক, সদর শাখা', nameEn: 'Grameen Bank, Sadar Branch', type: 'bank', officialBn: 'শাখা ব্যবস্থাপক', officialEn: 'Branch Manager', phone: '01712-345904', addressBn: 'সদর, তুলসীপুর', addressEn: 'Sadar, Tulsipur', hoursBn: 'সকাল ৯:০০ – বিকাল ৪:০০', hoursEn: '9:00 AM – 4:00 PM', descriptionBn: 'ক্ষুদ্র ঋণ, সঞ্চয় কর্মসূচি ও গ্রামীণ অর্থনৈতিক উন্নয়ন সেবা।', descriptionEn: 'Micro-credit, savings programmes and rural economic development.' },
      { id: 'sv-5', nameBn: 'পল্লী বিদ্যুৎ সমিতি, তুলসীপুর', nameEn: 'Palli Bidyut Samity, Tulsipur', type: 'utility', officialBn: 'নির্বাহী প্রকৌশলীর কার্যালয়', officialEn: 'Executive Engineer Office', phone: '01712-345905', addressBn: 'বিদ্যুৎ ভবন, তুলসীপুর', addressEn: 'Bidyut Bhaban, Tulsipur', hoursBn: 'সকাল ৯:০০ – বিকাল ৫:০০', hoursEn: '9:00 AM – 5:00 PM', descriptionBn: 'বিদ্যুৎ সংযোগ, বিল পরিশোধ ও জরুরি বিদ্যুৎ সেবার অভিযোগ নিষ্পত্তি।', descriptionEn: 'Electricity connections, bill payments and emergency complaint resolution.' },
      { id: 'sv-6', nameBn: 'জননী কল্যাণ সমিতি', nameEn: 'Jonny Kallyan Somity', type: 'ngo', officialBn: 'পরিচালক, জননী কল্যাণ সমিতি', officialEn: 'Director, Jonny Kallyan Somity', phone: '01712-345906', addressBn: 'সদর, তুলসীপুর', addressEn: 'Sadar, Tulsipur', hoursBn: 'সকাল ৯:০০ – বিকাল ৫:০০', hoursEn: '9:00 AM – 5:00 PM', descriptionBn: 'নারীর ক্ষমতায়ন, শিক্ষা ও স্বাস্থ্য সচেতনতামূলক সামাজিক উন্নয়ন কার্যক্রম।', descriptionEn: 'Women’s empowerment, education and health-awareness development programmes.' },
      { id: 'sv-7', nameBn: 'তুলসীপুর আন্তঃনগর বাস কাউন্টার', nameEn: 'Tulsipur Inter-District Bus Counter', type: 'transport', officialBn: 'কাউন্টার ব্যবস্থাপক', officialEn: 'Counter Manager', phone: '01712-345907', addressBn: 'বাসস্ট্যান্ড, তুলসীপুর', addressEn: 'Bus Stand, Tulsipur', hoursBn: 'সকাল ৬:০০ – রাত ১১:০০', hoursEn: '6:00 AM – 11:00 PM', descriptionBn: 'ঢাকা ও অন্যান্য জেলায় আন্তঃনগর বাস সার্ভিসের টিকিট ও সময়সূচি।', descriptionEn: 'Tickets and schedules for inter-district bus services to Dhaka and beyond.' }
    ],
    notices: [
      { id: 'nt-1', titleBn: 'সরকারি উচ্চ বিদ্যালয়ে ভর্তি বিজ্ঞপ্তি ২০২৭', titleEn: 'Admission Notice 2027 — Government High School', category: 'admission', date: '2026-12-08', priority: 'high', contentBn: 'আগামী শিক্ষাবর্ষ ২০২৭ সালের ষষ্ঠ শ্রেণিতে ভর্তির জন্য আবেদন গ্রহণ চলছে। আবেদনের শেষ তারিখ ৩১ ডিসেম্বর ২০২৬।\n\n• আবেদন ফি: ৩০০ টাকা\n• যোগ্যতা: পঞ্চম শ্রেণি পাশ\n• ফল প্রকাশ: ১৫ জানুয়ারি ২০২৭\n\nবিস্তারিত তথ্যের জন্য বিদ্যালয় অফিসে যোগাযোগ করুন।', contentEn: 'Applications are open for Class Six admission for the 2027 academic year. Deadline: 31 December 2026.\n\n• Application fee: BDT 300\n• Eligibility: passed Class Five\n• Results: 15 January 2027\n\nContact the school office for details.' },
      { id: 'nt-2', titleBn: 'অনলাইন জন্ম-মৃত্যু নিবন্ধন সেবা চালু', titleEn: 'Online Birth & Death Registration Service Launched', category: 'government', date: '2026-12-05', priority: 'normal', contentBn: 'তুলসীপুরে অনলাইনভাবে জন্ম ও মৃত্যু নিবন্ধনের সেবা চালু হয়েছে। নাগরিকরা ইউনিয়ন পরিষদ অফিসে গিয়ে সরাসরি অনলাইনে আবেদন করতে পারবেন। প্রয়োজনীয় কাগজপত্র: জাতীয় পরিচয়পত্র, হাসপাতালের সনদ।', contentEn: 'Online birth and death registration has started in Tulsipur. Citizens can apply directly at the Union Parishad office. Required documents: NID and hospital certificate.' },
      { id: 'nt-3', titleBn: 'শীতকালীন স্বাস্থ্য সচেতনতা ক্যাম্পেইন', titleEn: 'Winter Health Awareness Campaign', category: 'health', date: '2026-12-02', priority: 'normal', contentBn: 'শীতকালীন রোগ প্রতিরোধে স্বাস্থ্য বিভাগের উদ্যোগে বিনামূল্যে স্বাস্থ্য পরামর্শ ও ওষুধ বিতরণ কার্যক্রম শুরু হচ্ছে। বিশেষ করে শিশু ও বয়স্কদের জন্য বিনামূল্যে চিকিৎসা পরামর্শ দেওয়া হবে।', contentEn: 'Free health advice and medicine distribution begins for winter disease prevention, especially for children and the elderly.' },
      { id: 'nt-4', titleBn: 'বার্ষিক পরীক্ষা ২০২৬ এর সময়সূচি প্রকাশ', titleEn: 'Annual Exam Routine 2026 Published', category: 'exam', date: '2026-11-28', priority: 'normal', contentBn: 'সকল সরকারি ও বেসরকারি বিদ্যালয়ের বার্ষিক পরীক্ষা ২০২৬ এর সময়সূচি প্রকাশিত হয়েছে। পরীক্ষা শুরু ০৫ জানুয়ারি ২০২৭ থেকে। শিক্ষার্থীরা নিজ নিজ বিদ্যালয় থেকে সময়সূচি সংগ্রহ করতে পারবে।', contentEn: 'The 2026 annual exam routine for all schools has been published. Exams start 5 January 2027. Students can collect routines from their schools.' },
      { id: 'nt-5', titleBn: 'তুলসীপুর মেলা ২০২৬ অনুষ্ঠিত হচ্ছে', titleEn: 'Tulsipur Mela 2026', category: 'event', date: '2026-11-25', priority: 'high', contentBn: 'ঐতিহ্যবাহী তুলসীপুর মেলা ২০২৬ অনুষ্ঠিত হচ্ছে ২৪ থেকে ৩০ ডিসেম্বর পর্যন্ত। মেলায় হস্তশিল্প, খাদ্যস্টল, সাংস্কৃতিক অনুষ্ঠান ও শিশুদের বিনোদনের আয়োজন রয়েছে।', contentEn: 'The traditional Tulsipur Mela 2026 runs from 24 to 30 December — handicrafts, food stalls, cultural programmes and children’s entertainment.' },
      { id: 'nt-6', titleBn: 'মেধাবী শিক্ষার্থীদের জন্য বৃত্তি আবেদন চলছে', titleEn: 'Scholarship Applications Open for Meritorious Students', category: 'admission', date: '2026-11-20', priority: 'normal', contentBn: 'জেলা প্রশাসনের পৃষ্ঠপোষকতায় মেধাবী শিক্ষার্থীদের জন্য বার্ষিক বৃত্তির আবেদন চলছে। আবেদনের শেষ তারিখ ২০ ডিসেম্বর ২০২৬। প্রয়োজনীয় কাগজপত্রসহ উপজেলা শিক্ষা অফিসে আবেদন করুন।', contentEn: 'Annual scholarship applications for meritorious students are open. Deadline: 20 December 2026. Apply at the Upazila Education Office with required documents.' }
    ],
    gallery: [
      { id: 'gl-1', titleBn: 'সকালের বাজার', titleEn: 'Morning Bazaar', category: 'market', date: '2026-11-15', image: '__IMG_G1__' },
      { id: 'gl-2', titleBn: 'আমাদের বিদ্যালয়', titleEn: 'Our School', category: 'education', date: '2026-11-12', image: '__IMG_G2__' },
      { id: 'gl-3', titleBn: 'নদীর সন্ধ্যা', titleEn: 'River at Dusk', category: 'nature', date: '2026-11-10', image: '__IMG_G3__' },
      { id: 'gl-4', titleBn: 'শস্যক্ষেতের সোনালি', titleEn: 'Golden Harvest Fields', category: 'nature', date: '2026-11-08', image: '__IMG_G4__' },
      { id: 'gl-5', titleBn: 'গ্রামের মেলা', titleEn: 'Village Mela', category: 'event', date: '2026-11-05', image: '__IMG_G5__' },
      { id: 'gl-6', titleBn: 'ঐতিহ্যবাহী মসজিদ', titleEn: 'Heritage Mosque', category: 'landmark', date: '2026-11-02', image: '__IMG_G6__' }
    ],
    emergency: [
      { id: 'em-1', nameBn: 'জাতীয় জরুরি সেবা', nameEn: 'National Emergency Service', number: '999' },
      { id: 'em-2', nameBn: 'পুলিশ কন্ট্রোল রুম', nameEn: 'Police Control Room', number: '01320-001122' },
      { id: 'em-3', nameBn: 'ফায়ার সার্ভিস ও সিভিল ডিফেন্স', nameEn: 'Fire Service & Civil Defence', number: '01713-456002' },
      { id: 'em-4', nameBn: 'অ্যাম্বুলেন্স (সদর হাসপাতাল)', nameEn: 'Ambulance — Sadar Hospital', number: '01712-345701' },
      { id: 'em-5', nameBn: 'বিদ্যুৎ জরুরি সেবা', nameEn: 'Electricity Emergency', number: '01713-456004' },
      { id: 'em-6', nameBn: 'দুর্যোগ ব্যবস্থাপনা ও ত্রাণ', nameEn: 'Disaster Management & Relief', number: '01713-456005' },
      { id: 'em-7', nameBn: 'নদী পুলিশ', nameEn: 'River Police', number: '01713-456006' }
    ],
    activity: [
      { id: 'ac-1', textBn: 'পোর্টাল সফলভাবে চালু হয়েছে 🎉', textEn: 'Portal launched successfully 🎉', time: '2026-12-11T09:00:00' },
      { id: 'ac-2', textBn: 'প্রাথমিক ডেমো ডেটা লোড হয়েছে', textEn: 'Initial demo data loaded', time: '2026-12-11T09:00:05' }
    ]
  };
}

function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Object.assign(seedData(), parsed);
    }
  } catch (e) { /* corrupted storage → fresh seed */ }
  return seedData();
}
let DB = loadDB();

/** Single write path: persist → log activity → re-render BOTH interfaces. */
function commit(activityBn, activityEn) {
  if (activityBn) {
    DB.activity = DB.activity || [];
    DB.activity.unshift({ id: uid('ac'), textBn: activityBn, textEn: activityEn || activityBn, time: new Date().toISOString() });
    DB.activity = DB.activity.slice(0, 12);
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DB));
  } catch (e) {
    notify('error', B('সংরক্ষণ ব্যর্থ', 'Save failed'), B('ব্রাউজার স্টোরেজ পূর্ণ — ছবিটি ছোট করে আবার চেষ্টা করুন।', 'Browser storage full — try a smaller image.'));
  }
  renderPublicAll();
  if (adminState.active) renderAdminAll();
}
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) {
    DB = loadDB();
    renderPublicAll();
    if (adminState.active) renderAdminAll();
  }
});

/* ============================================================
   GROUP 2 — MODAL MANAGEMENT (shared) — body scroll refcount
   ============================================================ */
function syncBodyScroll() {
  const open = $$('.ui-modal-overlay:not(.is-hidden)').length + ($('#pub-search-overlay:not(.is-hidden)') ? 1 : 0);
  document.body.classList.toggle('no-scroll', open > 0);
}
function openModal(id) { el(id).classList.remove('is-hidden'); syncBodyScroll(); }
function closeModal(id) { el(id).classList.add('is-hidden'); syncBodyScroll(); }
function closeAllModals() {
  $$('.ui-modal-overlay').forEach((m) => m.classList.add('is-hidden'));
  el('pub-search-overlay').classList.add('is-hidden');
  syncBodyScroll();
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAllModals(); });
document.addEventListener('click', (e) => {
  const closer = e.target.closest('[data-close-modal]');
  if (closer) closeModal(closer.getAttribute('data-close-modal'));
  if (e.target.classList && e.target.classList.contains('ui-modal-overlay')) closeModal(e.target.id);
  if (e.target.id === 'pub-search-overlay') closeAllModals();
});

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

/* ============================================================
   GROUP 6 — DIRECTORY MANAGEMENT (public search & filters)
   ============================================================ */
const DIR_SECTIONS = {
  businesses: { grid: 'pub-market-grid', chips: 'pub-market-chips', q: 'pub-market-q', group: 'business' },
  healthcare: { grid: 'pub-health-grid', chips: 'pub-health-chips', q: 'pub-health-q', group: 'health' },
  education: { grid: 'pub-edu-grid', chips: 'pub-edu-chips', q: 'pub-edu-q', group: 'edu' },
  services: { grid: 'pub-serv-grid', chips: 'pub-serv-chips', q: 'pub-serv-q', group: 'service' }
};
const filterState = {
  businesses: { q: '', cat: 'all' }, healthcare: { q: '', cat: 'all' },
  education: { q: '', cat: 'all' }, services: { q: '', cat: 'all' }, gallery: { cat: 'all' }
};

function dirCard(item, name) {
  const cfg = DIR_SECTIONS[name];
  const cat = catInfo(cfg.group, item.category || item.type);
  return '<article class="pub-card reveal">' +
    '<div class="pub-card-top"><div class="pub-card-ico">' + cat.ico + '</div>' +
    '<div><div class="pub-card-name">' + esc(pick(item, 'name')) + '<small>' + esc(item.nameEn || '') + '</small></div>' +
    '<div class="pub-card-badges" style="margin-top:.42rem"><span class="ui-badge ui-badge-green">' + esc(catName(cat)) + '</span>' +
    (item.hoursBn ? '<span class="ui-badge ui-badge-gray">🕐 ' + esc(pick(item, 'hours')) + '</span>' : '') + '</div></div></div>' +
    '<div class="pub-card-meta">' +
    (item.phone ? '<div class="row"><span class="m-ico">📞</span><span>' + esc(item.phone) + '</span></div>' : '') +
    (item.addressBn ? '<div class="row"><span class="m-ico">📍</span><span>' + esc(pick(item, 'address')) + '</span></div>' : '') +
    (item.ownerBn || item.headBn || item.officialBn ? '<div class="row"><span class="m-ico">👤</span><span>' + esc(pick(item, 'owner') || pick(item, 'head') || pick(item, 'official')) + '</span></div>' : '') +
    '</div>' +
    (item.descriptionBn ? '<p class="pub-card-desc">' + esc(pick(item, 'description')) + '</p>' : '') +
    '<div class="pub-card-foot">' +
    (item.phone ? '<a class="pub-call" href="tel:' + esc(String(item.phone).replace(/\s/g, '')) + '">📞 ' + esc(L('common.call')) + '</a>' : '') +
    '<button class="pub-detail-btn" data-detail="' + name + ':' + item.id + '">' + esc(L('common.details')) + '</button>' +
    '</div></article>';
}

function renderDirectorySection(name) {
  const cfg = DIR_SECTIONS[name];
  const st = filterState[name];
  const items = DB[name] || [];
  const cats = [...new Set(items.map((i) => i.category || i.type))];
  el(cfg.chips).innerHTML =
    '<button class="ui-chip ' + (st.cat === 'all' ? 'is-active' : '') + '" data-filter="' + name + ':all">' + esc(L('common.all')) + '</button>' +
    cats.map((c) => {
      const info = catInfo(cfg.group, c);
      return '<button class="ui-chip ' + (st.cat === c ? 'is-active' : '') + '" data-filter="' + name + ':' + c + '">' + info.ico + ' ' + esc(catName(info)) + '</button>';
    }).join('');
  const q = st.q.toLowerCase().trim();
  const filtered = items.filter((i) => {
    const okCat = st.cat === 'all' || (i.category || i.type) === st.cat;
    const okQ = !q || JSON.stringify(i).toLowerCase().includes(q);
    return okCat && okQ;
  });
  el(cfg.grid).innerHTML = filtered.length
    ? filtered.map((i) => dirCard(i, name)).join('')
    : '<div class="ui-empty" style="grid-column:1/-1"><div class="e-ico">🔍</div>' + esc(L('common.empty')) + '</div>';
  /* BUGFIX: re-observe freshly rendered cards so filter/search re-renders
     don't stay stuck at opacity:0 (.reveal) — "click All shows nothing" */
  wireReveal();
}

function renderPriceBoard() {
  const rows = DB.marketPrices || [];
  const latest = rows.reduce((m, r) => (String(r.date) > m ? String(r.date) : m), '');
  el('pub-price-updated').textContent = B('হালনাগাদ · ', 'Updated · ') + fmtDate(latest);
  el('pub-price-tbody').innerHTML = rows.map((r) => {
    const diff = Number(r.price) - Number(r.prevPrice || r.price);
    const trend = diff > 0
      ? '<span class="pub-trend up">▲ ' + (state.lang === 'en' ? Math.abs(diff) : bnDigits(Math.abs(diff))) + ' ' + esc(B('টাকা', 'Tk')) + '</span>'
      : diff < 0
        ? '<span class="pub-trend down">▼ ' + (state.lang === 'en' ? Math.abs(diff) : bnDigits(Math.abs(diff))) + ' ' + esc(B('টাকা', 'Tk')) + '</span>'
        : '<span class="pub-trend same">— ' + esc(B('অপরিবর্তিত', 'Unchanged')) + '</span>';
    return '<tr data-detail="marketPrices:' + r.id + '" style="cursor:pointer">' +
      '<td><div class="pub-price-item">' + esc(pick(r, 'item')) + '<small>' + esc(r.itemEn || '') + '</small></div></td>' +
      '<td>' + esc(pick(r, 'unit')) + '</td>' +
      '<td class="pub-price-val">৳' + esc(r.price) + '</td>' +
      '<td>' + trend + '</td></tr>';
  }).join('');
}

function runGlobalSearch(q) {
  const box = el('pub-global-results');
  q = String(q || '').toLowerCase().trim();
  const pools = [
    { name: 'businesses', type: B('ব্যবসা', 'Business'), get: (i) => JSON.stringify(i) },
    { name: 'healthcare', type: B('স্বাস্থ্য', 'Health'), get: (i) => JSON.stringify(i) },
    { name: 'education', type: B('শিক্ষা', 'Education'), get: (i) => JSON.stringify(i) },
    { name: 'services', type: B('সেবা', 'Service'), get: (i) => JSON.stringify(i) },
    { name: 'notices', type: B('নোটিশ', 'Notice'), get: (i) => JSON.stringify(i) },
    { name: 'gallery', type: B('গ্যালারি', 'Gallery'), get: (i) => JSON.stringify(i) }
  ];
  const out = [];
  pools.forEach((p) => {
    (DB[p.name] || []).forEach((item) => {
      if (!q || p.get(item).toLowerCase().includes(q)) out.push({ name: p.name, type: p.type, item: item });
    });
  });
  box.innerHTML = out.slice(0, 14).length
    ? out.slice(0, 14).map((r) => {
      const t = pick(r.item, 'name') || pick(r.item, 'title') || pick(r.item, 'item');
      const sub = r.item.nameEn || r.item.titleEn || r.item.itemEn || '';
      return '<div class="pub-sr" data-detail="' + r.name + ':' + r.item.id + '">' +
        '<div class="sr-ico">' + (r.name === 'notices' ? '📢' : r.name === 'gallery' ? '🖼️' : '🗂️') + '</div>' +
        '<div><b>' + esc(t) + '</b><small>' + esc(sub) + '</small></div>' +
        '<div class="sr-type">' + esc(r.type) + '</div></div>';
    }).join('')
    : '<div class="ui-empty" style="color:rgba(255,255,255,.7)"><div class="e-ico">🔍</div>' + esc(L('common.empty')) + '</div>';
}

const FIELD_LABELS = {
  owner: ['স্বত্বাধিকারী', 'Owner'], head: ['প্রধান', 'Head'], official: ['দায়িত্বপ্রাপ্ত', 'Official'],
  phone: ['ফোন', 'Phone'], number: ['নম্বর', 'Number'], address: ['ঠিকানা', 'Address'],
  hours: ['খোলার সময়', 'Hours'], specialty: ['বিশেষজ্ঞ', 'Specialty'], est: ['প্রতিষ্ঠাকাল', 'Established'],
  unit: ['পরিমাণ', 'Unit'], price: ['দাম', 'Price'], prevPrice: ['পূর্বের দাম', 'Previous Price'],
  date: ['তারিখ', 'Date'], description: ['বিবরণ', 'Description'], content: ['বিস্তারিত', 'Content'],
  category: ['ক্যাটাগরি', 'Category'], type: ['ধরন', 'Type'], priority: ['অগ্রাধিকার', 'Priority']
};
function openDetail(collection, id) {
  const item = (DB[collection] || []).find((x) => x.id === id);
  if (!item) return;
  const title = pick(item, 'name') || pick(item, 'title') || pick(item, 'item') || '—';
  const sub = item.nameEn || item.titleEn || item.itemEn || '';
  el('pub-detail-title').innerHTML = esc(title) + '<small>' + esc(sub) + '</small>';
  let html = '';
  if (item.image) html += '<img src="' + esc(item.image) + '" alt="" style="width:100%;border-radius:14px;margin-bottom:1rem;max-height:320px;object-fit:cover">';
  const catGroup = collection === 'notices' ? 'notice' : collection === 'gallery' ? 'gallery' : collection === 'businesses' ? 'business' : collection === 'healthcare' ? 'health' : collection === 'education' ? 'edu' : 'service';
  const keys = ['category', 'type', 'owner', 'head', 'official', 'specialty', 'phone', 'number', 'address', 'hours', 'est', 'unit', 'price', 'prevPrice', 'date', 'priority'];
  html += '<div class="pub-detail-grid">';
  keys.forEach((k) => {
    const raw = item[k + 'Bn'] != null && item[k + 'Bn'] !== '' ? item[k + 'Bn'] : item[k];
    if (raw === undefined || raw === null || raw === '') return;
    const lbl = FIELD_LABELS[k] || [k, k];
    let val = k === 'date' ? fmtDate(raw) : (k === 'price' || k === 'prevPrice' ? '৳' + raw : ((k === 'category' || k === 'type') ? catName(catInfo(catGroup, raw)) : pick(item, k) || raw));
    const isTel = k === 'phone' || k === 'number';
    if (isTel) val = '<a href="tel:' + esc(String(raw).replace(/\s/g, '')) + '" style="color:var(--green-deep)">' + esc(raw) + '</a>';
    html += '<div class="pub-detail-item"><div class="d-lbl">' + esc(B(lbl[0], lbl[1])) + '</div><div class="d-val">' + (isTel ? val : esc(val)) + '</div></div>';
  });
  html += '</div>';
  const longText = pick(item, 'description') || pick(item, 'content');
  if (longText) {
    const lbl = item.contentBn ? FIELD_LABELS.content : FIELD_LABELS.description;
    html += '<div class="pub-detail-item full" style="margin-top:.85rem"><div class="d-lbl">' + esc(B(lbl[0], lbl[1])) + '</div><div class="d-val" style="font-weight:400;white-space:pre-line;line-height:1.8">' + esc(longText) + '</div></div>';
  }
  el('pub-detail-body').innerHTML = html;
  const callNum = item.phone || item.number;
  el('pub-detail-foot').innerHTML =
    (callNum ? '<a class="ui-btn ui-btn-green" href="tel:' + esc(String(callNum).replace(/\s/g, '')) + '">📞 ' + esc(L('common.call')) + '</a>' : '') +
    '<button class="ui-btn ui-btn-outline" data-close-modal="pub-detail-overlay">' + esc(L('common.close')) + '</button>';
  openModal('pub-detail-overlay');
}

document.addEventListener('click', (e) => {
  const det = e.target.closest('[data-detail]');
  if (det) {
    const [collection, id] = det.getAttribute('data-detail').split(':');
    if (el('pub-search-overlay') && !el('pub-search-overlay').classList.contains('is-hidden')) {
      el('pub-search-overlay').classList.add('is-hidden');
      syncBodyScroll();
    }
    openDetail(collection, id);
    return;
  }
  const chip = e.target.closest('[data-filter]');
  if (chip) {
    const [name, cat] = chip.getAttribute('data-filter').split(':');
    filterState[name].cat = cat;
    if (name === 'gallery') renderGalleryPublic();
    else renderDirectorySection(name);
  }
});

function wireDirectorySearch() {
  ['businesses', 'healthcare', 'education', 'services'].forEach((name) => {
    const qEl = el(DIR_SECTIONS[name].q);
    if (qEl) qEl.addEventListener('input', (e) => {
      filterState[name].q = e.target.value;
      renderDirectorySection(name);
    });
  });
}

/* ============================================================
   GROUP 7 — GALLERY MANAGEMENT (public gallery + lightbox)
   ============================================================ */
function renderGalleryPublic() {
  const st = filterState.gallery;
  const cats = [...new Set(DB.gallery.map((g) => g.category))];
  el('pub-gallery-chips').innerHTML =
    '<button class="ui-chip ' + (st.cat === 'all' ? 'is-active' : '') + '" data-filter="gallery:all">' + esc(L('common.all')) + '</button>' +
    cats.map((c) => {
      const info = catInfo('gallery', c);
      return '<button class="ui-chip ' + (st.cat === c ? 'is-active' : '') + '" data-filter="gallery:' + c + '">' + info.ico + ' ' + esc(catName(info)) + '</button>';
    }).join('');
  const items = DB.gallery.filter((g) => st.cat === 'all' || g.category === st.cat);
  el('pub-gallery-grid').innerHTML = items.length
    ? items.map((g) =>
      '<figure class="pub-gal-item reveal" data-detail="gallery:' + g.id + '">' +
      '<img src="' + esc(g.image) + '" alt="' + esc(pick(g, 'title')) + '" loading="lazy">' +
      '<figcaption class="pub-gal-cap"><b>' + esc(pick(g, 'title')) + '</b><span>' + esc(g.titleEn || '') + '</span></figcaption></figure>'
    ).join('')
    : '<div class="ui-empty" style="grid-column:1/-1"><div class="e-ico">🖼️</div>' + esc(L('common.empty')) + '</div>';
  wireReveal(); /* BUGFIX: observe re-rendered gallery items (see renderDirectorySection) */
}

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

function wireAdminAuth() {
  el('adm-login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = el('adm-user').value.trim();
    const p = el('adm-pass').value;
    if (u === DB.settings.adminUsername && p === DB.settings.adminPassword) {
      setAuthed(el('adm-remember').checked);
      showAdminApp();
      notify('success', B('স্বাগতম!', 'Welcome!'), B('অ্যাডমিন ড্যাশবোর্ডে সফলভাবে প্রবেশ করেছেন।', 'You are now in the admin dashboard.'));
    } else {
      notify('error', B('লগইন ব্যর্থ', 'Login failed'), B('ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।', 'Wrong username or password.'));
    }
  });
  /* ONE-TAP DEMO LOGIN */
  el('adm-quick-login').addEventListener('click', () => {
    el('adm-user').value = DB.settings.adminUsername;
    el('adm-pass').value = DB.settings.adminPassword;
    el('adm-remember').checked = true;
    setAuthed(true);
    showAdminApp();
    notify('success', B('স্বাগতম!', 'Welcome!'), B('এক ট্যাপে প্রবেশ সফল।', 'One-tap login successful.'));
  });
  el('adm-pw-toggle').addEventListener('click', () => {
    const inp = el('adm-pass');
    inp.type = inp.type === 'password' ? 'text' : 'password';
  });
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

/* ============================================================
   GROUP 10 — ADMIN CRUD OPERATIONS (bilingual fields)
   ============================================================ */
const ENTITY_META = {
  businesses: {
    bn: 'ব্যবসাপ্রতিষ্ঠান', en: 'Business', fields: [
      { key: 'nameBn', label: ['নাম (বাংলা)', 'Name (Bangla)'], type: 'text', required: true },
      { key: 'nameEn', label: ['Name (English)', 'Name (English)'], type: 'text' },
      { key: 'category', label: ['ক্যাটাগরি', 'Category'], type: 'select', group: 'business' },
      { key: 'ownerBn', label: ['স্বত্বাধিকারী (বাংলা)', 'Owner (Bangla)'], type: 'text' },
      { key: 'ownerEn', label: ['Owner (English)', 'Owner (English)'], type: 'text' },
      { key: 'phone', label: ['ফোন', 'Phone'], type: 'tel', required: true },
      { key: 'addressBn', label: ['ঠিকানা (বাংলা)', 'Address (Bangla)'], type: 'text' },
      { key: 'addressEn', label: ['Address (English)', 'Address (English)'], type: 'text' },
      { key: 'hoursBn', label: ['খোলার সময় (বাংলা)', 'Hours (Bangla)'], type: 'text' },
      { key: 'hoursEn', label: ['Hours (English)', 'Hours (English)'], type: 'text' },
      { key: 'descriptionBn', label: ['বিবরণ (বাংলা)', 'Description (Bangla)'], type: 'textarea', full: true },
      { key: 'descriptionEn', label: ['Description (English)', 'Description (English)'], type: 'textarea', full: true }
    ]
  },
  marketPrices: {
    bn: 'বাজার দর', en: 'Market Price', fields: [
      { key: 'itemBn', label: ['পণ্য (বাংলা)', 'Item (Bangla)'], type: 'text', required: true },
      { key: 'itemEn', label: ['Item (English)', 'Item (English)'], type: 'text' },
      { key: 'unitBn', label: ['পরিমাণ (বাংলা)', 'Unit (Bangla)'], type: 'text', required: true },
      { key: 'unitEn', label: ['Unit (English)', 'Unit (English)'], type: 'text' },
      { key: 'price', label: ['দাম (৳)', 'Price (BDT)'], type: 'number', required: true },
      { key: 'prevPrice', label: ['পূর্বের দাম (৳)', 'Previous Price (BDT)'], type: 'number' },
      { key: 'date', label: ['তারিখ', 'Date'], type: 'date' }
    ]
  },
  healthcare: {
    bn: 'স্বাস্থ্য সেবা', en: 'Healthcare', fields: [
      { key: 'nameBn', label: ['নাম (বাংলা)', 'Name (Bangla)'], type: 'text', required: true },
      { key: 'nameEn', label: ['Name (English)', 'Name (English)'], type: 'text' },
      { key: 'type', label: ['ধরন', 'Type'], type: 'select', group: 'health' },
      { key: 'phone', label: ['ফোন', 'Phone'], type: 'tel', required: true },
      { key: 'addressBn', label: ['ঠিকানা (বাংলা)', 'Address (Bangla)'], type: 'text' },
      { key: 'addressEn', label: ['Address (English)', 'Address (English)'], type: 'text' },
      { key: 'hoursBn', label: ['সময়সূচি (বাংলা)', 'Hours (Bangla)'], type: 'text' },
      { key: 'hoursEn', label: ['Hours (English)', 'Hours (English)'], type: 'text' },
      { key: 'specialtyBn', label: ['বিশেষজ্ঞতা (বাংলা)', 'Specialty (Bangla)'], type: 'text' },
      { key: 'specialtyEn', label: ['Specialty (English)', 'Specialty (English)'], type: 'text' },
      { key: 'descriptionBn', label: ['বিবরণ (বাংলা)', 'Description (Bangla)'], type: 'textarea', full: true },
      { key: 'descriptionEn', label: ['Description (English)', 'Description (English)'], type: 'textarea', full: true }
    ]
  },
  education: {
    bn: 'শিক্ষা প্রতিষ্ঠান', en: 'Education', fields: [
      { key: 'nameBn', label: ['নাম (বাংলা)', 'Name (Bangla)'], type: 'text', required: true },
      { key: 'nameEn', label: ['Name (English)', 'Name (English)'], type: 'text' },
      { key: 'type', label: ['ধরন', 'Type'], type: 'select', group: 'edu' },
      { key: 'headBn', label: ['প্রধান (বাংলা)', 'Head (Bangla)'], type: 'text' },
      { key: 'headEn', label: ['Head (English)', 'Head (English)'], type: 'text' },
      { key: 'phone', label: ['ফোন', 'Phone'], type: 'tel', required: true },
      { key: 'addressBn', label: ['ঠিকানা (বাংলা)', 'Address (Bangla)'], type: 'text' },
      { key: 'addressEn', label: ['Address (English)', 'Address (English)'], type: 'text' },
      { key: 'est', label: ['প্রতিষ্ঠাকাল', 'Established'], type: 'text' },
      { key: 'descriptionBn', label: ['বিবরণ (বাংলা)', 'Description (Bangla)'], type: 'textarea', full: true },
      { key: 'descriptionEn', label: ['Description (English)', 'Description (English)'], type: 'textarea', full: true }
    ]
  },
  services: {
    bn: 'সেবা/দপ্তর', en: 'Service', fields: [
      { key: 'nameBn', label: ['নাম (বাংলা)', 'Name (Bangla)'], type: 'text', required: true },
      { key: 'nameEn', label: ['Name (English)', 'Name (English)'], type: 'text' },
      { key: 'type', label: ['ধরন', 'Type'], type: 'select', group: 'service' },
      { key: 'officialBn', label: ['দায়িত্বপ্রাপ্ত (বাংলা)', 'Official (Bangla)'], type: 'text' },
      { key: 'officialEn', label: ['Official (English)', 'Official (English)'], type: 'text' },
      { key: 'phone', label: ['ফোন', 'Phone'], type: 'tel', required: true },
      { key: 'addressBn', label: ['ঠিকানা (বাংলা)', 'Address (Bangla)'], type: 'text' },
      { key: 'addressEn', label: ['Address (English)', 'Address (English)'], type: 'text' },
      { key: 'hoursBn', label: ['সময়সূচি (বাংলা)', 'Hours (Bangla)'], type: 'text' },
      { key: 'hoursEn', label: ['Hours (English)', 'Hours (English)'], type: 'text' },
      { key: 'descriptionBn', label: ['বিবরণ (বাংলা)', 'Description (Bangla)'], type: 'textarea', full: true },
      { key: 'descriptionEn', label: ['Description (English)', 'Description (English)'], type: 'textarea', full: true }
    ]
  },
  notices: {
    bn: 'নোটিশ', en: 'Notice', fields: [
      { key: 'titleBn', label: ['শিরোনাম (বাংলা)', 'Title (Bangla)'], type: 'text', required: true, full: true },
      { key: 'titleEn', label: ['Title (English)', 'Title (English)'], type: 'text', full: true },
      { key: 'category', label: ['ক্যাটাগরি', 'Category'], type: 'select', group: 'notice' },
      { key: 'date', label: ['তারিখ', 'Date'], type: 'date' },
      { key: 'priority', label: ['অগ্রাধিকার', 'Priority'], type: 'select', options: [{ v: 'normal', bn: 'সাধারণ' }, { v: 'high', bn: 'উচ্চ' }] },
      { key: 'contentBn', label: ['বিস্তারিত (বাংলা)', 'Content (Bangla)'], type: 'textarea', full: true, required: true },
      { key: 'contentEn', label: ['Content (English)', 'Content (English)'], type: 'textarea', full: true }
    ]
  },
  gallery: {
    bn: 'গ্যালারি ছবি', en: 'Gallery Photo', fields: [
      { key: 'titleBn', label: ['শিরোনাম (বাংলা)', 'Title (Bangla)'], type: 'text', required: true },
      { key: 'titleEn', label: ['Title (English)', 'Title (English)'], type: 'text' },
      { key: 'category', label: ['ক্যাটাগরি', 'Category'], type: 'select', group: 'gallery' },
      { key: 'date', label: ['তারিখ', 'Date'], type: 'date' },
      { key: 'image', label: ['ছবি (আপলোড)', 'Image (upload)'], type: 'file', full: true }
    ]
  },
  emergency: {
    bn: 'জরুরি যোগাযোগ', en: 'Emergency Contact', fields: [
      { key: 'nameBn', label: ['নাম (বাংলা)', 'Name (Bangla)'], type: 'text', required: true },
      { key: 'nameEn', label: ['Name (English)', 'Name (English)'], type: 'text' },
      { key: 'number', label: ['নম্বর', 'Number'], type: 'tel', required: true }
    ]
  }
};

let editingRef = null;
let formImageData = null;

function openEntityForm(collection, id) {
  const meta = ENTITY_META[collection];
  if (!meta) return;
  editingRef = { collection: collection, id: id || null };
  formImageData = null;
  const item = id ? (DB[collection] || []).find((x) => x.id === id) : null;
  el('adm-form-title').innerHTML = esc(B(meta.bn, meta.en)) + '<small>' + (item ? B('তথ্য সম্পাদনা', 'Edit Entry') : B('নতুন তথ্য', 'Add Entry')) + '</small>';
  el('adm-form-fields').innerHTML = meta.fields.map((f) => {
    const val = item && item[f.key] != null ? item[f.key] : (f.type === 'date' ? new Date().toISOString().slice(0, 10) : '');
    const cls = 'ui-field' + (f.full ? ' full' : '');
    let input = '';
    if (f.type === 'textarea') {
      input = '<textarea class="ui-textarea" name="' + f.key + '"' + (f.required ? ' required' : '') + '>' + esc(val) + '</textarea>';
    } else if (f.type === 'select') {
      const opts = f.options || (CATS[f.group] || []).map((c) => ({ v: c.v, bn: c.bn, en: c.en }));
      input = '<select class="ui-select" name="' + f.key + '">' + opts.map((o) => '<option value="' + esc(o.v) + '"' + (val === o.v ? ' selected' : '') + '>' + esc(B(o.bn, o.en || o.bn)) + '</option>').join('') + '</select>';
    } else if (f.type === 'file') {
      input = '<input class="ui-input" type="file" accept="image/*" id="adm-file-input">' +
        '<input type="hidden" name="' + f.key + '" value="' + esc(val) + '">' +
        (val ? '<img class="adm-img-preview" id="adm-img-preview" src="' + esc(val) + '" alt="">' : '<img class="adm-img-preview is-hidden" id="adm-img-preview" alt="">') +
        '<small style="color:var(--muted)">' + esc(B('ছবি ফাইল আপলোড করুন', 'Upload an image file')) + '</small>';
    } else {
      input = '<input class="ui-input" type="' + f.type + '" name="' + f.key + '" value="' + esc(val) + '"' + (f.required ? ' required' : '') + '>';
    }
    return '<div class="' + cls + '"><label class="ui-label">' + esc(B(f.label[0], f.label[1])) + (f.required ? ' *' : '') + '</label>' + input + '</div>';
  }).join('');
  const fileInput = el('adm-file-input');
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        formImageData = ev.target.result;
        const prev = el('adm-img-preview');
        prev.src = formImageData;
        prev.classList.remove('is-hidden');
      };
      reader.readAsDataURL(file);
    });
  }
  openModal('adm-form-overlay');
}

function saveEntityForm() {
  if (!editingRef) return;
  const collection = editingRef.collection;
  const meta = ENTITY_META[collection];
  const form = el('adm-entity-form');
  const data = {};
  meta.fields.forEach((f) => {
    const input = form.elements[f.key];
    if (!input) return;
    data[f.key] = f.type === 'number' ? Number(input.value) : input.value.trim();
  });
  if (formImageData) data.image = formImageData;
  const missing = meta.fields.filter((f) => f.required && !data[f.key]);
  if (missing.length) {
    notify('warn', B('তথ্য অসম্পূর্ণ', 'Incomplete'), B('অনুগ্রহ করে তারকাচিহ্নিত (*) ঘরগুলো পূরণ করুন।', 'Please fill the starred (*) fields.'));
    return;
  }
  if (collection === 'gallery' && !data.image) {
    notify('warn', B('ছবি প্রয়োজন', 'Image required'), B('অনুগ্রহ করে একটি ছবি আপলোড করুন।', 'Please upload an image.'));
    return;
  }
  if (editingRef.id) {
    const idx = DB[collection].findIndex((x) => x.id === editingRef.id);
    if (idx > -1) DB[collection][idx] = Object.assign({}, DB[collection][idx], data);
    commit('✏️ ' + meta.bn + ' আপডেট করা হয়েছে', '✏️ ' + meta.en + ' updated');
    notify('success', B('আপডেট সফল', 'Updated'), B(meta.bn + ' সফলভাবে আপডেট হয়েছে।', meta.en + ' updated successfully.'));
  } else {
    data.id = uid(collection.slice(0, 3));
    DB[collection].unshift(data);
    commit('➕ নতুন ' + meta.bn + ' যোগ করা হয়েছে', '➕ New ' + meta.en + ' added');
    notify('success', B('যোগ সফল', 'Added'), B('নতুন ' + meta.bn + ' সফলভাবে যোগ হয়েছে।', 'New ' + meta.en + ' added successfully.'));
  }
  closeModal('adm-form-overlay');
  editingRef = null;
  formImageData = null;
}

let confirmCallback = null;
function askConfirm(title, msg, cb) {
  el('adm-confirm-title').textContent = title;
  el('adm-confirm-msg').textContent = msg;
  confirmCallback = cb;
  openModal('adm-confirm-overlay');
}
function deleteEntity(collection, id) {
  const meta = ENTITY_META[collection];
  const item = (DB[collection] || []).find((x) => x.id === id);
  askConfirm(B('মুছে ফেলুন?', 'Delete?'), B('আপনি কি নিশ্চিত "', 'Are you sure you want to delete "') + ((item && (pick(item, 'name') || pick(item, 'title') || pick(item, 'item'))) || '') + B('" মুছে ফেলতে চান? এই কাজটি ফেরানো যাবে না।', '"? This cannot be undone.'), () => {
    DB[collection] = (DB[collection] || []).filter((x) => x.id !== id);
    commit('🗑️ ' + meta.bn + ' মুছে ফেলা হয়েছে', '🗑️ ' + meta.en + ' deleted');
    notify('success', B('মুছে ফেলা হয়েছে', 'Deleted'), B(meta.bn + ' সফলভাবে মুছে ফেলা হয়েছে।', meta.en + ' deleted successfully.'));
  });
}

function wireAdminCrud() {
  el('admin-app').addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) { openEntityForm(add.getAttribute('data-add'), null); return; }
    const edit = e.target.closest('[data-edit]');
    if (edit) {
      const [c, i] = edit.getAttribute('data-edit').split(':');
      openEntityForm(c, i);
      return;
    }
    const del = e.target.closest('[data-del]');
    if (del) {
      const [c, i] = del.getAttribute('data-del').split(':');
      deleteEntity(c, i);
      return;
    }
    const quick = e.target.closest('[data-quick]');
    if (quick) { openEntityForm(quick.getAttribute('data-quick'), null); return; }
    const goto = e.target.closest('[data-quick-goto]');
    if (goto) { switchAdminPage(goto.getAttribute('data-quick-goto')); return; }
    const nav = e.target.closest('.adm-nav-item');
    if (nav) { switchAdminPage(nav.getAttribute('data-page')); return; }
  });

  $$('[data-table-q]').forEach((inp) => inp.addEventListener('input', (e) => renderTable(e.target.getAttribute('data-table-q'))));

  el('adm-entity-form').addEventListener('submit', (e) => {
    e.preventDefault();
    saveEntityForm();
  });

  el('adm-confirm-yes').addEventListener('click', () => {
    closeModal('adm-confirm-overlay');
    if (confirmCallback) confirmCallback();
    confirmCallback = null;
  });
  el('adm-confirm-no').addEventListener('click', () => {
    closeModal('adm-confirm-overlay');
    confirmCallback = null;
  });

  el('adm-site-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    ['siteNameBn', 'siteNameEn', 'taglineBn', 'taglineEn', 'heroTitleBn', 'heroTitleEn', 'heroSubBn', 'heroSubEn'].forEach((k) => {
      if (form.elements[k]) DB.settings[k] = form.elements[k].value.trim();
    });
    commit('⚙️ সাইট পরিচিতি আপডেট করা হয়েছে', '⚙️ Site identity updated');
    notify('success', B('সংরক্ষিত', 'Saved'), B('সাইট পরিচিতি সফলভাবে আপডেট হয়েছে।', 'Site identity updated successfully.'));
  });

  el('adm-social-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    ['facebook', 'youtube', 'whatsapp', 'email', 'phone', 'addressBn', 'addressEn'].forEach((k) => {
      if (form.elements[k]) DB.social[k] = form.elements[k].value.trim();
    });
    commit('🔗 সোশ্যাল লিংক আপডেট করা হয়েছে', '🔗 Social links updated');
    notify('success', B('সংরক্ষিত', 'Saved'), B('সোশ্যাল ও যোগাযোগ লিংক আপডেট হয়েছে।', 'Social and contact links updated.'));
  });

  el('adm-account-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const u = form.elements.username.value.trim();
    const p = form.elements.password.value;
    const p2 = form.elements.password2.value;
    if (!u) { notify('warn', B('ইউজারনেম প্রয়োজন', 'Username required'), B('অনুগ্রহ করে ইউজারনেম লিখুন।', 'Please enter a username.')); return; }
    if (p && p !== p2) { notify('error', B('পাসওয়ার্ড মিলছে না', 'Passwords differ'), B('দুটি পাসওয়ার্ড একই হতে হবে।', 'Both passwords must match.')); return; }
    if (p && p.length < 4) { notify('warn', B('দুর্বল পাসওয়ার্ড', 'Weak password'), B('পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।', 'Password must be at least 4 characters.')); return; }
    DB.settings.adminUsername = u;
    if (p) DB.settings.adminPassword = p;
    form.elements.password.value = '';
    form.elements.password2.value = '';
    commit('🔐 অ্যাডমিন অ্যাকাউন্ট আপডেট করা হয়েছে', '🔐 Admin account updated');
    notify('success', B('আপডেট সফল', 'Updated'), B('অ্যাডমিন অ্যাকাউন্ট আপডেট হয়েছে।', 'Admin account updated.'));
  });

  el('adm-reset-data').addEventListener('click', () => {
    askConfirm(B('ডেটা রিসেট?', 'Reset data?'), B('সব পরিবর্তন মুছে ডেমো ডেটা ফিরিয়ে আনা হবে। আপনি কি নিশ্চিত?', 'All changes will be lost and demo data restored. Continue?'), () => {
      DB = seedData();
      commit('', '');
      renderSettingsForms();
      notify('success', B('রিসেট সফল', 'Reset done'), B('ডেমো ডেটা পুনরায় লোড হয়েছে।', 'Demo data has been restored.'));
    });
  });

  el('adm-burger').addEventListener('click', () => {
    el('adm-sidebar').classList.toggle('open');
    el('adm-scrim').classList.toggle('show');
  });
  el('adm-scrim').addEventListener('click', () => {
    el('adm-sidebar').classList.remove('open');
    el('adm-scrim').classList.remove('show');
  });
}

/* ============================================================
   GROUP 11 — SCROLL REVEAL + INITIALIZATION
   ============================================================ */
let revealObserver = null;
function wireReveal() {
  if (!('IntersectionObserver' in window)) {
    /* no IO support → everything is visible immediately */
    $$('.reveal').forEach((n) => n.classList.add('in-view'));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in-view');
          revealObserver.unobserve(en.target);
        }
      });
    }, { threshold: 0.1 });
  }
  $$('.reveal:not(.in-view)').forEach((n) => revealObserver.observe(n));
}

function wireIntro() {
  const intro = el('cin-intro');
  if (!intro) return;
  /* BUGFIX: intro plays once per session, not on every reload */
  let seen = false;
  try { seen = sessionStorage.getItem('jcp_intro_seen') === '1'; } catch (e) { /* ignore */ }
  if (seen) { intro.remove(); return; }
  const finish = () => {
    const node = el('cin-intro');
    if (!node) return;
    try { sessionStorage.setItem('jcp_intro_seen', '1'); } catch (e) { /* ignore */ }
    node.classList.add('cin-out');
    setTimeout(() => { if (node.parentNode) node.parentNode.removeChild(node); }, 900);
  };
  el('cin-enter-btn').addEventListener('click', finish);
  el('cin-skip-btn').addEventListener('click', finish);
  setTimeout(finish, 5600);
}

function init() {
  /* restore preferences first */
  let savedTheme = null;
  let savedLang = null;
  try {
    savedTheme = localStorage.getItem('jcp_theme');
    savedLang = localStorage.getItem('jcp_lang');
  } catch (e) { /* ignore */ }
  applyTheme(savedTheme || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  if (savedLang === 'en' || savedLang === 'bn') state.lang = savedLang;
  $$('.lang-btn').forEach((b) => { b.textContent = state.lang === 'en' ? 'বাং' : 'EN'; });

  applyStaticI18n();
  renderPublicAll();
  wirePublicNav();
  wireIntro();
  wireAdminAuth();
  wireAdminCrud();
  wireDirectorySearch();
  wireReveal();
  if (location.hash.startsWith('#admin')) openAdminGate();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
