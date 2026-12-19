#!/usr/bin/env node
/* Deployed-files smoke test: stitches the 7 deploy files into one HTML page,
   boots it in jsdom, and checks public rendering, admin CRUD, form login
   safety, and the restore-defaults system.
   Usage: node deploy_smoke.js [dir-with-7-files]   (default: build/deploy) */
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const DIR = path.resolve(process.argv[2] || path.join(__dirname, 'deploy'));
const read = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');

// Stitch with REPLACEMENT FUNCTIONS — string replacements collapse $$ patterns.
let html = read('index.html');
html = html.replace('</head>', () => '<style>' + read('style.css') + '</style></head>');
for (const f of ['app1.js', 'app2a.js', 'app2b.js', 'app2c.js', 'app3.js']) {
  const tag = new RegExp('<script src="' + f + '[^"]*"><\\/script>');
  if (!tag.test(html)) { console.error('MISSING TAG:', f); process.exit(1); }
  html = html.replace(tag, () => '<script>' + read(f) + '</script>');
}

let pass = 0, fail = 0;
const ok = (name, cond) => {
  if (cond) { pass++; console.log('  ✅', name); }
  else { fail++; console.log('  ❌', name); }
};

const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', (e) => errors.push(String(e && e.message || e)));

const dom = new JSDOM(html, {
  url: 'https://example.com/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(window) {
    // jsdom blind-spot shims
    window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
    if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    if (!window.requestAnimationFrame) window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
    if (!window.cancelAnimationFrame) window.cancelAnimationFrame = (id) => clearTimeout(id);
  }
});
const win = dom.window;
const doc = win.document;
const $ = (s) => doc.querySelector(s);
const $$ = (s) => Array.from(doc.querySelectorAll(s));
const ev = (n) => n && n.click && n.click();

