'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dir = __dirname;
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(dir, 'styles.css'), 'utf8');
const sceneCode = fs.readFileSync(path.join(dir, 'scene3d.js'), 'utf8');
const appCode = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');
const oneFile = fs.readFileSync(path.join(dir, 'Giang_Sinh_Khuong_Khanh_Linh_1File.html'), 'utf8');

// 1) Syntax check both scripts via vm.Script (complements node --check)
new vm.Script(sceneCode, { filename: 'scene3d.js' });
new vm.Script(appCode, { filename: 'app.js' });

// 2) Single-file bundle parity & easy-edit config placement
const keyLineRe = /window\.WISH_WEB3FORMS_KEY = '[^']*';/;
const htmlKeyLine = html.split(/\r?\n/).slice(0, 20).join('\n').match(keyLineRe)?.[0];
const oneFileKeyLine = oneFile.split(/\r?\n/).slice(0, 20).join('\n').match(keyLineRe)?.[0];
assert.ok(htmlKeyLine, 'index.html missing config line in top 20 lines');
assert.ok(oneFileKeyLine, '1File HTML missing config line in top 20 lines');
assert.equal(oneFileKeyLine, htmlKeyLine, '1File HTML config key must match index.html');
for (const ref of ['./assets/', './styles.css', './scene3d.js', './app.js']) {
  assert.ok(!oneFile.includes(ref), `1File HTML still contains un-inlined reference: ${ref}`);
}
assert.ok(oneFile.includes('id="wishSenderInput"'), '1File HTML missing wishSenderInput');
assert.ok(oneFile.includes(css.slice(css.indexOf('.wish-sender-input'), css.indexOf('.wish-input-group'))), '1File HTML missing new CSS');
assert.ok(css.includes('.wish-dock') && oneFile.includes('.wish-dock'), 'CSS/1File missing .wish-dock');
assert.ok(css.includes('.author-credit') && oneFile.includes('.author-credit'), 'CSS/1File missing .author-credit');
assert.ok(oneFile.includes('function setUserWishStarStatus(idx, status)'), '1File HTML missing scene3d status helper');
assert.ok(oneFile.includes('async function sendWishToOwner(wishText, senderName)'), '1File HTML missing app sendWishToOwner');
for (const [label, src] of [['app.js', appCode], ['1File HTML', oneFile]]) {
  assert.ok(!src.includes('saved.unlockedWishes'), `${label} must not restore saved.unlockedWishes`);
  assert.ok(!src.includes('saved.voucherActivated'), `${label} must not restore saved.voucherActivated`);
  assert.ok(!src.includes('unlockedWishes: Array.from(unlockedWishes)'), `${label} must not persist unlockedWishes`);
}

// 2b) Standalone wish dock placement & author credit parity
for (const [label, doc] of [['index.html', html], ['1File HTML', oneFile]]) {
  const wishDockBlock = doc.match(/<section class="wish-dock" id="wishDock"[\s\S]*?<\/section>/)?.[0];
  const decorDrawerBlock = doc.match(/<section class="decor-drawer" id="decorDrawer"[\s\S]*?<\/section>/)?.[0];
  assert.ok(wishDockBlock, `${label} missing #wishDock section`);
  assert.ok(decorDrawerBlock, `${label} missing #decorDrawer section`);
  assert.ok(wishDockBlock.includes('id="wishSenderInput"'), `${label} wishSenderInput must be inside #wishDock`);
  assert.ok(wishDockBlock.includes('id="personalWishInput"'), `${label} personalWishInput must be inside #wishDock`);
  assert.ok(wishDockBlock.includes('id="sendWishStarBtn"'), `${label} sendWishStarBtn must be inside #wishDock`);
  assert.ok(wishDockBlock.includes('id="wishStarsList"'), `${label} wishStarsList must be inside #wishDock`);
  assert.ok(!decorDrawerBlock.includes('id="wishSenderInput"'), `${label} decorDrawer must not contain wishSenderInput`);
  assert.ok(!decorDrawerBlock.includes('id="personalWishInput"'), `${label} decorDrawer must not contain personalWishInput`);
  const authorBlock = doc.match(/<div class="author-credit" id="authorCredit"[\s\S]*?<\/div>/)?.[0];
  assert.ok(authorBlock && authorBlock.includes('Ng Văn Tuyển'), `${label} missing #authorCredit with exact text "Ng Văn Tuyển"`);
  assert.ok(doc.indexOf('id="hudLayer"') < doc.indexOf('id="authorCredit"'), `${label} #authorCredit must come after #hudLayer`);
}

