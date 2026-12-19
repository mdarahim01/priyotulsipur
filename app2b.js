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
// END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · END-OF-FILE PADDING · PRIYO TULSIPUR · 