setTimeout(() => {
  const q = (expr) => win.eval(expr);
  const dbLen = (coll) => q('DB.' + coll + '.length');

  console.log('\n=== BOOT ===');
  ok('no page errors during boot', errors.length === 0);
  ok('market cards = 8', $$('#pub-market-grid .pub-card').length === 8);
  ok('price rows = 10', $$('#pub-price-tbody tr').length === 10);
  ok('notices = 6', $$('#pub-notice-list .pub-notice, .pub-notice-list .pub-notice').length === 6);
  ok('gallery = 6', $$('#pub-gallery-grid .pub-gal-item').length === 6);
  ok('emergency = 7', $$('#pub-emg-grid .pub-emg-card').length === 7);
  ok('stats = 4', $$('#pub-stats-grid .pub-stat').length === 4);

  console.log('\n=== LOGIN (one-tap removed + wrong-password error) ===');
  ok('one-tap button removed', !$('#adm-quick-login'));
  $('#adm-user').value = 'admin';
  $('#adm-pass').value = 'WRONG-PASSWORD';
  $('#adm-login-form').dispatchEvent(new win.Event('submit', { cancelable: true, bubbles: true }));
  ok('wrong password shows visible error', !$('#adm-login-error').classList.contains('is-hidden') && $('#adm-login-error').textContent.length > 5);
  ok('admin app stays locked on wrong password', $('#admin-app').classList.contains('is-hidden'));
  ok('error toast visible at body level', !!$('#toast-public .ui-toast'));
  $('#adm-pass').dispatchEvent(new win.Event('input', { bubbles: true }));
  ok('error clears when typing', $('#adm-login-error').classList.contains('is-hidden'));
  const before = win.localStorage.getItem('jcp_portal_db_v2');
  $('#adm-pass').value = 'admin123';
  $('#adm-login-form').dispatchEvent(new win.Event('submit', { cancelable: true, bubbles: true }));
  ok('admin app opens via sign-in form', !$('#admin-app').classList.contains('is-hidden'));
  ok('DB untouched by login', win.localStorage.getItem('jcp_portal_db_v2') === before);

  console.log('\n=== RESTORE PANEL ===');
  ev($('.adm-nav-item[data-page="settings"]'));
  ok('settings page active', $('.adm-page[data-page-view="settings"]').classList.contains('active'));
  ok('restore panel mounted', !!$('#adm-restore-panel'));
  ok('8 category chips + 1 restore-all', $$('#adm-restore-panel [data-restore]').length === 9);

  console.log('\n=== DELETE -> RESTORE (reported bug fix) ===');
  const firstDel = $('[data-del^="businesses:"]');
  ok('found delete button', !!firstDel);
  const deletedId = firstDel && firstDel.getAttribute('data-del').split(':')[1];
  ev(firstDel);
  ev($('#adm-confirm-yes'));
  ok('business deleted (8 -> 7)', dbLen('businesses') === 7);
  ok('delete gone from public too', $$('#pub-market-grid .pub-card').length === 7);
  ev($('#adm-restore-panel [data-restore="businesses"]'));
  ev($('#adm-confirm-yes'));
  ok('default restored (7 -> 8)', dbLen('businesses') === 8);
  ok('restored the exact deleted id', q('DB.businesses.some((x) => x.id === "' + deletedId + '")'));
  ok('public grid back to 8', $$('#pub-market-grid .pub-card').length === 8);

  console.log('\n=== USER ENTRIES SURVIVE RESTORE ===');
  q('DB.businesses.unshift({ id: "biz-user-test", nameBn: "X", nameEn: "X", category: "grocery", phone: "0", addressBn: "", addressEn: "", hoursBn: "", hoursEn: "", ownerBn: "", ownerEn: "", descriptionBn: "", descriptionEn: "" }); commit("", "")');
  q('DB.businesses = DB.businesses.filter((x) => x.id !== "biz-1"); commit("", "")');
  ok('user added + default deleted (9 -> 8)', dbLen('businesses') === 8);
  ev($('#adm-restore-panel [data-restore="businesses"]'));
  ev($('#adm-confirm-yes'));
  ok('after restore = 9', dbLen('businesses') === 9);
  ok('user entry kept', q('DB.businesses.some((x) => x.id === "biz-user-test")'));
  ok('deleted default back', q('DB.businesses.some((x) => x.id === "biz-1")'));

  console.log('\n=== RESTORE ALL ===');
  q('DB.marketPrices.pop(); DB.notices.pop(); commit("", "")');
  ok('two entries removed (9 prices / 5 notices)', dbLen('marketPrices') === 9 && dbLen('notices') === 5);
  ev($('#adm-restore-panel [data-restore="all"]'));
  ev($('#adm-confirm-yes'));
  ok('restore-all -> 10 prices / 6 notices', dbLen('marketPrices') === 10 && dbLen('notices') === 6);
  ok('restore-all kept user entry', dbLen('businesses') === 9);

  console.log('\n=== NOTHING-TO-RESTORE PATH ===');
  ev($('#adm-restore-panel [data-restore="emergency"]'));
  ev($('#adm-confirm-yes'));
  ok('no-op restore leaves data intact', dbLen('emergency') === 7);

  console.log('\n=== OFFICIAL CONTACTS & CREDIT (requested update) ===');
  ok('footer shows official email', $('#footer-contact').innerHTML.includes('neshatmahamud2007@gmail.com'));
  ok('footer facebook link official', $('#footer-social').innerHTML.includes('facebook.com/tulshipurvibes'));
  ok('footer youtube link official', $('#footer-social').innerHTML.includes('priyotulshipur'));
  const credit = $('.pub-footer-credit a');
  ok('credit line links to portfolio', !!credit && credit.getAttribute('href') === 'https://mdarahim.vercel.app');
  ok('credit opens in new tab', !!credit && credit.getAttribute('target') === '_blank');
  ok('footer shows contact number', $('#footer-contact').innerHTML.includes('+8801613720353'));
  ok('footer-contact has no whatsapp number line', !$('#footer-contact').innerHTML.includes('wa.me'));
  ok('footer whatsapp icon links to chat', $('#footer-social').innerHTML.includes('wa.me/8801613720353'));
  ok('gmail icon removed from social row', !$('#footer-social').innerHTML.includes('mail.google.com'));
  const gmLink = $('#footer-contact').querySelector('a[href*="mail.google.com"]');
  ok('gmail link kept in contact below', !!gmLink && gmLink.getAttribute('target') === '_blank');
  ok('footer social has 3 colorful SVG logos', $('#footer-social').querySelectorAll('svg').length === 3);

  console.log('\n=== LOGOUT GATE ===');
  ev($('#adm-logout'));
  ok('logout shows public app', !$('#public-app').classList.contains('is-hidden'));
  ok('admin app hidden', $('#admin-app').classList.contains('is-hidden'));

  ok('no page errors overall', errors.length === 0);
  if (errors.length) console.log('  errors:', errors.slice(0, 3));
  console.log('\nRESULT: ' + pass + '/' + (pass + fail) + ' checks passed' + (fail ? ' ❌' : ' ✅'));
  process.exit(fail ? 1 : 0);
}, 150);
