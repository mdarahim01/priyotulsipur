'use strict';
/* ============================================================================
   JAMALPUR COMMUNITY PORTAL — SINGLE FILE ARCHITECTURE
   Two separated applications sharing one data layer:
     #public-app  → PUBLIC USER WEBSITE
     #admin-login → ADMIN AUTHENTICATION INTERFACE
     #admin-app   → PRIVATE MANAGEMENT DASHBOARD
   JS GROUPS:
     0 · Utilities  1 · Data Storage & Sync  2 · Modal Management
     3 · Notification Management  4 · Public Navigation  5 · Public Rendering
     6 · Directory Management  7 · Gallery Management  8 · Admin Authentication
     9 · Admin Dashboard Rendering  10 · Admin CRUD Operations  11 · Init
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
function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return esc(iso);
  return bnDigits(d.getDate()) + ' ' + MONTHS_BN[d.getMonth()] + ' ' + bnDigits(d.getFullYear());
}
function fmtTimeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (isNaN(diff)) return '—';
  if (diff < 60) return 'এইমাত্র';
  if (diff < 3600) return bnDigits(Math.floor(diff / 60)) + ' মিনিট আগে';
  if (diff < 86400) return bnDigits(Math.floor(diff / 3600)) + ' ঘণ্টা আগে';
  return bnDigits(Math.floor(diff / 86400)) + ' দিন আগে';
}
const adminState = { active: false, page: 'dashboard' };

/* ============================================================
   GROUP 1 — DATA STORAGE & SYNCHRONIZATION (shared data layer)
   Both interfaces read/write ONE centralized DB → localStorage.
   ============================================================ */
const STORAGE_KEY = 'jcp_portal_db_v1';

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

