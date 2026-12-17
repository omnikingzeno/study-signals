/*
 * Backup buttons shared by the session, results and researcher pages.
 * A backup is a JSON file of one person's sessions (or several files, on the
 * researcher page). It is made and read entirely in the browser.
 */
window.SD = window.SD || {};

SD.backup = (function () {
  'use strict';
  const { h, download } = SD.util;
  const MAX_BYTES = 5 * 1024 * 1024;

  function today() { return new Date().toISOString().slice(0, 10); }

  /* Download a backup of everything this browser's person has done. Returns how many sessions it held. */
  function save() {
    const data = SD.store.backupFor();
    if (!data.sessions.length) return 0;
    download('study-signals-backup-' + today() + '.json', JSON.stringify(data), 'application/json');
    return data.sessions.length;
  }

  function saveButton(label) {
    const status = h('span', { class: 'muted small backup-status', 'aria-live': 'polite' });
    const btn = h('button', { class: 'secondary', type: 'button', onclick: function () {
      const n = save();
      status.textContent = n ? 'Saved a backup of ' + n + (n === 1 ? ' session.' : ' sessions.') : 'Nothing is saved in this browser yet.';
    } }, label || 'Save a backup file');
    return h('span', { class: 'backup-control' }, btn, status);
  }

  /* RFC 4180 CSV (quoted fields, doubled quotes, newlines inside quotes). */
  function parseCsv(text) {
    const rows = [];
    let row = [], field = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false; }
        else field += c;
      } else if (c === '"') quoted = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field); rows.push(row); row = []; field = '';
      } else field += c;
    }
    if (field || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  /* A CSV downloaded from the shares Google Sheet, turned into a backup-shaped object. */
  function backupFromSheetCsv(text) {
    const rows = parseCsv(text.replace(/^\uFEFF/, ''));
    const head = rows.shift() || [];
    const col = function (name) { return head.indexOf(name); };
    if (col('session_json') < 0) throw new Error('This CSV is not a download of the shares sheet.');
    const parts = ['session_json', 'session_json_2', 'session_json_3'].map(col).filter(function (i) { return i >= 0; });
    const sessions = [];
    rows.forEach(function (r) {
      const json = parts.map(function (i) { return r[i] || ''; }).join('');
      if (!json.trim()) return;
      try {
        const s = JSON.parse(json);
        if (col('age_band') >= 0 && !s.ageBand) s.ageBand = r[col('age_band')];
        sessions.push(s);
      } catch (e) { /* skip a damaged row */ }
    });
    return { format: 'study-signals-backup', version: 1, sessions: sessions };
  }

  function describe(r, asPerson) {
    const parts = [];
    if (r.added) parts.push(r.added + (r.added === 1 ? ' session added' : ' sessions added'));
    if (r.updated) parts.push(r.updated + ' updated');
    if (r.unchanged) parts.push(r.unchanged + ' already here');
    if (r.skipped) parts.push(r.skipped + ' could not be read');
    return (asPerson ? 'Loaded your backup: ' : 'Loaded the backup for ' + r.codes.join(', ') + ': ') + parts.join(', ') + '.';
  }

  /* A message waiting for the control that a page redraw creates (see loadControl). */
  let pending = null;

  /*
   * A button that opens a file picker and merges the chosen backup(s) into this device.
   * options.asPerson: the sessions become this browser's person's (start and results pages).
   * onDone runs once, after all files are read, and only if something loaded. If it redraws
   * the page, the new control shows the message.
   */
  function loadControl(onDone, options) {
    options = options || {};
    const status = h('span', { class: 'muted small backup-status', 'aria-live': 'polite' });
    if (pending) {
      status.textContent = pending.text;
      status.classList.toggle('backup-error', pending.error);
      pending = null;
    }
    const input = h('input', { type: 'file', accept: options.csv ? '.json,application/json,.csv,text/csv' : '.json,application/json', hidden: true, multiple: !!options.multiple });
    input.addEventListener('change', async function () {
      const files = Array.from(input.files || []);
      input.value = '';
      const messages = [];
      let anyLoaded = false;
      for (const file of files) {
        try {
          if (file.size > MAX_BYTES) throw new Error('This file is too large to be a backup.');
          let data;
          const text = await file.text();
          if (options.csv && /\.csv$/i.test(file.name)) data = backupFromSheetCsv(text);
          else {
            try { data = JSON.parse(text); } catch (e) { throw new Error('This file is not a Study Signals backup.'); }
          }
          const r = SD.store.restore(data, { asPerson: !!options.asPerson });
          anyLoaded = true;
          messages.push((files.length > 1 ? file.name + ': ' : '') + describe(r, options.asPerson));
        } catch (e) {
          messages.push((files.length > 1 ? file.name + ': ' : '') + e.message);
        }
      }
      const message = { text: messages.join(' '), error: !anyLoaded };
      status.textContent = message.text;
      status.classList.toggle('backup-error', message.error);
      if (anyLoaded && onDone) {
        pending = message;
        try { onDone(); } finally { pending = null; }
      }
    });
    const btn = h('button', { class: 'secondary', type: 'button', onclick: function () { input.click(); } },
      options.label || 'Load a backup file');
    return h('span', { class: 'backup-control' }, btn, input, status);
  }

  return { save: save, saveButton: saveButton, loadControl: loadControl, parseCsv: parseCsv, backupFromSheetCsv: backupFromSheetCsv };
})();
