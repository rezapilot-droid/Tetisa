/* ============================================================
   وضعیت برنامه، ذخیره‌سازی، تاریخچه undo/redo
   ============================================================ */
(function () {
  'use strict';

  const CFG = window.APP_CONFIG || {};
  const LS_DOC = (CFG.storageKey || 'mbayee') + '.doc.v1';
  const LS_UI = (CFG.storageKey || 'mbayee') + '.ui.v1';
  const LS_LIB = (CFG.storageKey || 'mbayee') + '.library.v1';

  const listeners = [];
  let doc = null;
  const history = { stack: [], index: -1, limit: 60 };
  let saveTimer = null;
  let lastSaved = null;

  const clone = (o) => JSON.parse(JSON.stringify(o));

  /* ---------- بارگذاری/ذخیره ---------- */
  function readJSON(k, fb) {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; }
  }
  function writeJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }

  function loadDoc() {
    const saved = readJSON(LS_DOC, null);
    if (saved && saved.sections && saved.meta) return saved;
    return window.APP_DATA.createDoc('judicial');
  }

  function loadUI() {
    return readJSON(LS_UI, {
      zoom: 1, autoFit: true, ribbonCollapsed: false,
      leftOpen: true, rightOpen: true, editMode: true, tab: 'theme'
    });
  }
  function loadLibrary() {
    return readJSON(LS_LIB, []);
  }

  function persist(force) {
    clearTimeout(saveTimer);
    const doSave = () => {
      const ok = writeJSON(LS_DOC, doc);
      lastSaved = new Date();
      emit('saved', { ok, at: lastSaved });
    };
    if (force) doSave(); else saveTimer = setTimeout(doSave, 550);
  }

  /* ---------- رویدادها ---------- */
  function on(fn) { listeners.push(fn); return () => { const i = listeners.indexOf(fn); if (i > -1) listeners.splice(i, 1); }; }
  function emit(type, detail) {
    listeners.forEach((fn) => { try { fn(type, detail); } catch (e) { console.error(e); } });
  }

  /* ---------- تاریخچه ---------- */
  function snapshot(label) {
    const snap = clone(doc);
    if (history.index >= 0 && history.index < history.stack.length - 1) {
      history.stack = history.stack.slice(0, history.index + 1);
    }
    history.stack.push({ snap, label: label || '', t: Date.now() });
    if (history.stack.length > history.limit) history.stack.shift();
    history.index = history.stack.length - 1;
    emit('history', historyState());
  }
  function historyState() {
    return {
      canUndo: history.index > 0,
      canRedo: history.index >= 0 && history.index < history.stack.length - 1,
      undoLabel: history.index > 0 ? history.stack[history.index].label : '',
      redoLabel: history.index >= 0 && history.index < history.stack.length - 1 ? history.stack[history.index + 1].label : ''
    };
  }
  function undo() {
    if (history.index <= 0) return false;
    history.index--;
    doc = clone(history.stack[history.index].snap);
    persist(); emit('doc', { reason: 'undo' }); emit('history', historyState());
    return true;
  }
  function redo() {
    if (history.index >= history.stack.length - 1) return false;
    history.index++;
    doc = clone(history.stack[history.index].snap);
    persist(); emit('doc', { reason: 'redo' }); emit('history', historyState());
    return true;
  }

  /* ---------- دسترسی به مسیرها ---------- */
  function getPath(obj, path) {
    return path.split('.').reduce((a, k) => (a == null ? a : a[k]), obj);
  }
  function setPath(obj, path, value) {
    const keys = path.split('.');
    const last = keys.pop();
    const t = keys.reduce((a, k) => a[k], obj);
    if (t) t[last] = value;
  }

  /* ---------- عملیات اصلی ---------- */
  function commit(label, fn, opts) {
    const o = opts || {};
    if (!o.noSnapshot) snapshot(label);
    if (fn) fn(doc);
    persist(!!o.instant);
    emit('doc', { reason: o.reason || 'commit', label });
    emit('history', historyState());
  }

  function update(fn, label, opts) { commit(label, fn, opts); }

  function setMeta(key, value, opts) {
    const o = opts || {};
    commit(o.label || 'تنظیمات', (d) => { d.meta[key] = value; }, { instant: o.instant, noSnapshot: o.noSnapshot });
  }

  function setMetaMany(obj, label, opts) {
    const o = opts || {};
    commit(label || 'تنظیمات', (d) => { Object.assign(d.meta, obj); }, { instant: o.instant, noSnapshot: o.noSnapshot });
  }

  function findSection(id) { return doc.sections.find((s) => s.id === id); }
  function sectionIndex(id) { return doc.sections.findIndex((s) => s.id === id); }

  function moveSection(id, toIndex) {
    commit('جابجایی بخش', (d) => {
      const i = d.sections.findIndex((s) => s.id === id);
      if (i < 0) return;
      const [s] = d.sections.splice(i, 1);
      d.sections.splice(Math.max(0, Math.min(d.sections.length, toIndex)), 0, s);
    });
  }
  function nudgeSection(id, dir) {
    const i = sectionIndex(id);
    if (i < 0) return;
    const j = i + dir;
    if (j < 0 || j >= doc.sections.length) return;
    moveSection(id, dir > 0 ? j + 1 : j);
  }
  function removeSection(id) {
    const s = findSection(id);
    if (!s) return null;
    commit('حذف بخش', (d) => { d.sections = d.sections.filter((x) => x.id !== id); });
    return s;
  }
  function insertSection(sec, index) {
    commit('افزودن بخش', (d) => {
      const i = index == null ? d.sections.length : index;
      d.sections.splice(i, 0, sec);
    });
    return sec;
  }
  function duplicateSection(id) {
    const s = findSection(id);
    if (!s) return null;
    const deepFix = (o) => {
      if (Array.isArray(o)) { o.forEach(deepFix); return; }
      if (o && typeof o === 'object') {
        if (o.id && typeof o.id === 'string') o.id = window.APP_DATA.uid('c');
        Object.values(o).forEach(deepFix);
      }
    };
    const copy = clone(s);
    copy.id = window.APP_DATA.uid('sec');
    // شناسه‌های داخلی را تازه کن
    ['body', 'roles', 'notes', 'items', 'people'].forEach((k) => { if (copy[k]) deepFix(copy[k]); });
    commit('تکثیر بخش', (d) => {
      const i = d.sections.findIndex((x) => x.id === id);
      d.sections.splice(i + 1, 0, copy);
    });
    return copy;
  }

  /* ---------- کتابخانه اسناد ---------- */
  function saveToLibrary(name) {
    const lib = loadLibrary();
    const entry = { id: 'lib-' + Date.now().toString(36), name: name || (doc.meta.title + ' — ' + FA.todayJalali()), at: Date.now(), doc: clone(doc) };
    lib.unshift(entry);
    writeJSON(LS_LIB, lib.slice(0, 30));
    emit('library', { action: 'save', entry });
    return entry;
  }
  function listLibrary() { return loadLibrary(); }
  function removeFromLibrary(id) {
    const lib = loadLibrary().filter((x) => x.id !== id);
    writeJSON(LS_LIB, lib);
    emit('library', { action: 'remove' });
  }
  function loadFromLibrary(id) {
    const lib = loadLibrary();
    const e = lib.find((x) => x.id === id);
    if (!e) return false;
    doc = clone(e.doc);
    snapshot('بازیابی از کتابخانه');
    persist(true); emit('doc', { reason: 'restore' });
    return true;
  }

  /* ---------- فایل ---------- */
  function exportJSON() {
    return JSON.stringify({ app: (window.APP_CONFIG || {}).appId || 'mobayee-nameh', version: 1, exportedAt: new Date().toISOString(), doc }, null, 2);
  }
  function importJSON(text) {
    const parsed = JSON.parse(text);
    const d = parsed.doc || parsed;
    if (!d || !d.sections || !d.meta) throw new Error('ساختار فایل معتبر نیست');
    doc = d;
    snapshot('ورود از فایل');
    persist(true); emit('doc', { reason: 'import' });
    return true;
  }
  function reset(templateId) {
    doc = window.APP_DATA.createDoc(templateId || doc.meta.template || 'judicial');
    snapshot('قالب جدید');
    persist(true); emit('doc', { reason: 'reset' });
  }
  function replaceDoc(newDoc) {
    doc = newDoc;
    snapshot('تغییر کامل سند');
    persist(true); emit('doc', { reason: 'replace' });
  }
  function applyTemplate(templateId, keepData) {
    const fresh = window.APP_DATA.createDoc(templateId);
    if (keepData) {
      // فقط ظاهر و قالب عوض شود؛ محتوا حفظ گردد
      fresh.sections = doc.sections;
      // ویژگی‌های ظاهری و کاربری سند فعلی حفظ می‌شود (فونت، اندازه، فاصله‌ها، عنوان، صفحه و ...)
      const KEEP = ['logo', 'logoSize', 'showLogo', 'watermark', 'watermarkOpacity', 'footerText',
        'fontFamily', 'fontSize', 'lineHeight', 'paraGap', 'secGap', 'letterSpacing',
        'titleSize', 'headingSize', 'textAlign', 'title', 'subtitle', 'preamble',
        'showBasmala', 'basmala', 'basmalaSize', 'showOrgLine', 'orgLine', 'headerText',
        'showToc', 'tocTitle', 'showPageNumbers', 'showFooterRule', 'showCover',
        'margins', 'paper', 'accent', 'copies', 'docNo', 'docDate', 'showRegRow'];
      Object.keys(doc.meta).forEach((k) => {
        if (KEEP.includes(k)) fresh.meta[k] = doc.meta[k];
      });
    }
    doc = fresh;
    snapshot('اعمال قالب');
    persist(true); emit('doc', { reason: 'template' });
  }

  /* ---------- راه‌اندازی ---------- */
  function init() {
    doc = loadDoc();
    history.stack = [{ snap: clone(doc), label: 'بارگذاری', t: Date.now() }];
    history.index = 0;
  }

  window.Store = {
    init, on, emit, get doc() { return doc; },
    clone, getPath, setPath, snapshot, undo, redo, historyState,
    update, setMeta, setMetaMany, commit,
    findSection, sectionIndex, moveSection, nudgeSection, removeSection, insertSection, duplicateSection,
    persist,
    loadUI, loadLibrary, saveToLibrary, listLibrary, removeFromLibrary, loadFromLibrary,
    exportJSON, importJSON, reset, replaceDoc, applyTemplate,
    get lastSaved() { return lastSaved; }
  };
})();
