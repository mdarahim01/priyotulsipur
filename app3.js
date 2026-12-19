'use strict';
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
    commit('✏ ' + meta.bn + ' আপডেট করা হয়েছে', '✏ ' + meta.en + ' updated');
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
  askConfirm(B('মুছে ফেলুন?', 'Delete?'), B('আপনি কি নিশ্চিত "', 'Are you sure you want to delete "') + ((item && (pick(item, 'name') || pick(item, 'title') || pick(item, 'item'))) || '') + B('" মুছে ফেলতে চান? ভুল করে মুছে ফেললে সেটিংস থেকে ডিফল্ট তথ্য ফিরিয়ে আনা যাবে।', '"? If deleted by mistake, the default information can be restored from Settings.'), () => {
    DB[collection] = (DB[collection] || []).filter((x) => x.id !== id);
    commit('🗑 ' + meta.bn + ' মুছে ফেলা হয়েছে', '🗑 ' + meta.en + ' deleted');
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
    const rst = e.target.closest('[data-restore]');
    if (rst) {
      const which = rst.getAttribute('data-restore');
      const meta = RESTORE_META.find((r) => r.c === which);
      const label = meta ? B(meta.bn, meta.en) : B('সব ডিফল্ট তথ্য', 'all default information');
      askConfirm(B('ডিফল্ট তথ্য ফিরিয়ে আনবেন?', 'Restore defaults?'), B('মুছে ফেলা/অনুপস্থিত ডিফল্ট তথ্য (', 'Missing default entries (') + label + B(') আবার ফিরিয়ে আনা হবে। আপনার নিজের তথ্য অক্ষত থাকবে।', ') will be brought back. Your own entries stay untouched.'), () => restoreDefaults(which));
      return;
    }
    const quick = e.target.closest('[data-quick]');
    if (quick) { openEntityForm(quick.getAttribute('data-quick'), null); return; }
    const goto = e.target.closest('[data-quick-goto]');
    if (goto) { switchAdminPage(goto.getAttribute('data-quick-goto')); return; }
    const nav = e.target.closest('.adm-nav-item');
    if (nav) { switchAdminPage(nav.getAttribute('data-page')); return; }
  });

  mountRestorePanel();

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
    commit('⚙ সাইট পরিচিতি আপডেট করা হয়েছে', '⚙ Site identity updated');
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
   GROUP 10.5 — RESTORE DEFAULT DATA (bring back deleted defaults)
   ============================================================ */
const RESTORE_META = [
  { c: 'businesses', ico: '🛒', bn: 'ব্যবসাপ্রতিষ্ঠান', en: 'Businesses' },
  { c: 'marketPrices', ico: '📈', bn: 'বাজার দর', en: 'Market Prices' },
  { c: 'healthcare', ico: '🏥', bn: 'স্বাস্থ্য সেবা', en: 'Healthcare' },
  { c: 'education', ico: '🏫', bn: 'শিক্ষা প্রতিষ্ঠান', en: 'Education' },
  { c: 'services', ico: '🏛', bn: 'সেবা/দপ্তর', en: 'Services' },
  { c: 'notices', ico: '📢', bn: 'নোটিশ', en: 'Notices' },
  { c: 'gallery', ico: '🖼', bn: 'গ্যালারি', en: 'Gallery' },
  { c: 'emergency', ico: '🚨', bn: 'জরুরি নম্বর', en: 'Emergency' }
];