// Minimal DOM harness so the REAL app.js executes end-to-end
function makeEl(id = '') {
  const listeners = new Map();
  const classes = new Set();
  const el = {
    id,
    value: '',
    textContent: '',
    innerHTML: '',
    disabled: false,
    hidden: false,
    width: 300,
    height: 150,
    style: { setProperty() {}, removeProperty() {} },
    classList: {
      add: (...cs) => cs.forEach((c) => classes.add(c)),
      remove: (...cs) => cs.forEach((c) => classes.delete(c)),
      toggle: (c, force) => (force === undefined ? (classes.has(c) ? (classes.delete(c), false) : (classes.add(c), true)) : (force ? classes.add(c) : classes.delete(c), force)),
      contains: (c) => classes.has(c)
    },
    addEventListener: (ev, fn) => {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    dispatchEvent: async (ev) => {
      let res;
      const fns = [...(listeners.get(ev.type) || [])];
      for (const fn of fns) res = await fn(ev);
      return res;
    },
    click: () => el.dispatchEvent({ type: 'click', preventDefault() {}, stopPropagation() {} }),
    focus: () => { el.focused = true; },
    setAttribute() {},
    getAttribute: () => null,
    appendChild() {},
    removeChild() {},
    getContext: () => ({ clearRect() {}, save() {}, restore() {}, translate() {}, rotate() {}, beginPath() {}, arc() {}, fill() {}, stroke() {}, fillRect() {}, setTransform() {}, createRadialGradient: () => ({ addColorStop() {} }), moveTo() {}, lineTo() {}, closePath() {} }),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 300, height: 150, right: 300, bottom: 150 }),
    querySelector: () => null,
    querySelectorAll: () => [],
    pause() {},
    play: () => Promise.resolve()
  };
  return el;
}