function seedData() {
  return {
    settings: {
      siteNameBn: 'জামালপুর কমিউনিটি পোর্টাল',
      siteNameEn: 'Jamalpur Community Portal',
      taglineBn: 'একটি স্মার্ট, সেবামুখী জনগোষ্ঠীর ডিজিটাল প্ল্যাটফর্ম',
      taglineEn: 'A smart, service-oriented digital community platform',
      heroTitleBn: 'জামালপুরের সব তথ্য, এক জায়গায়',
      heroSubBn: 'বাজার, স্বাস্থ্য, শিক্ষা ও সেবার নির্ভরযোগ্য তথ্য — আপনার কমিউনিটির নিজস্ব ডিজিটাল পোর্টাল।',
      adminUsername: 'admin',
      adminPassword: 'admin123'
    },
    social: {
      facebook: 'https://www.facebook.com/groups/jamalpurcommunity',
      youtube: 'https://www.youtube.com/@jamalpurcommunity',
      whatsapp: 'https://wa.me/8801712000000',
      email: 'hello@jamalpurcommunity.example',
      phone: '+880 1712-000000',
      addressBn: 'সদর, জামালপুর, ময়মনসিংহ'
    },
    businesses: [
      { id: 'biz-1', nameBn: 'রহমান জেনারেল স্টোর', nameEn: 'Rahman General Store', category: 'grocery', owner: 'মোঃ রহমান আলী', phone: '01712-345601', address: 'কলেজ রোড, সদর, জামালপুর', hours: 'সকাল ৮:০০ – রাত ১০:০০', description: 'দৈনন্দিন নিত্যপ্রয়োজনীয় পণ্য, মুদি ও খাদ্যসামগ্রীর নির্ভরযোগ্য দোকান। পাইকারি ও খুচরা বিক্রয় সুবিধা রয়েছে।' },
      { id: 'biz-2', nameBn: 'জামালপুর ইলেকট্রনিক্স', nameEn: 'Jamalpur Electronics', category: 'electronics', owner: 'সাইফুল ইসলাম', phone: '01712-345602', address: 'স্টেশন রোড, জামালপুর', hours: 'সকাল ৯:০০ – রাত ৯:০০', description: 'টিভি, ফ্রিজ, ফ্যান ও গৃহস্থালি ইলেকট্রনিক্স পণ্যের বিশাল সংগ্রহ। ওয়ারেন্টিসহ বিক্রয় ও সার্ভিসিং।' },
      { id: 'biz-3', nameBn: 'নিউ ফ্যাশন হাউস', nameEn: 'New Fashion House', category: 'clothing', owner: 'লিপি আক্তার', phone: '01712-345603', address: 'বাসস্ট্যান্ড মোড়, জামালপুর', hours: 'সকাল ১০:০০ – রাত ৯:৩০', description: 'পুরুষ, নারী ও শিশুদের পোশাক, থ্রি-পিস ও পাঞ্জাবির আধুনিক কালেকশন।' },
      { id: 'biz-4', nameBn: 'কৃষি সেবা কেন্দ্র', nameEn: 'Krishi Seba Kendra', category: 'agriculture', owner: 'আব্দুল করিম', phone: '01712-345604', address: 'কৃষি বাজার, জামালপুর', hours: 'সকাল ৮:০০ – সন্ধ্যা ৭:০০', description: 'বীজ, সার, কীটনাশক ও কৃষি যন্ত্রপাতি। কৃষকদের জন্য বিশেষ পরামর্শ সেবা।' },
      { id: 'biz-5', nameBn: 'মেসার্স হার্ডওয়্যার', nameEn: 'M/s Hardware', category: 'hardware', owner: 'জাহাঙ্গীর আলম', phone: '01712-345605', address: 'পুরাতন বাজার, জামালপুর', hours: 'সকাল ৯:০০ – রাত ৮:০০', description: 'সিমেন্ট, রড, পাইপ ও নির্মাণ সামগ্রীর পাইকারি ও খুচরা বিক্রয় কেন্দ্র।' },
      { id: 'biz-6', nameBn: 'তানভীর রেস্টুরেন্ট', nameEn: 'Tanvir Restaurant', category: 'restaurant', owner: 'তানভীর হোসেন', phone: '01712-345606', address: 'হাইওয়ে রোড, জামালপুর', hours: 'সকাল ৭:০০ – রাত ১১:০০', description: 'পরিচ্ছন্ন পরিবেশে খাবার, বিরিয়ানি, কাচ্চি ও পারিবারিক ভোজনের সুবিধা।' },
      { id: 'biz-7', nameBn: 'সিটি মোবাইল হাউস', nameEn: 'City Mobile House', category: 'electronics', owner: 'রুবেল মিয়া', phone: '01712-345607', address: 'কলেজ রোড, জামালপুর', hours: 'সকাল ১০:০০ – রাত ৯:০০', description: 'স্মার্টফোন, এক্সেসরিজ ও মোবাইল সার্ভিসিং। সব ব্র্যান্ডের অফিসিয়াল পণ্য।' },
      { id: 'biz-8', nameBn: 'ঈদ গার্মেন্টস', nameEn: 'Eid Garments', category: 'clothing', owner: 'সাবরিনা ইয়াসমিন', phone: '01712-345608', address: 'পৌর মার্কেট, জামালপুর', hours: 'সকাল ১০:০০ – রাত ৯:০০', description: 'নারী ও শিশুদের পোশাকের কালেকশন, বিশেষ উৎসবের অফার।' }
    ],
    marketPrices: [
      { id: 'mp-1', itemBn: 'চাল (মিনিকেট)', itemEn: 'Rice (Miniket)', unit: 'কেজি', price: 68, prevPrice: 66, date: '2026-12-10' },
      { id: 'mp-2', itemBn: 'আটা', itemEn: 'Flour', unit: 'কেজি', price: 55, prevPrice: 55, date: '2026-12-10' },
      { id: 'mp-3', itemBn: 'মুগ ডাল', itemEn: 'Moong Lentil', unit: 'কেজি', price: 132, prevPrice: 128, date: '2026-12-10' },
      { id: 'mp-4', itemBn: 'সয়াবিন তেল', itemEn: 'Soybean Oil', unit: 'লিটার', price: 168, prevPrice: 172, date: '2026-12-10' },
      { id: 'mp-5', itemBn: 'পেঁয়াজ', itemEn: 'Onion', unit: 'কেজি', price: 80, prevPrice: 75, date: '2026-12-10' },
      { id: 'mp-6', itemBn: 'আলু', itemEn: 'Potato', unit: 'কেজি', price: 32, prevPrice: 32, date: '2026-12-10' },
      { id: 'mp-7', itemBn: 'মুরগি (দেশি)', itemEn: 'Chicken (Local)', unit: 'কেজি', price: 280, prevPrice: 285, date: '2026-12-10' },
      { id: 'mp-8', itemBn: 'ডিম', itemEn: 'Egg', unit: 'পিস', price: 7, prevPrice: 6, date: '2026-12-10' },
      { id: 'mp-9', itemBn: 'রুই মাছ', itemEn: 'Rohu Fish', unit: 'কেজি', price: 320, prevPrice: 315, date: '2026-12-10' },
      { id: 'mp-10', itemBn: 'চিনি', itemEn: 'Sugar', unit: 'কেজি', price: 128, prevPrice: 128, date: '2026-12-10' }
    ],
    healthcare: [
      { id: 'hc-1', nameBn: 'জামালপুর ২৫০ শয্যা সদর হাসপাতাল', nameEn: 'Jamalpur 250-Bed Sadar Hospital', type: 'hospital', phone: '01712-345701', address: 'হাসপাতাল রোড, জামালপুর', hours: '২৪ ঘণ্টা', specialty: '', description: 'জেলার প্রধান সরকারি হাসপাতাল। জরুরি বিভাগ, শল্য চিকিৎসা ও ডায়াগনস্টিক সেবাসহ সম্পূর্ণ চিকিৎসা সুবিধা।' },
      { id: 'hc-2', nameBn: 'ইসলামপুর উপজেলা স্বাস্থ্য কমপ্লেক্স', nameEn: 'Islampur Upazila Health Complex', type: 'hospital', phone: '01712-345702', address: 'ইসলামপুর, জামালপুর', hours: '২৪ ঘণ্টা (জরুরি)', specialty: '', description: 'প্রাথমিক ও পারিবারিক স্বাস্থ্য সেবা, টিকাদান ও মা-শিশু স্বাস্থ্য কার্যক্রম।' },
      { id: 'hc-3', nameBn: 'লাইফলাইন ডায়াগনস্টিক সেন্টার', nameEn: 'Lifeline Diagnostic Centre', type: 'diagnostic', phone: '01712-345703', address: 'স্টেশন রোড, জামালপুর', hours: 'সকাল ৭:০০ – রাত ১০:০০', specialty: '', description: 'আধুনিক প্যাথলজি, এক্স-রে, আল্ট্রাসনোগ্রাফি ও ইসিজি পরীক্ষার সুবিধা।' },
      { id: 'hc-4', nameBn: 'সেবা ফার্মেসি', nameEn: 'Seba Pharmacy', type: 'pharmacy', phone: '01712-345704', address: 'কলেজ রোড, জামালপুর', hours: 'সকাল ৮:০০ – রাত ১১:০০', specialty: '', description: 'অরিজিনাল ওষুধের নির্ভরযোগ্য দোকান। ব্র্যান্ডেড ও জেনেরিক ওষুধ পাওয়া যায়।' },
      { id: 'hc-5', nameBn: 'আরোগ্য ফার্মেসি', nameEn: 'Arogya Pharmacy', type: 'pharmacy', phone: '01712-345705', address: 'বাসস্ট্যান্ড, জামালপুর', hours: '২৪ ঘণ্টা', specialty: '', description: 'রাত-দিন খোলা ফার্মেসি। জরুরি ওষুধ ও মেডিকেল সহায়তা।' },
      { id: 'hc-6', nameBn: 'ডা. নাসরিন সুলতানা', nameEn: 'Dr. Nasrin Sultana', type: 'doctor', phone: '01712-345706', address: 'মহিলা চিকিৎসা কেন্দ্র, সদর', hours: 'বিকাল ৪:০০ – রাত ৮:০০', specialty: 'স্ত্রীরোগ বিশেষজ্ঞ (Gynecologist)', description: 'এমবিবিএস, এফসিপিএস (গাইনী)। ১৫ বছরের অভিজ্ঞতায় মাতৃ ও শিশু স্বাস্থ্য সেবা।' },
      { id: 'hc-7', nameBn: 'ডা. মাহবুব হাসান', nameEn: 'Dr. Mahbub Hasan', type: 'doctor', phone: '01712-345707', address: 'সিটি কেয়ার ক্লিনিক, সদর', hours: 'সন্ধ্যা ৫:০০ – রাত ৯:০০', specialty: 'মেডিসিন বিশেষজ্ঞ (Medicine)', description: 'এমবিবিএস, এফসিপিএস (মেডিসিন)। ডায়াবেটিস, উচ্চ রক্তচাপ ও সাধারণ রোগ চিকিৎসা।' },
      { id: 'hc-8', nameBn: 'ডা. সাবিহা রহমান', nameEn: 'Dr. Sabiha Rahman', type: 'doctor', phone: '01712-345708', address: 'শিশু কেয়ার, কলেজ রোড', hours: 'সকাল ১০:০০ – দুপুর ২:০০', specialty: 'শিশু বিশেষজ্ঞ (Pediatrics)', description: 'এমবিবিএস, ডিসিএইচ। নবজাতক ও শিশুদের স্বাস্থ্য সেবা ও টিকাদান পরামর্শ।' }
    ],
    education: [
      { id: 'ed-1', nameBn: 'জামালপুর সরকারি উচ্চ বিদ্যালয়', nameEn: 'Jamalpur Government High School', type: 'school', head: 'মোঃ আনোয়ার হোসেন, প্রধান শিক্ষক', phone: '01712-345801', address: 'সদর, জামালপুর', est: '1962', description: 'জেলার অন্যতম প্রাচীন ও সমৃদ্ধ সরকারি বিদ্যালয়। উন্নত একাডেমিক রেকর্ড ও সহ-শিক্ষা কার্যক্রম।' },
      { id: 'ed-2', nameBn: 'জামালপুর সরকারি কলেজ', nameEn: 'Jamalpur Government College', type: 'college', head: 'অধ্যাপক মোঃ শফিকুল ইসলাম, অধ্যক্ষ', phone: '01712-345802', address: 'কলেজ রোড, জামালপুর', est: '1966', description: 'স্নাতক ও স্নাতকোত্তর পর্যায়ে বিজ্ঞান, ব্যবসায় শিক্ষা ও মানবিক বিভাগ চালু রয়েছে।' },
      { id: 'ed-3', nameBn: 'নূরনগর আলিম মাদ্রাসা', nameEn: 'Nurnagar Alim Madrasah', type: 'madrasa', head: 'মাওলানা আব্দুর রহমান, সুপার', phone: '01712-345803', address: 'নূরনগর, জামালপুর', est: '1978', description: 'ধর্মীয় ও আধুনিক শিক্ষার সমন্বয়ে স্বীকৃত আলিম মাদ্রাসা। হিফজ ও কারিগরি বিভাগসহ।' },
      { id: 'ed-4', nameBn: 'শহীদ স্মৃতি উচ্চ বিদ্যালয়', nameEn: 'Shahid Smriti High School', type: 'school', head: 'মোঃ রফিকুল ইসলাম, প্রধান শিক্ষক', phone: '01712-345804', address: 'পুরাতন বাজার, জামালপুর', est: '1971', description: 'মুক্তিযুদ্ধের চেতনায় প্রতিষ্ঠিত বিদ্যালয়। বিজ্ঞান ল্যাব ও কম্পিউটার ল্যাব সুবিধা।' },
      { id: 'ed-5', nameBn: 'আনোয়ারা বালিকা উচ্চ বিদ্যালয়', nameEn: "Anwara Girls' High School", type: 'school', head: 'মোছা. শাহানা পারভীন, প্রধান শিক্ষক', phone: '01712-345805', address: 'সদর, জামালপুর', est: '1985', description: 'বালিকা শিক্ষায় নিবেদিত প্রতিষ্ঠান। বৃত্তি ও দক্ষতা উন্নয়ন কার্যক্রম চালু রয়েছে।' },
      { id: 'ed-6', nameBn: 'জামালপুর পলিটেকনিক ইনস্টিটিউট', nameEn: 'Jamalpur Polytechnic Institute', type: 'training', head: 'ইঞ্জি. মোঃ কামরুল হাসান, অধ্যক্ষ', phone: '01712-345806', address: 'ইন্ডাস্ট্রিয়াল এরিয়া, জামালপুর', est: '1995', description: 'কারিগরি ও বৃত্তিমূলক শিক্ষায় ডিপ্লোমা প্রোগ্রাম — সিভিল, ইলেকট্রিক্যাল ও কম্পিউটার।' },
      { id: 'ed-7', nameBn: 'টাউন মডেল কলেজ', nameEn: 'Town Model College', type: 'college', head: 'অধ্যাপক নূরুল ইসলাম, অধ্যক্ষ', phone: '01712-345807', address: 'হাইওয়ে রোড, জামালপুর', est: '2001', description: 'আধুনিক শিক্ষা পরিবেশে এইচএসসি ও স্নাতক পর্যায়ের শিক্ষা কার্যক্রম।' },
      { id: 'ed-8', nameBn: 'বনপুকুর কারিগরি প্রশিক্ষণ কেন্দ্র', nameEn: 'Bonpukur Technical Training Centre', type: 'training', head: 'মোঃ জাকির হোসেন, পরিচালক', phone: '01712-345808', address: 'বনপুকুর, জামালপুর', est: '2010', description: 'দক্ষ জনবল তৈরিতে সংক্ষিপ্ত মেয়াদি কারিগরি প্রশিক্ষণ ও সার্টিফিকেট কোর্স।' }
    ],
    services: [
      { id: 'sv-1', nameBn: 'উপজেলা নির্বাহী অফিসার কার্যালয়', nameEn: 'UNO Office, Jamalpur Sadar', type: 'government', official: 'মোঃ শাহাদাত হোসেন, ইউএনও', phone: '01712-345901', address: 'উপজেলা কমপ্লেক্স, জামালপুর', hours: 'সকাল ৯:০০ – বিকাল ৫:০০', description: 'উপজেলা পর্যায়ের প্রশাসনিক সেবা, সনদ, নাগরিক সেবা ও জরুরি ব্যবস্থাপনা।' },
      { id: 'sv-2', nameBn: 'জেলা প্রশাসকের কার্যালয়', nameEn: 'Deputy Commissioner (DC) Office', type: 'government', official: 'জেলা প্রশাসক, জামালপুর', phone: '01712-345902', address: 'জেলা সচিবালয়, জামালপুর', hours: 'সকাল ৯:০০ – বিকাল ৫:০০', description: 'জেলা পর্যায়ের সরকারি সেবা, ভূমি সংক্রান্ত কার্যক্রম ও জনঅভিযোগ প্রতিকার।' },
      { id: 'sv-3', nameBn: 'সোনালী ব্যাংক, জামালপুর শাখা', nameEn: 'Sonali Bank, Jamalpur Branch', type: 'bank', official: 'মোঃ মিজানুর রহমান, ব্যাংক ম্যানেজার', phone: '01712-345903', address: 'মেইন রোড, জামালপুর', hours: 'সকাল ৯:৩০ – বিকাল ৪:০০', description: 'সঞ্চয়, ঋণ, রেমিট্যান্স ও সরকারি আর্থিক সেবার নির্ভরযোগ্য কেন্দ্র।' },
      { id: 'sv-4', nameBn: 'গ্রামীণ ব্যাংক, সদর শাখা', nameEn: 'Grameen Bank, Sadar Branch', type: 'bank', official: 'শাখা ব্যবস্থাপক', phone: '01712-345904', address: 'সদর, জামালপুর', hours: 'সকাল ৯:০০ – বিকাল ৪:০০', description: 'ক্ষুদ্র ঋণ, সঞ্চয় কর্মসূচি ও গ্রামীণ অর্থনৈতিক উন্নয়ন সেবা।' },
      { id: 'sv-5', nameBn: 'পল্লী বিদ্যুৎ সমিতি, জামালপুর', nameEn: 'Palli Bidyut Samity, Jamalpur', type: 'utility', official: 'নির্বাহী প্রকৌশলীর কার্যালয়', phone: '01712-345905', address: 'বিদ্যুৎ ভবন, জামালপুর', hours: 'সকাল ৯:০০ – বিকাল ৫:০০', description: 'বিদ্যুৎ সংযোগ, বিল পরিশোধ ও জরুরি বিদ্যুৎ সেবার অভিযোগ নিষ্পত্তি।' },
      { id: 'sv-6', nameBn: 'জননী কল্যাণ সমিতি', nameEn: 'Jonny Kallyan Somity', type: 'ngo', official: 'পরিচালক, জননী কল্যাণ সমিতি', phone: '01712-345906', address: 'সদর, জামালপুর', hours: 'সকাল ৯:০০ – বিকাল ৫:০০', description: 'নারীর ক্ষমতায়ন, শিক্ষা ও স্বাস্থ্য সচেতনতামূলক সামাজিক উন্নয়ন কার্যক্রম।' },
      { id: 'sv-7', nameBn: 'জামালপুর আন্তঃনগর বাস কাউন্টার', nameEn: 'Inter-District Bus Counter', type: 'transport', official: 'কাউন্টার ব্যবস্থাপক', phone: '01712-345907', address: 'বাসস্ট্যান্ড, জামালপুর', hours: 'সকাল ৬:০০ – রাত ১১:০০', description: 'ঢাকা, ময়মনসিংহ ও অন্যান্য জেলায় আন্তঃনগর বাস সার্ভিসের টিকিট ও সময়সূচি।' }
    ],
    notices: [
      { id: 'nt-1', titleBn: 'সরকারি উচ্চ বিদ্যালয়ে ভর্তি বিজ্ঞপ্তি ২০২৭', titleEn: 'Admission Notice 2027 — Government High School', category: 'admission', date: '2026-12-08', priority: 'high', content: 'আগামী শিক্ষাবর্ষ ২০২৭ সালের ষষ্ঠ শ্রেণিতে ভর্তির জন্য আবেদন গ্রহণ চলছে। আবেদনের শেষ তারিখ ৩১ ডিসেম্বর ২০২৬।\n\n• আবেদন ফি: ৩০০ টাকা\n• যোগ্যতা: পঞ্চম শ্রেণি পাশ\n• ফল প্রকাশ: ১৫ জানুয়ারি ২০২৭\n\nবিস্তারিত তথ্যের জন্য বিদ্যালয় অফিসে যোগাযোগ করুন।' },
      { id: 'nt-2', titleBn: 'অনলাইন জন্ম-মৃত্যু নিবন্ধন সেবা চালু', titleEn: 'Online Birth & Death Registration Service Launched', category: 'government', date: '2026-12-05', priority: 'normal', content: 'জামালপুর সদরে অনলাইনভাবে জন্ম ও মৃত্যু নিবন্ধনের সেবা চালু হয়েছে। নাগরিকরা ইউনিয়ন পরিষদ অফিসে গিয়ে সরাসরি অনলাইনে আবেদন করতে পারবেন। প্রয়োজনীয় কাগজপত্র: জাতীয় পরিচয়পত্র, হাসপাতালের সনদ।' },
      { id: 'nt-3', titleBn: 'শীতকালীন স্বাস্থ্য সচেতনতা ক্যাম্পেইন', titleEn: 'Winter Health Awareness Campaign', category: 'health', date: '2026-12-02', priority: 'normal', content: 'শীতকালীন রোগ প্রতিরোধে স্বাস্থ্য বিভাগের উদ্যোগে বিনামূল্যে স্বাস্থ্য পরামর্শ ও ওষুধ বিতরণ কার্যক্রম শুরু হচ্ছে। বিশেষ করে শিশু ও বয়স্কদের জন্য বিনামূল্যে চিকিৎসা পরামর্শ দেওয়া হবে।' },
      { id: 'nt-4', titleBn: 'বার্ষিক পরীক্ষা ২০২৬ এর সময়সূচি প্রকাশ', titleEn: 'Annual Exam Routine 2026 Published', category: 'exam', date: '2026-11-28', priority: 'normal', content: 'সকল সরকারি ও বেসরকারি বিদ্যালয়ের বার্ষিক পরীক্ষা ২০২৬ এর সময়সূচি প্রকাশিত হয়েছে। পরীক্ষা শুরু ০৫ জানুয়ারি ২০২৭ থেকে। শিক্ষার্থীরা নিজ নিজ বিদ্যালয় থেকে সময়সূচি সংগ্রহ করতে পারবে।' },
      { id: 'nt-5', titleBn: 'জামালপুর পৌর মেলা ২০২৬ অনুষ্ঠিত হচ্ছে', titleEn: 'Jamalpur Municipal Mela 2026', category: 'event', date: '2026-11-25', priority: 'high', content: 'ঐতিহ্যবাহী জামালপুর পৌর মেলা ২০২৬ অনুষ্ঠিত হচ্ছে ২৪ থেকে ৩০ ডিসেম্বর পর্যন্ত। মেলায় হস্তশিল্প, খাদ্যস্টল, সাংস্কৃতিক অনুষ্ঠান ও শিশুদের বিনোদনের আয়োজন রয়েছে।' },
      { id: 'nt-6', titleBn: 'মেধাবী শিক্ষার্থীদের জন্য বৃত্তি আবেদন চলছে', titleEn: 'Scholarship Applications Open for Meritorious Students', category: 'admission', date: '2026-11-20', priority: 'normal', content: 'জেলা প্রশাসনের পৃষ্ঠপোষকতায় মেধাবী শিক্ষার্থীদের জন্য বার্ষিক বৃত্তির আবেদন চলছে। আবেদনের শেষ তারিখ ২০ ডিসেম্বর ২০২৬। প্রয়োজনীয় কাগজপত্রসহ উপজেলা শিক্ষা অফিসে আবেদন করুন।' }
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
      { id: 'ac-1', text: 'পোর্টাল সফলভাবে চালু হয়েছে 🎉', time: '2026-12-11T09:00:00' },
      { id: 'ac-2', text: 'প্রাথমিক ডেমো ডেটা লোড হয়েছে', time: '2026-12-11T09:00:05' }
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
function commit(activityBn) {
  if (activityBn) {
    DB.activity = DB.activity || [];
    DB.activity.unshift({ id: uid('ac'), text: activityBn, time: new Date().toISOString() });
    DB.activity = DB.activity.slice(0, 12);
  }
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(DB)); } catch (e) { /* storage full */ }
  renderPublicAll();
  if (adminState.active) renderAdminAll();
}
/* Cross-tab synchronization */
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) {
    DB = loadDB();
    renderPublicAll();
    if (adminState.active) renderAdminAll();
  }
});