/** Re-add missing default entries only — never touch existing or user-added entries. */
function restoreDefaults(collection) {
  const seed = seedData();
  const lists = collection === 'all' ? RESTORE_META.map((r) => r.c) : [collection];
  let added = 0;
  lists.forEach((c) => {
    const defaults = seed[c] || [];
    const current = DB[c] || [];
    const have = {};
    current.forEach((x) => { have[x.id] = true; });
    const missing = defaults.filter((d) => !have[d.id]).map((d) => Object.assign({}, d));
    if (missing.length) {
      DB[c] = missing.concat(current);
      added += missing.length;
    }
  });
  if (!added) {
    notify('info', B('কিছু পাওয়া যায়নি', 'Nothing to restore'), B('সব ডিফল্ট তথ্য আগে থাকেই আছে — মুছে ফেলা কিছু নেই।', 'All default information is already present — nothing is missing.'));
    return;
  }
  commit('♻ ডিফল্ট তথ্য পুনরুদ্ধার করা হয়েছে', '♻ Default information restored');
  notify('success', B('ডিফল্ট তথ্য ফিরে এসেছে', 'Defaults restored'), B(added + ' টি ডিফল্ট তথ্য ফিরিয়ে আনা হয়েছে। আপনার যোগ করা তথ্য অক্ষত আছে।', added + ' default entries restored. Your own entries were kept.'));
}

/** Mount the restore panel on the Settings page (generated — no static markup needed). */
function mountRestorePanel() {
  const anchor = el('adm-reset-data');
  if (!anchor || el('adm-restore-panel')) return;
  const card = anchor.closest('.adm-card');
  if (!card || !card.parentNode) return;
  const panel = document.createElement('div');
  panel.className = 'adm-card';
  panel.id = 'adm-restore-panel';
  panel.innerHTML =
    '<div class="adm-card-head"><h3>♻ ' + esc(B('ডিফল্ট তথ্য পুনরুদ্ধার', 'Restore Default Data')) + '<small>' + esc(B('মুছে ফেলা তথ্য ফিরিয়ে আনুন', 'Bring back deleted information')) + '</small></h3></div>' +
    '<div class="adm-card-body">' +
    '<p class="adm-restore-note">' + esc(B('কোনো তথ্য ভুলে মুছে ফেললে এখান থেকে ডিফল্ট তথ্য যেকোনো সময়ে ফিরিয়ে আনা যায়। নিচের বোতামগুলো শুধু মুছে ফেলা/অনুপস্থিত ডিফল্ট তথ্য ফিরিয়ে আনে — আপনার নিজের যোগ করা তথ্য বা সম্পাদনা কখনো মুছে যায় না।', 'Deleted something by mistake? Bring the default information back any time. These buttons only restore missing default entries — your own additions and edits are never removed.')) + '</p>' +
    '<div class="adm-restore-grid">' +
    RESTORE_META.map((r) => '<button type="button" class="ui-chip" data-restore="' + r.c + '">' + r.ico + ' ' + esc(B(r.bn, r.en)) + '</button>').join('') +
    '</div>' +
    '<button type="button" class="ui-btn ui-btn-outline adm-restore-all" data-restore="all">♻ ' + esc(B('সব ডিফল্ট তথ্য ফিরিয়ে আনুন', 'Restore ALL defaults')) + '</button>' +
    '</div>';
  card.parentNode.insertBefore(panel, card);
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

/* ============================================================
   OFFICIAL CONTACT LINKS (rev 20261211) — applied once per browser,
   then left alone so admin edits to Social Links always persist
   ============================================================ */
const CONTACTS_REV = 20261219;
function applyOfficialContacts() {
  if ((DB.contactsRev || 0) >= CONTACTS_REV) return;
  DB.contactsRev = CONTACTS_REV;
  DB.social = Object.assign({}, DB.social, {
    facebook: 'https://www.facebook.com/tulshipurvibes',
    youtube: 'https://youtube.com/@priyotulshipur?si=HSPv3rOnwjKLG4UJ',
    email: 'neshatmahamud2007@gmail.com',
    phone: '+8801613720353',
    whatsapp: 'https://wa.me/8801613720353'
  });
  try { localStorage.setItem('jcp_portal_db_v2', JSON.stringify(DB)); } catch (e) { /* ignore */ }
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
  applyOfficialContacts();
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
// END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · 
