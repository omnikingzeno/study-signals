/**
 * Study Signals: receive shared data into a Google Sheet.
 *
 * Setup (about 5 minutes, see the README section "Collecting shared data"):
 *   1. Create a new Google Sheet. Open Extensions > Apps Script.
 *   2. Replace the code there with this whole file, and save.
 *   3. Deploy > New deployment > type "Web app".
 *      Execute as: Me.  Who has access: Anyone.
 *   4. Copy the web app URL (it ends in /exec) into js/config.js as shareUrl.
 *
 * Each shared session becomes one row in the "shares" tab. Typed answers never arrive:
 * the app removes them before sending. Under-18 shares are refused here as well.
 */

var SHEET_NAME = 'shares';
var HEADERS = ['received_at', 'share_id', 'person_id', 'age_band', 'choosing',
  'session_id', 'plan', 'status', 'started_at', 'ended_at', 'session_json', 'session_json_2', 'session_json_3'];
var ADULT_BANDS = ['18-24', '25-34', '35-49', '50+'];
var PLANS = ['S1', 'S2', 'S3', 'S4', 'Q', 'S1_PROTO'];
var MAX_BODY = 600000;      // characters
var MAX_SESSIONS = 12;
var CELL = 49000;           // Google Sheets allows 50,000 characters per cell

function doPost(e) {
  try {
    var body = e && e.postData && e.postData.contents;
    if (!body || body.length > MAX_BODY) return reply_({ ok: false, error: 'Empty or too large.' });
    var data = JSON.parse(body);
    if (data.app !== 'study-signals') return reply_({ ok: false, error: 'Not Study Signals data.' });
    if (ADULT_BANDS.indexOf(data.ageBand) < 0) return reply_({ ok: false, error: 'Sharing is only open to people aged 18 and over.' });
    if (!/^[A-Za-z0-9-]{1,24}$/.test(String(data.shareId)) || !/^[A-Za-z0-9-]{1,24}$/.test(String(data.personId))) {
      return reply_({ ok: false, error: 'Missing ID.' });
    }
    var sessions = Array.isArray(data.sessions) ? data.sessions.slice(0, MAX_SESSIONS) : [];
    if (!sessions.length) return reply_({ ok: false, error: 'No sessions.' });

    var rows = [];
    var now = new Date().toISOString();
    sessions.forEach(function (s) {
      if (!s || PLANS.indexOf(s.plan) < 0 || !Array.isArray(s.blocks)) return;
      var json = JSON.stringify(s);
      if (json.length > CELL * 3) return;
      rows.push([now, data.shareId, data.personId, data.ageBand, clean_(data.choosing),
        clean_(s.id), s.plan, clean_(s.status), clean_(s.startedAt), clean_(s.endedAt),
        json.slice(0, CELL), json.slice(CELL, CELL * 2), json.slice(CELL * 2)]);
    });
    if (!rows.length) return reply_({ ok: false, error: 'No readable sessions.' });

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var sheet = sheet_();
      sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
    } finally {
      lock.releaseLock();
    }
    return reply_({ ok: true, rows: rows.length });
  } catch (err) {
    return reply_({ ok: false, error: 'Could not read the data.' });
  }
}

function doGet() {
  return ContentService.createTextOutput('Study Signals data receiver is running.');
}

function sheet_() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/* Short plain values only; a leading = + - @ is neutralised so nothing runs as a formula. */
function clean_(v) {
  if (v === null || v === undefined) return '';
  var s = String(v).slice(0, 64);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
