/*
 * Local storage for sessions. Data never leaves the device unless someone exports
 * it: the researcher page, or a person saving a backup file of their own sessions.
 */
window.SD = window.SD || {};

SD.store = (function () {
  'use strict';
  const KEY_LIST = 'sd.sessions.v1';
  const KEY_CURRENT = 'sd.current.v1';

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
  }

  /* ---------- per-person backup file ---------- */

  const BACKUP_FORMAT = 'stream-discovery-backup';
  const PLANS = ['S1', 'S2', 'S3', 'S4', 'S1_PROTO'];
  const sameCode = function (a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); };

  /* Everything saved on this device for one code. */
  function backupFor(code) {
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
   * Add the sessions in a backup to this device. A session already here (same id) is
   * replaced only when the backup's copy is further along: complete where this one is
   * not, or with more parts done. Nothing is ever deleted.
   */
  function restore(backup) {
    if (!backup || backup.format !== BACKUP_FORMAT || !Array.isArray(backup.sessions)) {
      throw new Error('This file is not a Stream Discovery backup.');
    }
    const incoming = backup.sessions.filter(validSession);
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

  return { list, getCurrent, saveCurrent, finishCurrent, recoverAbandoned, clearAll, backupFor, restore };
})();