/* ============================================================
   GROUP 2 — MODAL MANAGEMENT (shared)
   ============================================================ */
function openModal(id) {
  el(id).classList.remove('is-hidden');
  document.body.classList.add('no-scroll');
}
function closeModal(id) {
  el(id).classList.add('is-hidden');
  if (!$$('.ui-modal-overlay:not(.is-hidden)').length && $('#pub-search-overlay.is-hidden') !== null) {
    document.body.classList.remove('no-scroll');
  }
}
function closeAllModals() {
  $$('.ui-modal-overlay').forEach((m) => m.classList.add('is-hidden'));
  el('pub-search-overlay').classList.add('is-hidden');
  document.body.classList.remove('no-scroll');
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAllModals();
});
document.addEventListener('click', (e) => {
  const closer = e.target.closest('[data-close-modal]');
  if (closer) closeModal(closer.getAttribute('data-close-modal'));
  if (e.target.classList && e.target.classList.contains('ui-modal-overlay')) {
    closeModal(e.target.id);
  }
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
   GROUP 4 — PUBLIC NAVIGATION
   ============================================================ */
function wirePublicNav() {
  const nav = el('pub-nav');
  const fab = el('pub-fab');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 60);
    fab.classList.toggle('show', y > 620);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  el('pub-burger').addEventListener('click', () => el('pub-mobile-menu').classList.toggle('open'));
  $$('#pub-mobile-menu a').forEach((a) => a.addEventListener('click', () => el('pub-mobile-menu').classList.remove('open')));

  el('pub-search-open').addEventListener('click', () => {
    el('pub-search-overlay').classList.remove('is-hidden');
    document.body.classList.add('no-scroll');
    el('pub-global-q').focus();
    runGlobalSearch('');
  });
  el('pub-global-q').addEventListener('input', (e) => runGlobalSearch(e.target.value));

  fab.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* Public "Admin" buttons open the Admin Login interface */
  $$('[data-open-admin]').forEach((b) => b.addEventListener('click', () => {
    el('pub-mobile-menu').classList.remove('open');
    openAdminGate();
  }));
}

/* ============================================================
   GROUP 5 — PUBLIC RENDERING
   ============================================================ */
function renderSiteIdentity() {
  const s = DB.settings;
  el('nav-site-name').textContent = s.siteNameBn;
  el('footer-site-name').textContent = s.siteNameBn;
  el('footer-copy-name').textContent = s.siteNameBn;
  el('footer-tagline').textContent = s.taglineBn + ' ' + (s.taglineEn || '');
  el('hero-sub').textContent = s.heroSubBn;
  const parts = String(s.heroTitleBn || '').split(',');
  el('hero-title').innerHTML = parts.length > 1
    ? esc(parts[0]) + ', <span class="grad">' + esc(parts.slice(1).join(',').trim()) + '</span>'
    : esc(s.heroTitleBn);
  el('footer-year').textContent = String(new Date().getFullYear());
}

function renderStats() {
  const stats = [
    { n: DB.businesses.length, bn: 'ব্যবসাপ্রতিষ্ঠান', en: 'Businesses' },
    { n: DB.healthcare.length, bn: 'স্বাস্থ্য সেবা', en: 'Healthcare' },
    { n: DB.education.length, bn: 'শিক্ষা প্রতিষ্ঠান', en: 'Institutions' },
    { n: DB.services.length + DB.notices.length, bn: 'সেবা ও নোটিশ', en: 'Services & Notices' }
  ];
  el('pub-stats-grid').innerHTML = stats.map((s) =>
    '<div class="pub-stat reveal"><div class="num">' + bnDigits(s.n) + '+</div>' +
    '<div class="lbl">' + esc(s.bn) + '</div><div class="sub">' + esc(s.en) + '</div></div>'
  ).join('');
}

function renderNoticesPublic() {
  const list = el('pub-notices-list');
  const items = [...DB.notices].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  if (!items.length) {
    list.innerHTML = '<div class="ui-empty"><div class="e-ico">📭</div>কোনো নোটিশ পাওয়া যায়নি</div>';
    return;
  }
  list.innerHTML = items.map((n) => {
    const cat = catInfo('notice', n.category);
    return '<article class="pub-notice reveal" data-detail="notices:' + n.id + '">' +
      '<div class="pub-notice-top"><span class="ui-badge ui-badge-gold">' + cat.ico + ' ' + esc(cat.bn) + '</span>' +
      (n.priority === 'high' ? '<span class="ui-badge ui-badge-red">জরুরি</span>' : '') +
      '<span class="pub-notice-date">🗓️ ' + fmtDate(n.date) + '</span></div>' +
      '<h4>' + esc(n.titleBn) + '</h4>' +
      '<p>' + esc(n.content) + '</p>' +
      '<span class="more">বিস্তারিত পড়ুন →</span></article>';
  }).join('');
}

function renderSocialPublic() {
  const s = DB.social;
  const cards = [
    { ico: 'f', cls: 'fb', bn: 'ফেসবুক গ্রুপ', en: 'Facebook', url: s.facebook, val: s.facebook },
    { ico: '▶', cls: 'yt', bn: 'ইউটিউব চ্যানেল', en: 'YouTube', url: s.youtube, val: s.youtube },
    { ico: '💬', cls: 'wa', bn: 'হোয়াটসঅ্যাপ', en: 'WhatsApp', url: s.whatsapp, val: 'WhatsApp এ মেসেজ করুন' },
    { ico: '✉️', cls: 'em', bn: 'ইমেইল', en: 'Email', url: 'mailto:' + s.email, val: s.email },
    { ico: '📞', cls: 'ph', bn: 'ফোন', en: 'Phone', url: 'tel:' + String(s.phone || '').replace(/\s/g, ''), val: s.phone },
    { ico: '📍', cls: 'lo', bn: 'ঠিকানা', en: 'Address', url: '', val: s.addressBn }
  ];
  el('pub-social-grid').innerHTML = cards.map((c) => {
    const tag = c.url ? 'a' : 'div';
    return '<' + tag + ' class="pub-social-card reveal"' + (c.url ? ' href="' + esc(c.url) + '" target="_blank" rel="noopener"' : '') + '>' +
      '<div class="pub-social-ico ' + c.cls + '">' + c.ico + '</div>' +
      '<div><b>' + esc(c.bn) + ' <small style="color:var(--muted);font-weight:500">· ' + esc(c.en) + '</small></b>' +
      '<span>' + esc(c.val) + '</span></div></' + tag + '>';
  }).join('');
}

function renderEmergencyPublic() {
  el('pub-emg-grid').innerHTML = DB.emergency.map((em) =>
    '<div class="pub-emg-card reveal"><div class="pub-emg-ico">🚨</div>' +
    '<b>' + esc(em.nameBn) + '</b><small>' + esc(em.nameEn || '') + '</small>' +
    '<a class="pub-emg-num" href="tel:' + esc(String(em.number).replace(/\s/g, '')) + '">📞 ' + esc(em.number) + '</a></div>'
  ).join('');
}

function renderFooterPublic() {
  const s = DB.social;
  el('footer-contact').innerHTML =
    '<li><span class="c-ico">📞</span><span>' + esc(s.phone) + '</span></li>' +
    '<li><span class="c-ico">✉️</span><span>' + esc(s.email) + '</span></li>' +
    '<li><span class="c-ico">📍</span><span>' + esc(s.addressBn) + '</span></li>';
  el('footer-social').innerHTML =
    '<a href="' + esc(s.facebook) + '" target="_blank" rel="noopener" title="Facebook">f</a>' +
    '<a href="' + esc(s.youtube) + '" target="_blank" rel="noopener" title="YouTube">▶</a>' +
    '<a href="' + esc(s.whatsapp) + '" target="_blank" rel="noopener" title="WhatsApp">💬</a>' +
    '<a href="mailto:' + esc(s.email) + '" title="Email">✉️</a>';
}

function renderPublicAll() {
  renderSiteIdentity();
  renderStats();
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
  const title = item.nameBn || '';
  return '<article class="pub-card reveal">' +
    '<div class="pub-card-top"><div class="pub-card-ico">' + cat.ico + '</div>' +
    '<div><div class="pub-card-name">' + esc(title) + '<small>' + esc(item.nameEn || '') + '</small></div>' +
    '<div class="pub-card-badges" style="margin-top:.42rem"><span class="ui-badge ui-badge-green">' + esc(cat.bn) + '</span>' +
    (item.hours ? '<span class="ui-badge ui-badge-gray">🕐 ' + esc(item.hours) + '</span>' : '') + '</div></div></div>' +
    '<div class="pub-card-meta">' +
    (item.phone ? '<div class="row"><span class="m-ico">📞</span><span>' + esc(item.phone) + '</span></div>' : '') +
    (item.address ? '<div class="row"><span class="m-ico">📍</span><span>' + esc(item.address) + '</span></div>' : '') +
    (item.owner || item.head || item.official ? '<div class="row"><span class="m-ico">👤</span><span>' + esc(item.owner || item.head || item.official) + '</span></div>' : '') +
    '</div>' +
    (item.description ? '<p class="pub-card-desc">' + esc(item.description) + '</p>' : '') +
    '<div class="pub-card-foot">' +
    (item.phone ? '<a class="pub-call" href="tel:' + esc(String(item.phone).replace(/\s/g, '')) + '">📞 কল করুন</a>' : '') +
    '<button class="pub-detail-btn" data-detail="' + name + ':' + item.id + '">বিস্তারিত · Details</button>' +
    '</div></article>';
}

function renderDirectorySection(name) {
  const cfg = DIR_SECTIONS[name];
  const st = filterState[name];
  const items = DB[name] || [];
  const cats = [...new Set(items.map((i) => i.category || i.type))];
  el(cfg.chips).innerHTML =
    '<button class="ui-chip ' + (st.cat === 'all' ? 'is-active' : '') + '" data-filter="' + name + ':all">সব · All</button>' +
    cats.map((c) => {
      const info = catInfo(cfg.group, c);
      return '<button class="ui-chip ' + (st.cat === c ? 'is-active' : '') + '" data-filter="' + name + ':' + c + '">' + info.ico + ' ' + esc(info.bn) + '</button>';
    }).join('');
  const q = st.q.toLowerCase().trim();
  const filtered = items.filter((i) => {
    const okCat = st.cat === 'all' || (i.category || i.type) === st.cat;
    const okQ = !q || JSON.stringify(i).toLowerCase().includes(q);
    return okCat && okQ;
  });
  el(cfg.grid).innerHTML = filtered.length
    ? filtered.map((i) => dirCard(i, name)).join('')
    : '<div class="ui-empty" style="grid-column:1/-1"><div class="e-ico">🔍</div>কিছু পাওয়া যায়নি · Nothing found</div>';
}

function renderPriceBoard() {
  const rows = DB.marketPrices || [];
  const latest = rows.reduce((m, r) => (String(r.date) > m ? String(r.date) : m), '');
  el('pub-price-updated').textContent = 'হালনাগাদ · Updated ' + fmtDate(latest);
  el('pub-price-tbody').innerHTML = rows.map((r) => {
    const diff = Number(r.price) - Number(r.prevPrice || r.price);
    const trend = diff > 0
      ? '<span class="pub-trend up">▲ ' + bnDigits(Math.abs(diff)) + ' টাকা</span>'
      : diff < 0
        ? '<span class="pub-trend down">▼ ' + bnDigits(Math.abs(diff)) + ' টাকা</span>'
        : '<span class="pub-trend same">— অপরিবর্তিত</span>';
    return '<tr data-detail="marketPrices:' + r.id + '" style="cursor:pointer">' +
      '<td><div class="pub-price-item">' + esc(r.itemBn) + '<small>' + esc(r.itemEn || '') + '</small></div></td>' +
      '<td>' + esc(r.unit) + '</td>' +
      '<td class="pub-price-val">৳' + esc(r.price) + '</td>' +
      '<td>' + trend + '</td></tr>';
  }).join('');
}

/* Global search across all collections */
function runGlobalSearch(q) {
  const box = el('pub-global-results');
  q = String(q || '').toLowerCase().trim();
  const pools = [
    { name: 'businesses', type: 'ব্যবসা', get: (i) => i.nameBn + ' ' + i.nameEn + ' ' + i.phone },
    { name: 'healthcare', type: 'স্বাস্থ্য', get: (i) => i.nameBn + ' ' + i.nameEn + ' ' + i.phone + ' ' + (i.specialty || '') },
    { name: 'education', type: 'শিক্ষা', get: (i) => i.nameBn + ' ' + i.nameEn + ' ' + i.phone },
    { name: 'services', type: 'সেবা', get: (i) => i.nameBn + ' ' + i.nameEn + ' ' + i.phone },
    { name: 'notices', type: 'নোটিশ', get: (i) => i.titleBn + ' ' + i.titleEn + ' ' + i.content },
    { name: 'gallery', type: 'গ্যালারি', get: (i) => i.titleBn + ' ' + i.titleEn }
  ];
  const out = [];
  pools.forEach((p) => {
    (DB[p.name] || []).forEach((item) => {
      if (!q || p.get(item).toLowerCase().includes(q)) {
        out.push({ name: p.name, type: p.type, item: item });
      }
    });
  });
  const shown = out.slice(0, 14);
  box.innerHTML = shown.length
    ? shown.map((r) => {
      const t = r.item.nameBn || r.item.titleBn || r.item.itemBn || '';
      const sub = r.item.nameEn || r.item.titleEn || r.item.itemEn || '';
      return '<div class="pub-sr" data-detail="' + r.name + ':' + r.item.id + '">' +
        '<div class="sr-ico">' + (r.name === 'notices' ? '📢' : r.name === 'gallery' ? '🖼️' : '🗂️') + '</div>' +
        '<div><b>' + esc(t) + '</b><small>' + esc(sub) + '</small></div>' +
        '<div class="sr-type">' + esc(r.type) + '</div></div>';
    }).join('')
    : '<div class="ui-empty" style="color:rgba(255,255,255,.7)"><div class="e-ico">🔍</div>কিছু পাওয়া যায়নি</div>';
}

/* Public detail modal */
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
  const title = item.nameBn || item.titleBn || item.itemBn || '—';
  const sub = item.nameEn || item.titleEn || item.itemEn || '';
  el('pub-detail-title').innerHTML = esc(title) + '<small>' + esc(sub) + '</small>';
  let html = '';
  if (item.image) html += '<img src="' + esc(item.image) + '" alt="" style="width:100%;border-radius:14px;margin-bottom:1rem;max-height:320px;object-fit:cover">';
  const keys = ['category', 'type', 'owner', 'head', 'official', 'specialty', 'phone', 'number', 'address', 'hours', 'est', 'unit', 'price', 'prevPrice', 'date', 'priority'];
  html += '<div class="pub-detail-grid">';
  keys.forEach((k) => {
    const v = item[k];
    if (v === undefined || v === null || v === '') return;
    const lbl = FIELD_LABELS[k] || [k, k];
    let val = k === 'date' ? fmtDate(v) : (k === 'price' || k === 'prevPrice' ? '৳' + v : (k === 'category' || k === 'type' ? catInfo(collection === 'notices' ? 'notice' : collection === 'gallery' ? 'gallery' : collection === 'businesses' ? 'business' : collection === 'healthcare' ? 'health' : collection === 'education' ? 'edu' : 'service', v).bn : v));
    if (k === 'phone' || k === 'number') val = '<a href="tel:' + esc(String(v).replace(/\s/g, '')) + '" style="color:var(--green-deep)">' + esc(v) + '</a>';
    html += '<div class="pub-detail-item"><div class="d-lbl">' + esc(lbl[0]) + ' / ' + esc(lbl[1]) + '</div><div class="d-val">' + (k === 'phone' || k === 'number' ? val : esc(val)) + '</div></div>';
  });
  html += '</div>';
  const longText = item.description || item.content;
  if (longText) {
    const lbl = item.content ? FIELD_LABELS.content : FIELD_LABELS.description;
    html += '<div class="pub-detail-item full" style="margin-top:.85rem"><div class="d-lbl">' + lbl[0] + ' / ' + lbl[1] + '</div><div class="d-val" style="font-weight:400;white-space:pre-line;line-height:1.8">' + esc(longText) + '</div></div>';
  }
  el('pub-detail-body').innerHTML = html;
  const callNum = item.phone || item.number;
  el('pub-detail-foot').innerHTML =
    (callNum ? '<a class="ui-btn ui-btn-green" href="tel:' + esc(String(callNum).replace(/\s/g, '')) + '">📞 কল করুন · Call</a>' : '') +
    '<button class="ui-btn ui-btn-outline" data-close-modal="pub-detail-overlay">বন্ধ করুন · Close</button>';
  openModal('pub-detail-overlay');
}

