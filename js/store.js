/*
 * Local storage for sessions. Data never leaves the device unless someone exports
 * it: the researcher page, or a person saving a backup file of their own sessions.
 */
window.SD = window.SD || {};

SD.store = (function () {
  'use strict';
  const KEY_LIST = 'sd.sessions.v1';
  const KEY_CURRENT = 'sd.current.v1';
  const KEY_PERSON = 'sd.person.v1';
  const KEY_AGE = 'sd.age.v1';
  /* Age bands. Under 13 cannot take part; only 18+ may share data (see backup.js / share.js). */
  const AGE_BANDS = [
    { id: 'under13', label: 'Under 13' },
    { id: '13-15', label: '13–15' },
    { id: '16-17', label: '16–17' },
    { id: '18-24', label: '18–24', adult: true },
    { id: '25-34', label: '25–34', adult: true },
    { id: '35-49', label: '35–49', adult: true },
    { id: '50+', label: '50 or over', adult: true }
  ];
  const ID_PATTERN = /^[A-Za-z0-9-]{1,20}$/;

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function list() {
    return read(KEY_LIST, []);
  }

  function getCurrent() {
    return read(KEY_CURRENT, null);
  }

  function saveCurrent(session) {
    localStorage.setItem(KEY_CURRENT, JSON.stringify(session));
  }

  /* Move the current session into the saved list. */
  function finishCurrent(session) {
    const all = list();
    all.push(session);
    localStorage.setItem(KEY_LIST, JSON.stringify(all));
    localStorage.removeItem(KEY_CURRENT);
  }

  /* A session left unfinished (page closed or reloaded) is kept, marked incomplete. */
  function recoverAbandoned() {
    const current = getCurrent();
    if (!current) return null;
    current.status = 'incomplete';
    current.abandonedAt = new Date().toISOString();
    finishCurrent(current);
    return current;
  }

  function clearAll() {
    localStorage.removeItem(KEY_LIST);
    localStorage.removeItem(KEY_CURRENT);
    localStorage.removeItem(KEY_PERSON);
    localStorage.removeItem(KEY_AGE);
  }

  function getAge() {
    let a = null;
    try { a = localStorage.getItem(KEY_AGE); } catch (e) { /* storage blocked */ }
    return AGE_BANDS.some(function (b) { return b.id === a; }) ? a : null;
  }
  function setAge(id) { localStorage.setItem(KEY_AGE, id); }
  function isAdult(id) { const b = AGE_BANDS.find(function (x) { return x.id === id; }); return !!(b && b.adult); }

  /* ---------- the person using this browser ---------- */

  /*
   * The prototype assumes one person per browser. They never see or type an ID: one is
   * made on the first visit and kept here. Sessions store it as participantCode, so data
   * saved before IDs were automatic (when people typed a code) keeps working: the code
   * of the most recent session is adopted.
   */
  function newId() {
    const chars = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    return 'P-' + Array.from(bytes, function (b) { return chars[b % chars.length]; }).join('');
  }

  function personId() {
    let id = null;
    try { id = localStorage.getItem(KEY_PERSON); } catch (e) { /* storage blocked */ }
    if (id && ID_PATTERN.test(id)) return id;
    const latest = list().concat(getCurrent() || []).filter(function (s) { return ID_PATTERN.test(String(s.participantCode)); })
      .sort(function (a, b) { return Date.parse(a.startedAt) - Date.parse(b.startedAt); }).pop();
    id = latest ? String(latest.participantCode) : newId();
    localStorage.setItem(KEY_PERSON, id);
    return id;
  }

  /* Saved sessions that belong to the person using this browser. */
  function mine() {
    const id = personId();
    return list().filter(function (s) { return sameCode(s.participantCode, id); });
  }

  /* ---------- per-person backup file ---------- */

  const BACKUP_FORMAT = 'study-signals-backup';
  const OLD_FORMATS = ['stream-discovery-backup'];  /* files saved before the project was renamed */
  const PLANS = ['S1', 'S2', 'S3', 'S4', 'S1_PROTO'];
  const sameCode = function (a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); };

  /* Everything saved on this device for one person (by default, the person using this browser). */
  function backupFor(code) {
    code = code || personId();
    const sessions = list().filter(function (s) { return sameCode(s.participantCode, code); });
    return { format: BACKUP_FORMAT, version: 1, code: code, exportedAt: new Date().toISOString(), sessions: sessions };
  }

  function validSession(s) {
    return s && typeof s === 'object' &&
      typeof s.id === 'string' && s.id.length > 0 && s.id.length <= 100 &&
      /^[A-Za-z0-9-]{1,20}$/.test(String(s.participantCode)) &&
      PLANS.includes(s.plan) &&
      Array.isArray(s.blocks) &&
      !isNaN(Date.parse(s.startedAt));
  }

  /*
   * Add the sessions in a backup to this device. With options.asPerson, the sessions become
   * the browser's own person's (one person per browser): their ID is replaced by this
   * browser's, and the ID they had is kept as importedFromCode. Without it (the researcher
   * page), each session keeps its own ID. A session already here (same id) is
   * replaced only when the backup's copy is further along: complete where this one is
   * not, or with more parts done. Nothing is ever deleted.
   */
  function restore(backup, options) {
    const asPerson = options && options.asPerson ? personId() : null;
    if (!backup || (backup.format !== BACKUP_FORMAT && !OLD_FORMATS.includes(backup.format)) || !Array.isArray(backup.sessions)) {
      throw new Error('This file is not a Study Signals backup.');
    }
    const incoming = backup.sessions.filter(validSession).map(function (s) {
      if (!asPerson || sameCode(s.participantCode, asPerson)) return s;
      return Object.assign({}, s, { participantCode: asPerson, importedFromCode: s.importedFromCode || s.participantCode });
    });
    if (!incoming.length) throw new Error('This backup has no sessions in it that can be read.');
    const all = list();
    const result = { added: 0, updated: 0, unchanged: 0, skipped: backup.sessions.length - incoming.length, codes: [] };
    incoming.forEach(function (s) {
      if (!result.codes.some(function (c) { return sameCode(c, s.participantCode); })) result.codes.push(s.participantCode);
      const i = all.findIndex(function (x) { return x.id === s.id; });
      if (i < 0) { all.push(s); result.added++; return; }
      const here = all[i];
      const further = (s.status === 'complete' && here.status !== 'complete') ||
        (s.status === here.status && s.blocks.length > here.blocks.length);
      if (further) { all[i] = s; result.updated++; } else result.unchanged++;
    });
    all.sort(function (a, b) { return Date.parse(a.startedAt) - Date.parse(b.startedAt); });
    localStorage.setItem(KEY_LIST, JSON.stringify(all));
    return result;
  }

  return { list, getCurrent, saveCurrent, finishCurrent, recoverAbandoned, clearAll, personId, mine, backupFor, restore,
    AGE_BANDS, getAge, setAge, isAdult };
})();