function bootApp({ initialKey = '', savedState = null, fetchImpl, innerWidth = 1280, innerHeight = 720 } = {}) {
  const els = new Map();
  const getEl = (id) => {
    if (!els.has(id)) els.set(id, makeEl(id));
    return els.get(id);
  };
  // Wire wishStarsList & modalContentHost so generated chips and retry button are clickable
  const wishStarsList = getEl('wishStarsList');
  let chipNodes = [];
  wishStarsList.querySelectorAll = (sel) => (sel === '.wish-star-chip' ? chipNodes : []);
  Object.defineProperty(wishStarsList, 'innerHTML', {
    get() { return this._html || ''; },
    set(v) {
      this._html = String(v);
      chipNodes = Array.from(this._html.matchAll(/data-wstar-idx="(\d+)"/g)).map((m) => {
        const c = makeEl(`chip-${m[1]}`);
        c.getAttribute = (name) => (name === 'data-wstar-idx' ? m[1] : null);
        return c;
      });
    }
  });
  const modalContentHost = getEl('modalContentHost');
  let modalChildIds = [];
  Object.defineProperty(modalContentHost, 'innerHTML', {
    get() { return this._html || ''; },
    set(v) {
      for (const oldId of modalChildIds) els.delete(oldId);
      modalChildIds = [];
      this._html = String(v);
      for (const m of this._html.matchAll(/id="([^"]+)"/g)) {
        modalChildIds.push(m[1]);
        els.set(m[1], makeEl(m[1]));
      }
    }
  });

  // Real scene star state mirroring scene3d.js launch/status/get/restore contract
  const stars = [];
  const sceneApi = {
    unlockedWishCalls: [],
    finalStarUnlockedCalls: 0,
    init(_canvas, opts) { sceneApi.callbacks = opts.callbacks; },
    setBowColor() {}, setCustomOrnaments() {},
    setWishUnlocked(idx) { sceneApi.unlockedWishCalls.push(idx); },
    unlockFinalStar() { sceneApi.finalStarUnlockedCalls++; },
    setConstellationAwakened() {},
    getBowRgb: () => [255, 143, 171], getCustomOrnaments: () => [],
    launchPersonalWishStar(wishText, senderName, emailStatus) {
      stars.push({
        wishText,
        senderName: typeof senderName === 'string' ? senderName.trim() : '',
        emailStatus: typeof emailStatus === 'string' ? emailStatus : 'local',
        targetAz: 1, targetR: 1, targetY: 1
      });
      return stars.length - 1;
    },
    setUserWishStarStatus(idx, status) { if (stars[idx]) stars[idx].emailStatus = status; },
    getUserWishStars() { return stars.map((w) => ({ ...w })); },
    restoreUserWishStars(list) {
      stars.length = 0;
      if (!Array.isArray(list)) return;
      for (const w of list) {
        if (!w || typeof w.wishText !== 'string' || !w.wishText.trim()) continue;
        if (!isFinite(w.targetAz) || !isFinite(w.targetR) || !isFinite(w.targetY)) continue;
        const normalized = w.emailStatus === 'sent' ? 'sent'
          : (w.emailStatus === 'sending' || w.emailStatus === 'failed') ? 'failed'
          : 'local';
        stars.push({
          wishText: w.wishText,
          senderName: typeof w.senderName === 'string' ? w.senderName.trim() : '',
          emailStatus: normalized,
          targetAz: Number(w.targetAz), targetR: Number(w.targetR), targetY: Number(w.targetY)
        });
      }
    }
  };

  let stored = savedState ? JSON.stringify(savedState) : null;
  const warnings = [];
  const storage = {
    getItem: () => stored,
    setItem: (_k, v) => { stored = v; },
    removeItem: () => { stored = null; }
  };

  const sandbox = {
    console: { log() {}, warn: (...a) => warnings.push(a.join(' ')), error() {} },
    FormData,
    AbortController,
    URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} },
    Date, Math, JSON, Number, String, Array, Set, Map, Object, Boolean, RegExp, Promise, isFinite,
    setTimeout: () => 1,
    clearTimeout: () => {},
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    performance: { now: () => 0 },
    navigator: { userAgent: '', platform: '', maxTouchPoints: 0 },
    fetch: fetchImpl || (async () => { throw new Error('fetch should not be called'); }),
    document: {
      body: makeEl('body'),
      documentElement: makeEl('html'),
      getElementById: (id) => (id === 'retryStarWishBtn' ? (els.get(id) || null) : getEl(id)),
      querySelector: () => makeEl('qs'),
      querySelectorAll: () => [],
      createElement: () => makeEl('created'),
      addEventListener() {}
    },
    window: null
  };
  sandbox.window = sandbox;
  sandbox.WISH_WEB3FORMS_KEY = initialKey;
  sandbox.AsciiScene3D = sceneApi;
  sandbox.localStorage = storage;
  sandbox.location = { protocol: 'file:', origin: 'null', pathname: '/Giang_Sinh_Khuong_Khanh_Linh_1File.html', reload() {} };
  sandbox.innerWidth = innerWidth;
  sandbox.innerHeight = innerHeight;
  sandbox.devicePixelRatio = 1;
  sandbox.matchMedia = () => ({ matches: false, addEventListener() {} });
  sandbox.addEventListener = () => {};

  vm.runInNewContext(appCode, sandbox, { filename: 'app.js' });
  return { sandbox, getEl, stars, warnings, getChips: () => chipNodes, getStored: () => JSON.parse(stored || 'null'), sceneApi };
}

