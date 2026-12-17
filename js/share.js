/*
 * Sharing anonymous data with the project owner (adults 18+ only).
 *
 * What is sent: a random share ID, the random person ID this browser made, the age
 * band, what the person said they are choosing, and their saved sessions with every
 * typed answer removed (replaced by a word count). Nothing is sent until the person
 * ticks the consent box and presses the button. See privacy.html.
 */
window.SD = window.SD || {};

SD.share = (function () {
  'use strict';
  const { h } = SD.util;
  const KEY_SHARED = 'sd.shared.v1';
  const KEY_ALIAS = 'sd.shareperson.v1';
  const DROP_KEYS = ['screen', 'importedFromCode'];   /* device details; a code someone may once have typed */
  const TEXT_KEYS = ['text', 'earlierText'];

  /* Deep copy with typed text replaced by word counts. */
  function sanitize(value) {
    if (Array.isArray(value)) return value.map(sanitize);
    if (value && typeof value === 'object') {
      const out = {};
      Object.keys(value).forEach(function (k) {
        const v = value[k];
        if (TEXT_KEYS.includes(k) && typeof v === 'string') {
          out[k] = null;
          out[k + 'Words'] = v.trim() ? v.trim().split(/\s+/).length : 0;
        } else out[k] = sanitize(v);
      });
      return out;
    }
    return value;
  }

  function randomId(prefix) {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    return prefix + Array.from(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('').toUpperCase();
  }

  /* The ID sent with shares: the browser's own random ID, or, if this browser still uses a
     code someone typed before IDs were automatic, a random stand-in kept for later shares. */
  function shareAs() {
    const id = SD.store.personId();
    if (/^P-[A-Z0-9]{8}$/.test(id)) return id;
    let alias = localStorage.getItem(KEY_ALIAS);
    if (!alias) { alias = randomId('P-'); localStorage.setItem(KEY_ALIAS, alias); }
    return alias;
  }

  function cleanSession(s, as) {
    const out = sanitize(s);
    DROP_KEYS.forEach(function (k) { delete out[k]; });
    out.participantCode = as;
    return out;
  }

  function payload(choosing) {
    const as = shareAs();
    return {
      app: 'study-signals',
      version: 1,
      shareId: randomId('S-'),
      personId: as,
      ageBand: SD.store.getAge(),
      choosing: choosing || null,
      sharedAt: new Date().toISOString(),
      sessions: SD.store.mine().map(function (s) { return cleanSession(s, as); })
    };
  }

  function lastShare() {
    try { return JSON.parse(localStorage.getItem(KEY_SHARED) || 'null'); } catch (e) { return null; }
  }

  async function send(data) {
    const body = JSON.stringify(data);
    try {
      /* text/plain keeps this a "simple" request, so no CORS preflight is needed. */
      const res = await fetch(SD.CONFIG.shareUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body });
      const reply = await res.json();
      if (!reply.ok) throw new Error(reply.error || 'The sheet did not accept the data.');
      return { confirmed: true };
    } catch (e) {
      if (e instanceof TypeError) {
        /* The reply could not be read (network or cross-site rules). Send without reading it. */
        await fetch(SD.CONFIG.shareUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body });
        return { confirmed: false };
      }
      throw e;
    }
  }

  /* The share box for the results page. getChoosing() returns what the person is choosing. */
  function box(getChoosing) {
    if (!SD.CONFIG || !SD.CONFIG.shareUrl) return null;
    const age = SD.store.getAge();
    const section = function () {
      return h('section', { class: 'res-section share-box no-print' }, h('h2', { text: 'Help improve Study Signals' }), Array.from(arguments));
    };
    if (!age) {
      return section(h('p', { class: 'muted' }, 'Adults can share their anonymous data to help improve these puzzles. To do that, first choose your age on the start page.'));
    }
    if (!SD.store.isAdult(age)) {
      return section(h('p', { class: 'muted' }, 'Sharing data is only open to people aged 18 and over, so there is nothing to do here. Your answers stay in this browser.'));
    }
    const last = lastShare();
    const agree = h('input', { type: 'checkbox', id: 'share-agree' });
    const btn = h('button', { class: 'primary', type: 'button', disabled: true }, last ? 'Share again' : 'Share my anonymous data');
    const status = h('p', { class: 'small', 'aria-live': 'polite' });
    agree.addEventListener('change', function () { btn.disabled = !agree.checked; });
    btn.addEventListener('click', async function () {
      if (!agree.checked) return;
      btn.disabled = true;
      status.textContent = 'Sending…';
      const data = payload(getChoosing());
      if (!data.sessions.length) { status.textContent = 'There is nothing to share yet.'; return; }
      try {
        const r = await send(data);
        localStorage.setItem(KEY_SHARED, JSON.stringify({ at: data.sharedAt, shareId: data.shareId, personId: data.personId, sessions: data.sessions.length }));
        status.textContent = (r.confirmed ? 'Thank you, it arrived. ' : 'Thank you, it was sent. ') +
          'If you ever want it deleted, quote this ID: ' + data.personId + '.';
        agree.checked = false;
      } catch (e) {
        status.textContent = 'Sorry, it could not be sent: ' + e.message + ' Please try again later.';
        btn.disabled = false;
      }
    });
    return section(
      h('p', null, 'The puzzles have not been tested on many people yet. If you are 18 or over, you can send your answers anonymously to the person who made this, to help check and improve them.'),
      h('ul', { class: 'small' },
        h('li', null, h('strong', null, 'Sent: '), 'your age band, what you said you are choosing, your choices, which answers were right, how long they took, and your effort ratings, with a random ID.'),
        h('li', null, h('strong', null, 'Not sent: '), 'anything you typed (only the number of words), your name, email, location or device.')),
      h('p', { class: 'small' }, 'It goes to a private Google Sheet. ', h('a', { href: 'privacy.html' }, 'Read how it is used and how to have it deleted.')),
      last ? h('p', { class: 'small muted' }, 'You shared on ' + new Date(last.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) + '. Sharing again sends your sessions again, including any new ones.') : null,
      h('label', { class: 'check' }, agree, h('span', null, 'I am 18 or over, and I agree to share this anonymous data.')),
      h('div', { class: 'actions' }, btn),
      status);
  }

  return { box: box, sanitize: sanitize, payload: payload };
})();