/* Delegated clicks: detail buttons + filter chips */
document.addEventListener('click', (e) => {
  const det = e.target.closest('[data-detail]');
  if (det) {
    const [collection, id] = det.getAttribute('data-detail').split(':');
    if (el('pub-search-overlay') && !el('pub-search-overlay').classList.contains('is-hidden')) {
      el('pub-search-overlay').classList.add('is-hidden');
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

/* Wire public search inputs */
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
    '<button class="ui-chip ' + (st.cat === 'all' ? 'is-active' : '') + '" data-filter="gallery:all">সব · All</button>' +
    cats.map((c) => {
      const info = catInfo('gallery', c);
      return '<button class="ui-chip ' + (st.cat === c ? 'is-active' : '') + '" data-filter="gallery:' + c + '">' + info.ico + ' ' + esc(info.bn) + '</button>';
    }).join('');
  const items = DB.gallery.filter((g) => st.cat === 'all' || g.category === st.cat);
  el('pub-gallery-grid').innerHTML = items.length
    ? items.map((g) =>
      '<figure class="pub-gal-item reveal" data-detail="gallery:' + g.id + '">' +
      '<img src="' + esc(g.image) + '" alt="' + esc(g.titleBn) + '" loading="lazy">' +
      '<figcaption class="pub-gal-cap"><b>' + esc(g.titleBn) + '</b><span>' + esc(g.titleEn || '') + '</span></figcaption></figure>'
    ).join('')
    : '<div class="ui-empty" style="grid-column:1/-1"><div class="e-ico">🖼️</div>কোনো ছবি পাওয়া যায়নি</div>';
}

/* ============================================================
   GROUP 8 — ADMIN AUTHENTICATION
   ============================================================ */
const AUTH_KEY = 'jcp_admin_auth';
const isAdminAuthed = () => { try { return sessionStorage.getItem(AUTH_KEY) === '1'; } catch (e) { return false; } };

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
  try { sessionStorage.removeItem(AUTH_KEY); } catch (e) { /* ignore */ }
  showPublicApp();
  notify('success', 'লগআউট সফল', 'আপনি সফলভাবে লগআউট করেছেন।');
}

function wireAdminAuth() {
  el('adm-login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = el('adm-user').value.trim();
    const p = el('adm-pass').value;
    if (u === DB.settings.adminUsername && p === DB.settings.adminPassword) {
      try { sessionStorage.setItem(AUTH_KEY, '1'); } catch (err) { /* ignore */ }
      showAdminApp();
      notify('success', 'স্বাগতম!', 'অ্যাডমিন ড্যাশবোর্ডে সফলভাবে প্রবেশ করেছেন।');
    } else {
      notify('error', 'লগইন ব্যর্থ', 'ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।');
    }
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
  /* Direct hash access still requires authentication */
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
  el('adm-page-title').innerHTML = esc(t[0]) + '<small>' + esc(t[1]) + '</small>';
  el('adm-sidebar').classList.remove('open');
  el('adm-scrim').classList.remove('show');
  if (page === 'settings') renderSettingsForms();
  if (page === 'dashboard') renderDashboard();
}

function renderDashboard() {
  const stats = [
    { c: 'businesses', ico: '🛒', bg: 'var(--green-soft)', lbl: 'ব্যবসাপ্রতিষ্ঠান' },
    { c: 'marketPrices', ico: '📈', bg: 'var(--gold-soft)', lbl: 'বাজার দর' },
    { c: 'healthcare', ico: '🏥', bg: 'var(--red-soft)', lbl: 'স্বাস্থ্য সেবা' },
    { c: 'education', ico: '🏫', bg: 'var(--blue-soft)', lbl: 'শিক্ষা প্রতিষ্ঠান' },
    { c: 'services', ico: '🏛️', bg: 'var(--green-soft)', lbl: 'সেবা ও দপ্তর' },
    { c: 'notices', ico: '📢', bg: 'var(--gold-soft)', lbl: 'নোটিশ' },
    { c: 'gallery', ico: '🖼️', bg: 'var(--blue-soft)', lbl: 'গ্যালারি ছবি' },
    { c: 'emergency', ico: '🚨', bg: 'var(--red-soft)', lbl: 'জরুরি নম্বর' }
  ];
  el('adm-stat-grid').innerHTML = stats.map((s) =>
    '<div class="adm-stat" data-quick-goto="' + (s.c === 'marketPrices' ? 'market' : s.c === 'emergency' ? 'settings' : s.c) + '">' +
    '<div class="s-ico" style="background:' + s.bg + '">' + s.ico + '</div>' +
    '<div><div class="s-num">' + bnDigits((DB[s.c] || []).length) + '</div><div class="s-lbl">' + esc(s.lbl) + '</div></div></div>'
  ).join('');
  const acts = (DB.activity || []).slice(0, 7);
  el('adm-activity').innerHTML = acts.length
    ? acts.map((a) => '<div class="adm-act"><div class="a-ico">📌</div><div><b>' + esc(a.text) + '</b><small>' + fmtTimeAgo(a.time) + '</small></div></div>').join('')
    : '<div class="ui-empty"><div class="e-ico">📭</div>কোনো কার্যকলাপ নেই</div>';
}

function tableRow(collection, item) {
  const acts = '<td><div class="t-actions">' +
    '<button class="adm-icon-btn edit" data-edit="' + collection + ':' + item.id + '" title="Edit">✏️</button>' +
    '<button class="adm-icon-btn del" data-del="' + collection + ':' + item.id + '" title="Delete">🗑️</button></div></td>';
  const nameCell = (bn, en) => '<td class="t-name">' + esc(bn) + '<small>' + esc(en || '') + '</small></td>';
  switch (collection) {
    case 'businesses':
      return '<tr>' + nameCell(item.nameBn, item.nameEn) + '<td>' + esc(catInfo('business', item.category).bn) + '</td><td>' + esc(item.owner || '—') + '</td><td>' + esc(item.phone || '—') + '</td><td>' + esc(item.address || '—') + '</td>' + acts + '</tr>';
    case 'marketPrices':
      return '<tr>' + nameCell(item.itemBn, item.itemEn) + '<td>' + esc(item.unit) + '</td><td>৳' + esc(item.price) + '</td><td>৳' + esc(item.prevPrice != null ? item.prevPrice : '—') + '</td><td>' + fmtDate(item.date) + '</td>' + acts + '</tr>';
    case 'healthcare':
      return '<tr>' + nameCell(item.nameBn, item.nameEn) + '<td>' + esc(catInfo('health', item.type).bn) + '</td><td>' + esc(item.phone || '—') + '</td><td>' + esc(item.address || '—') + '</td><td>' + esc(item.hours || '—') + '</td>' + acts + '</tr>';
    case 'education':
      return '<tr>' + nameCell(item.nameBn, item.nameEn) + '<td>' + esc(catInfo('edu', item.type).bn) + '</td><td>' + esc(item.head || '—') + '</td><td>' + esc(item.phone || '—') + '</td><td>' + esc(item.est || '—') + '</td>' + acts + '</tr>';
    case 'services':
      return '<tr>' + nameCell(item.nameBn, item.nameEn) + '<td>' + esc(catInfo('service', item.type).bn) + '</td><td>' + esc(item.official || '—') + '</td><td>' + esc(item.phone || '—') + '</td><td>' + esc(item.address || '—') + '</td>' + acts + '</tr>';
    case 'notices':
      return '<tr>' + nameCell(item.titleBn, item.titleEn) + '<td>' + esc(catInfo('notice', item.category).bn) + '</td><td>' + fmtDate(item.date) + '</td><td>' + (item.priority === 'high' ? '<span class="ui-badge ui-badge-red">উচ্চ</span>' : '<span class="ui-badge ui-badge-gray">সাধারণ</span>') + '</td>' + acts + '</tr>';
    case 'gallery':
      return '<tr><td><img class="adm-t-thumb" src="' + esc(item.image || '') + '" alt=""></td>' + nameCell(item.titleBn, item.titleEn) + '<td>' + esc(catInfo('gallery', item.category).bn) + '</td><td>' + fmtDate(item.date) + '</td>' + acts + '</tr>';
    case 'emergency':
      return '<tr>' + nameCell(item.nameBn, item.nameEn) + '<td><b>' + esc(item.number) + '</b></td><td colspan="3"></td>' + acts + '</tr>';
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
    : '<tr><td colspan="7"><div class="ui-empty"><div class="e-ico">📭</div>কোনো তথ্য নেই</div></td></tr>';
}

function renderEmergencyAdmin() {
  el('adm-emg-list').innerHTML = (DB.emergency || []).map((em) =>
    '<div class="adm-emg-row"><div>🚨</div><div><b>' + esc(em.nameBn) + '</b><small style="display:block;color:var(--muted);font-size:.74rem">' + esc(em.nameEn || '') + '</small></div>' +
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
   GROUP 10 — ADMIN CRUD OPERATIONS
   ============================================================ */
const ENTITY_META = {
  businesses: {
    label: 'ব্যবসাপ্রতিষ্ঠান', fields: [
      { key: 'nameBn', label: 'নাম (বাংলা)', type: 'text', required: true },
      { key: 'nameEn', label: 'Name (English)', type: 'text' },
      { key: 'category', label: 'ক্যাটাগরি', type: 'select', group: 'business' },
      { key: 'owner', label: 'স্বত্বাধিকারী', type: 'text' },
      { key: 'phone', label: 'ফোন', type: 'tel', required: true },
      { key: 'address', label: 'ঠিকানা', type: 'text' },
      { key: 'hours', label: 'খোলার সময়', type: 'text' },
      { key: 'description', label: 'বিবরণ', type: 'textarea', full: true }
    ]
  },
  marketPrices: {
    label: 'বাজার দর', fields: [
      { key: 'itemBn', label: 'পণ্য (বাংলা)', type: 'text', required: true },
      { key: 'itemEn', label: 'Item (English)', type: 'text' },
      { key: 'unit', label: 'পরিমাণ', type: 'text', required: true },
      { key: 'price', label: 'দাম (৳)', type: 'number', required: true },
      { key: 'prevPrice', label: 'পূর্বের দাম (৳)', type: 'number' },
      { key: 'date', label: 'তারিখ', type: 'date' }
    ]
  },
  healthcare: {
    label: 'স্বাস্থ্য সেবা', fields: [
      { key: 'nameBn', label: 'নাম (বাংলা)', type: 'text', required: true },
      { key: 'nameEn', label: 'Name (English)', type: 'text' },
      { key: 'type', label: 'ধরন', type: 'select', group: 'health' },
      { key: 'phone', label: 'ফোন', type: 'tel', required: true },
      { key: 'address', label: 'ঠিকানা', type: 'text' },
      { key: 'hours', label: 'সময়সূচি', type: 'text' },
      { key: 'specialty', label: 'বিশেষজ্ঞতা', type: 'text' },
      { key: 'description', label: 'বিবরণ', type: 'textarea', full: true }
    ]
  },
  education: {
    label: 'শিক্ষা প্রতিষ্ঠান', fields: [
      { key: 'nameBn', label: 'নাম (বাংলা)', type: 'text', required: true },
      { key: 'nameEn', label: 'Name (English)', type: 'text' },
      { key: 'type', label: 'ধরন', type: 'select', group: 'edu' },
      { key: 'head', label: 'প্রধান/অধ্যক্ষ', type: 'text' },
      { key: 'phone', label: 'ফোন', type: 'tel', required: true },
      { key: 'address', label: 'ঠিকানা', type: 'text' },
      { key: 'est', label: 'প্রতিষ্ঠাকাল', type: 'text' },
      { key: 'description', label: 'বিবরণ', type: 'textarea', full: true }
    ]
  },
  services: {
    label: 'সেবা/দপ্তর', fields: [
      { key: 'nameBn', label: 'নাম (বাংলা)', type: 'text', required: true },
      { key: 'nameEn', label: 'Name (English)', type: 'text' },
      { key: 'type', label: 'ধরন', type: 'select', group: 'service' },
      { key: 'official', label: 'দায়িত্বপ্রাপ্ত', type: 'text' },
      { key: 'phone', label: 'ফোন', type: 'tel', required: true },
      { key: 'address', label: 'ঠিকানা', type: 'text' },
      { key: 'hours', label: 'সময়সূচি', type: 'text' },
      { key: 'description', label: 'বিবরণ', type: 'textarea', full: true }
    ]
  },
  notices: {
    label: 'নোটিশ', fields: [
      { key: 'titleBn', label: 'শিরোনাম (বাংলা)', type: 'text', required: true, full: true },
      { key: 'titleEn', label: 'Title (English)', type: 'text', full: true },
      { key: 'category', label: 'ক্যাটাগরি', type: 'select', group: 'notice' },
      { key: 'date', label: 'তারিখ', type: 'date' },
      { key: 'priority', label: 'অগ্রাধিকার', type: 'select', options: [{ v: 'normal', bn: 'সাধারণ' }, { v: 'high', bn: 'উচ্চ' }] },
      { key: 'content', label: 'বিস্তারিত', type: 'textarea', full: true, required: true }
    ]
  },
  gallery: {
    label: 'গ্যালারি ছবি', fields: [
      { key: 'titleBn', label: 'শিরোনাম (বাংলা)', type: 'text', required: true },
      { key: 'titleEn', label: 'Title (English)', type: 'text' },
      { key: 'category', label: 'ক্যাটাগরি', type: 'select', group: 'gallery' },
      { key: 'date', label: 'তারিখ', type: 'date' },
      { key: 'image', label: 'ছবি (আপলোড বা URL)', type: 'file', full: true }
    ]
  },
  emergency: {
    label: 'জরুরি যোগাযোগ', fields: [
      { key: 'nameBn', label: 'নাম (বাংলা)', type: 'text', required: true },
      { key: 'nameEn', label: 'Name (English)', type: 'text' },
      { key: 'number', label: 'নম্বর', type: 'tel', required: true }
    ]
  }
};

let editingRef = null;   /* {collection, id|null} */
let formImageData = null; /* pending data-URL for gallery file field */

function openEntityForm(collection, id) {
  const meta = ENTITY_META[collection];
  if (!meta) return;
  editingRef = { collection: collection, id: id || null };
  formImageData = null;
  const item = id ? (DB[collection] || []).find((x) => x.id === id) : null;
  el('adm-form-title').innerHTML = esc(meta.label) + '<small>' + (item ? 'Edit Entry · তথ্য সম্পাদনা' : 'Add Entry · নতুন তথ্য') + '</small>';
  el('adm-form-fields').innerHTML = meta.fields.map((f) => {
    const val = item && item[f.key] != null ? item[f.key] : (f.type === 'date' ? new Date().toISOString().slice(0, 10) : '');
    const cls = 'ui-field' + (f.full ? ' full' : '');
    let input = '';
    if (f.type === 'textarea') {
      input = '<textarea class="ui-textarea" name="' + f.key + '"' + (f.required ? ' required' : '') + '>' + esc(val) + '</textarea>';
    } else if (f.type === 'select') {
      const opts = f.options || (CATS[f.group] || []).map((c) => ({ v: c.v, bn: c.bn }));
      input = '<select class="ui-select" name="' + f.key + '">' + opts.map((o) => '<option value="' + esc(o.v) + '"' + (val === o.v ? ' selected' : '') + '>' + esc(o.bn) + '</option>').join('') + '</select>';
    } else if (f.type === 'file') {
      input = '<input class="ui-input" type="file" accept="image/*" id="adm-file-input">' +
        '<input type="hidden" name="' + f.key + '" value="' + esc(val) + '">' +
        (val ? '<img class="adm-img-preview" id="adm-img-preview" src="' + esc(val) + '" alt="">' : '<img class="adm-img-preview is-hidden" id="adm-img-preview" alt="">') +
        '<small style="color:var(--muted)">ছবি ফাইল আপলোড করুন অথবা উপরের হিডেন URL রাখুন</small>';
    } else {
      input = '<input class="ui-input" type="' + f.type + '" name="' + f.key + '" value="' + esc(val) + '"' + (f.required ? ' required' : '') + '>';
    }
    return '<div class="' + cls + '"><label class="ui-label">' + esc(f.label) + (f.required ? ' *' : '') + '</label>' + input + '</div>';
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
    notify('warn', 'তথ্য অসম্পূর্ণ', 'অনুগ্রহ করে তারকাচিহ্নিত (*) ঘরগুলো পূরণ করুন।');
    return;
  }
  if (collection === 'gallery' && !data.image) {
    notify('warn', 'ছবি প্রয়োজন', 'অনুগ্রহ করে একটি ছবি আপলোড করুন।');
    return;
  }
  if (editingRef.id) {
    const idx = DB[collection].findIndex((x) => x.id === editingRef.id);
    if (idx > -1) DB[collection][idx] = Object.assign({}, DB[collection][idx], data);
    commit('✏️ ' + meta.label + ' আপডেট করা হয়েছে');
    notify('success', 'আপডেট সফল', meta.label + ' সফলভাবে আপডেট হয়েছে।');
  } else {
    data.id = uid(collection.slice(0, 3));
    DB[collection].unshift(data);
    commit('➕ নতুন ' + meta.label + ' যোগ করা হয়েছে');
    notify('success', 'যোগ সফল', 'নতুন ' + meta.label + ' সফলভাবে যোগ হয়েছে।');
  }
  closeModal('adm-form-overlay');
  editingRef = null;
  formImageData = null;
}

/* Confirmation dialog */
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
  askConfirm('মুছে ফেলুন?', 'আপনি কি নিশ্চিত "' + ((item && (item.nameBn || item.titleBn || item.itemBn)) || '') + '" মুছে ফেলতে চান? এই কাজটি ফেরানো যাবে না।', () => {
    DB[collection] = (DB[collection] || []).filter((x) => x.id !== id);
    commit('🗑️ ' + meta.label + ' মুছে ফেলা হয়েছে');
    notify('success', 'মুছে ফেলা হয়েছে', meta.label + ' সফলভাবে মুছে ফেলা হয়েছে।');
  });
}

function wireAdminCrud() {
  /* Add / Edit / Delete / Quick actions — event delegation */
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

  /* Table search inputs */
  $$('[data-table-q]').forEach((inp) => inp.addEventListener('input', (e) => renderTable(e.target.getAttribute('data-table-q'))));

  /* Entity form submit */
  el('adm-entity-form').addEventListener('submit', (e) => {
    e.preventDefault();
    saveEntityForm();
  });

  /* Confirm dialog buttons */
  el('adm-confirm-yes').addEventListener('click', () => {
    closeModal('adm-confirm-overlay');
    if (confirmCallback) confirmCallback();
    confirmCallback = null;
  });
  el('adm-confirm-no').addEventListener('click', () => {
    closeModal('adm-confirm-overlay');
    confirmCallback = null;
  });

  /* Settings: site identity */
  el('adm-site-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    ['siteNameBn', 'siteNameEn', 'taglineBn', 'taglineEn', 'heroTitleBn', 'heroSubBn'].forEach((k) => {
      if (form.elements[k]) DB.settings[k] = form.elements[k].value.trim();
    });
    commit('⚙️ সাইট পরিচিতি আপডেট করা হয়েছে');
    notify('success', 'সংরক্ষিত', 'সাইট পরিচিতি সফলভাবে আপডেট হয়েছে।');
  });

  /* Settings: social links */
  el('adm-social-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    ['facebook', 'youtube', 'whatsapp', 'email', 'phone', 'addressBn'].forEach((k) => {
      if (form.elements[k]) DB.social[k] = form.elements[k].value.trim();
    });
    commit('🔗 সোশ্যাল লিংক আপডেট করা হয়েছে');
    notify('success', 'সংরক্ষিত', 'সোশ্যাল ও যোগাযোগ লিংক আপডেট হয়েছে।');
  });

  /* Settings: account */
  el('adm-account-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const u = form.elements.username.value.trim();
    const p = form.elements.password.value;
    const p2 = form.elements.password2.value;
    if (!u) { notify('warn', 'ইউজারনেম প্রয়োজন', 'অনুগ্রহ করে ইউজারনেম লিখুন।'); return; }
    if (p && p !== p2) { notify('error', 'পাসওয়ার্ড মিলছে না', 'দুটি পাসওয়ার্ড একই হতে হবে।'); return; }
    if (p && p.length < 4) { notify('warn', 'দুর্বল পাসওয়ার্ড', 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।'); return; }
    DB.settings.adminUsername = u;
    if (p) DB.settings.adminPassword = p;
    form.elements.password.value = '';
    form.elements.password2.value = '';
    commit('🔐 অ্যাডমিন অ্যাকাউন্ট আপডেট করা হয়েছে');
    notify('success', 'আপডেট সফল', 'অ্যাডমিন অ্যাকাউন্ট আপডেট হয়েছে।');
  });

  /* Settings: reset demo data */
  el('adm-reset-data').addEventListener('click', () => {
    askConfirm('ডেটা রিসেট?', 'সব পরিবর্তন মুছে ডেমো ডেটা ফিরিয়ে আনা হবে। আপনি কি নিশ্চিত?', () => {
      DB = seedData();
      commit('');
      renderSettingsForms();
      notify('success', 'রিসেট সফল', 'ডেমো ডেটা পুনরায় লোড হয়েছে।');
    });
  });

  /* Mobile sidebar */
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
  if (!('IntersectionObserver' in window)) return;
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
  const finish = () => {
    if (!el('cin-intro')) return;
    intro.classList.add('cin-out');
    setTimeout(() => { if (intro.parentNode) intro.parentNode.removeChild(intro); }, 900);
  };
  el('cin-enter-btn').addEventListener('click', finish);
  el('cin-skip-btn').addEventListener('click', finish);
  setTimeout(finish, 5600);
}

function init() {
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