(async () => {
  // 3) Empty wish -> blocked, no fetch, no star
  {
    let fetchCalls = 0;
    const h = bootApp({ initialKey: 'k-test', fetchImpl: async () => { fetchCalls++; return { ok: true, json: async () => ({ success: true }) }; } });
    h.getEl('personalWishInput').value = '   \n\t  ';
    await h.getEl('sendWishStarBtn').click();
    assert.equal(fetchCalls, 0);
    assert.equal(h.stars.length, 0);
    assert.ok(h.getEl('personalWishInput').focused);
  }

  // 4) Unconfigured key -> local star, zero fetch calls, console warning & clear toast
  {
    let fetchCalls = 0;
    const h = bootApp({ initialKey: '', fetchImpl: async () => { fetchCalls++; return { ok: true, json: async () => ({ success: true }) }; } });
    h.getEl('wishSenderInput').value = 'Minh';
    h.getEl('personalWishInput').value = 'Chúc Giáng Sinh vui vẻ';
    await h.getEl('sendWishStarBtn').click();
    assert.equal(fetchCalls, 0);
    assert.equal(h.stars.length, 1);
    assert.equal(h.stars[0].emailStatus, 'local');
    assert.equal(h.stars[0].senderName, 'Minh');
    assert.ok(h.warnings.some((w) => w.includes('WISH_WEB3FORMS_KEY')));
    assert.ok(h.getEl('toastBanner').textContent.includes('Chưa gắn key'));
  }

  // 5) Configured key + sender + wish -> CORS-simple FormData POST, button disabled in flight, status -> sent, sender preserved
  {
    let capturedUrl = null;
    let capturedOpts = null;
    let wasDisabledDuringFetch = false;
    let resolveFetch;
    const h = bootApp({
      initialKey: '  demo-access-key  ',
      fetchImpl: (url, opts) => {
        capturedUrl = url;
        capturedOpts = opts;
        wasDisabledDuringFetch = h.getEl('sendWishStarBtn').disabled;
        return new Promise((resolve) => { resolveFetch = resolve; });
      }
    });
    h.getEl('wishSenderInput').value = '  An\r\nBcc:evil@x.com  ';
    h.getEl('personalWishInput').value = 'Ước cả nhà bình an <img src=x onerror=alert(1)>';
    const sendPromise = h.getEl('sendWishStarBtn').click();
    await Promise.resolve();
    assert.equal(wasDisabledDuringFetch, true, 'send button must be disabled while request is in flight');
    assert.equal(h.stars[0].emailStatus, 'sending');
    resolveFetch({ ok: true, status: 200, json: async () => ({ success: true }) });
    await sendPromise;

    assert.equal(capturedUrl, 'https://api.web3forms.com/submit');
    assert.equal(capturedOpts.method, 'POST');
    assert.equal(capturedOpts.headers, undefined, 'must not pass custom headers (keeps CORS-simple POST)');
    assert.ok(capturedOpts.body instanceof FormData);
    assert.equal(capturedOpts.body.get('access_key'), 'demo-access-key');
    assert.equal(capturedOpts.body.get('botcheck'), '');
    // 6) Control chars sanitized in subject & from_name; XSS escaped in chip & modal HTML
    assert.ok(!/[\r\n]/.test(capturedOpts.body.get('subject')));
    assert.ok(!/[\r\n]/.test(capturedOpts.body.get('from_name')));
    assert.equal(capturedOpts.body.get('from_name'), 'An Bcc:evil@x.com');
    assert.ok(capturedOpts.body.get('message').includes('Mở trực tiếp từ file HTML (file://)'));
    assert.equal(h.stars[0].emailStatus, 'sent');
    assert.equal(h.getEl('sendWishStarBtn').disabled, false);
    assert.equal(h.getEl('personalWishInput').value, '');
    assert.equal(h.getEl('wishSenderInput').value, '  An\r\nBcc:evil@x.com  ');
    assert.ok(!h.getEl('wishStarsList').innerHTML.includes('<img'), 'chip HTML must escape XSS');
    assert.ok(h.getEl('wishStarsList').innerHTML.includes('&lt;img src=x onerror=alert(1)&gt;'));
    await h.getChips()[0].click();
    assert.ok(!h.getEl('modalContentHost').innerHTML.includes('<img'), 'modal HTML must escape XSS');
    assert.ok(h.getEl('modalContentHost').innerHTML.includes('Đã gửi điều ước tới người tặng'));
  }

  // 7) Failure ({ success: false } / network error) -> failed status + retry succeeds without duplicating star
  {
    let attempt = 0;
    const h = bootApp({
      initialKey: 'demo-key',
      fetchImpl: async () => {
        attempt++;
        if (attempt === 1) return { ok: true, status: 200, json: async () => ({ success: false, message: 'quota' }) };
        if (attempt === 2) throw new Error('offline');
        return { ok: true, status: 200, json: async () => ({ success: true }) };
      }
    });
    h.getEl('personalWishInput').value = 'Mong năm mới an lành';
    await h.getEl('sendWishStarBtn').click();
    assert.equal(h.stars.length, 1);
    assert.equal(h.stars[0].emailStatus, 'failed');
    assert.ok(h.getEl('wishStarsList').innerHTML.includes('wish-star-failed'));

    await h.getChips()[0].click();
    assert.ok(h.getEl('modalContentHost').innerHTML.includes('id="retryStarWishBtn"'));
    // Attempt 2 fails -> stays failed and button re-enabled
    await h.getEl('retryStarWishBtn').click();
    assert.equal(h.stars[0].emailStatus, 'failed');
    assert.equal(h.getEl('retryStarWishBtn').disabled, false);
    // Attempt 3 succeeds -> transitions to sent, still only 1 star, retry button removed
    await h.getEl('retryStarWishBtn').click();
    assert.equal(h.stars.length, 1);
    assert.equal(h.stars[0].emailStatus, 'sent');
    assert.equal(h.getStored().userWishStars3D[0].emailStatus, 'sent');
    assert.ok(!h.getEl('modalContentHost').innerHTML.includes('id="retryStarWishBtn"'));
    assert.equal(h.sandbox.document.getElementById('retryStarWishBtn'), null);
  }

  // 8) Legacy localStorage restore + 'sending' normalizes to 'failed'
  {
    const h = bootApp({
      initialKey: 'demo-key',
      savedState: {
        v: 2,
        userWishStars3D: [
          { wishText: 'Legacy wish', targetAz: 1, targetR: 1, targetY: 1 },
          { wishText: 'Interrupted wish', senderName: 'Linh', emailStatus: 'sending', targetAz: 2, targetR: 1, targetY: 1 }
        ]
      }
    });
    assert.equal(h.stars.length, 2);
    assert.equal(h.stars[0].senderName, '');
    assert.equal(h.stars[0].emailStatus, 'local');
    assert.equal(h.stars[1].senderName, 'Linh');
    assert.equal(h.stars[1].emailStatus, 'failed');
  }

  // 9) Desktop wish dock starts expanded, toggles collapse/expand, updates count badges & stays expanded on submit
  {
    const h = bootApp({
      initialKey: 'demo-key',
      innerWidth: 1280,
      innerHeight: 720,
      fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ success: true }) })
    });
    assert.equal(h.getEl('wishDockWrap').classList.contains('expanded'), true, 'desktop wish dock must start expanded');
    await h.getEl('wishDockCollapseBtn').click();
    assert.equal(h.getEl('wishDockWrap').classList.contains('expanded'), false, 'collapse button must fold dock');
    await h.getEl('wishDockToggle').click();
    assert.equal(h.getEl('wishDockWrap').classList.contains('expanded'), true, 'toggle pill must expand dock');
    h.getEl('personalWishInput').value = 'Mong một mùa Noel thật bình an';
    await h.getEl('sendWishStarBtn').click();
    assert.equal(h.getEl('wishDockWrap').classList.contains('expanded'), true, 'desktop dock must stay expanded after submit');
    assert.equal(h.getEl('wishPillCount').hidden, false);
    assert.equal(h.getEl('wishPillCount').textContent, '1');
    assert.equal(h.getEl('wishHeaderCount').hidden, false);
    assert.equal(h.getEl('wishHeaderCount').textContent, '1');
  }

  // 10) Mobile wish dock starts collapsed, expands on toggle & auto-collapses after submit
  {
    const h = bootApp({
      initialKey: 'demo-key',
      innerWidth: 390,
      innerHeight: 844,
      fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ success: true }) })
    });
    assert.equal(h.getEl('wishDockWrap').classList.contains('expanded'), false, 'mobile wish dock must start collapsed');
    await h.getEl('wishDockToggle').click();
    assert.equal(h.getEl('wishDockWrap').classList.contains('expanded'), true, 'mobile toggle pill must expand dock');
    h.getEl('personalWishInput').value = 'Chúc Giáng Sinh thật ấm áp';
    await h.getEl('sendWishStarBtn').click();
    assert.equal(h.getEl('wishDockWrap').classList.contains('expanded'), false, 'mobile dock must collapse after submit');
    assert.equal(h.getEl('wishPillCount').textContent, '1');
    assert.equal(h.getEl('wishHeaderCount').textContent, '1');
  }

  // 11) Legacy localStorage unlockedWishes & voucherActivated must be ignored on boot and omitted on save
  {
    const h = bootApp({
      initialKey: 'demo-key',
      savedState: {
        v: 2,
        unlockedWishes: [0, 1, 2, 3, 4, 5],
        voucherActivated: true,
        userWishStars3D: [{ wishText: 'Keep me', targetAz: 1, targetR: 1, targetY: 1 }]
      }
    });
    assert.equal(h.getEl('progressBadgeText').textContent, 'Đã mở 0/6 lời chúc');
    assert.equal(h.getEl('progressBadge').classList.contains('unlocked'), false);
    assert.equal(h.getEl('letterHudBtn').hidden, true);
    assert.equal(h.getEl('mLetterBtn').hidden, true);
    assert.equal(h.sceneApi.unlockedWishCalls.length, 0);
    assert.equal(h.sceneApi.finalStarUnlockedCalls, 0);
    assert.equal(h.stars.length, 1);

    await h.getEl('sfxToggleBtn').click();
    assert.equal(h.getStored().unlockedWishes, undefined);
    assert.equal(h.getStored().voucherActivated, undefined);
  }

  console.log('ALL WISH DELIVERY CHECKS PASSED');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
