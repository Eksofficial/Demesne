// mod: padui. Menus on a controller or keyboard: spatial navigation, focus that survives re-renders, scrolling,
// controller prompts, and the two comfort settings (camera shake, text size). Loaded last so every dialog exists.
DEMESNE_MODS.push(function padUiMod() {
  const roots = () => [...document.querySelectorAll('.dlg'), $('board'), $('winter')];
  const isOpen = r => !!r && getComputedStyle(r).display !== 'none';
  const openRoot = () => $('winter').style.display === 'flex' ? $('winter') : S.boardOpen ? $('board') : S.dlg ? $(S.dlg) : null;
  const items = root => [...root.querySelectorAll('button:not([disabled]),input[type=range],[tabindex="0"]')].filter(e => e.getClientRects().length);
  const scroller = root => root.id === 'winter' ? root.querySelector('.card') : root;

  // ---- who is driving: a mouse click leaves old keyboard behaviour alone ----
  let byMouse = true;
  addEventListener('pointerdown', () => { byMouse = true }, true);
  addEventListener('keydown', e => { if (e.key === 'Tab' || e.key.startsWith('Arrow')) byMouse = false }, true);
  const focus = (el, scroll) => {
    if (!el) return;
    el.focus({ preventScroll: true });
    if (scroll) el.scrollIntoView({ block: 'nearest' });
  };

  // ---- Tab stays inside the open dialog ----
  addEventListener('keydown', e => {
    const r = e.key === 'Tab' && openRoot(); if (!r) return;
    const list = items(r); if (!list.length) return;
    e.preventDefault(); byMouse = false;
    const i = list.indexOf(document.activeElement);
    focus(list[i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + list.length) % list.length], true);
  }, true);

  // ---- Enter and Space press the focused button, instead of closing the dialog or going to bed ----
  addEventListener('keydown', e => {
    const k = e.key; if (k !== 'Enter' && k !== ' ') return;
    const r = openRoot(), a = document.activeElement;
    if (!r || byMouse || !a || !r.contains(a) || a.tagName === 'INPUT') return;
    if (S.dlg === 'settings' && a.dataset.key && a.classList.contains('wait')) return;   // binding this very key
    e.stopImmediatePropagation();
    if (e.repeat) { e.preventDefault(); return }   // a key still held from opening the dialog presses nothing
    if (a.tagName !== 'BUTTON') { e.preventDefault(); a.click() }
  }, true);

  // ---- remember what was focused in each dialog, and put it back after a re-render ----
  const sig = el => el.id ? '#' + el.id : el.tagName + JSON.stringify(el.dataset) + (el.dataset && Object.keys(el.dataset).length ? '' : el.textContent);
  const keep = new Map(), lastSlot = {};
  document.addEventListener('focusin', e => {
    const el = e.target, r = el.closest && el.closest('.dlg,#board,#winter'); if (!r) return;
    keep.set(r, { sig: sig(el), idx: items(r).indexOf(el) });
    if (el.classList.contains('isl')) lastSlot[r.id] = sig(el);
  });
  function restore(r) {
    const k = keep.get(r), a = document.activeElement;
    if (!k || (a && r.contains(a) && !a.disabled)) return;
    const list = items(r); if (!list.length) return;
    const el = list.find(x => sig(x) === k.sig) || list.find(x => sig(x) === lastSlot[r.id]) || list[Math.max(0, Math.min(k.idx, list.length - 1))];
    focus(el, true);
  }
  // the item a dialog should start on
  const FIRST = { newq: 'nqNo', resetq: 'rqNo', fireside: 'fsStay', fish: 'fiGo', talk: 'tkNext', winter: 'wtGo', finale: 'fnGo', sleepq: 'sqYes', journal: 'jrClose', map: 'mapClose' };
  const CLOSE = { newq: 'nqNo', shop: 'shClose', sell: 'slClose', board: 'bdClose', chest: 'chClose', cook: 'ckClose', gift: 'gfClose', bag: 'bgClose', journal: 'jrClose', map: 'mapClose', winter: 'wtGo', resetq: 'rqNo' };
  function first(r) {
    if (!isOpen(r) || (r.contains(document.activeElement) && document.activeElement !== r)) return;
    let el;
    if (PAD.con) el = (FIRST[r.id] && $(FIRST[r.id])) || items(r)[0];
    // keyboard: start on the harmless button, so Space still closes and never buys by accident
    else el = CLOSE[r.id] && $(CLOSE[r.id]);
    if (!el || el.disabled) el = PAD.con ? items(r)[0] : null;
    if (!el) return;
    byMouse = false;
    scroller(r).scrollTop = 0;
    focus(el, !FIRST[r.id] && !el.closest('.dlg>.close,.dlg>.row2') && !r.querySelector('.ord,.jgrid'));   // long lists open at the top (the footer is always in view)
  }
  for (const r of roots()) {
    let was = isOpen(r);
    new MutationObserver(() => {
      const now = isOpen(r);
      if (now && !was) { keep.delete(r); delete lastSlot[r.id]; setTimeout(() => first(r), 0) }
      was = now;
    }).observe(r, { attributes: true, attributeFilter: ['style'] });
    new MutationObserver(() => { if (isOpen(r) && !byMouse) restore(r) }).observe(r, { subtree: true, childList: true, attributes: true, attributeFilter: ['disabled'] });
  }

  // ---- controller navigation ----
  // the nearest item in the pressed direction, so grids (satchel, chest, gifts) move the way they look
  function toward(list, cur, dx, dy) {
    const c = cur.getBoundingClientRect(); let best = null, score = 1e9;
    const gap = (a0, a1, b0, b1) => Math.max(0, b0 - a1, a0 - b1);
    for (const el of list) {
      if (el === cur) continue;
      const r = el.getBoundingClientRect();
      const ahead = dx ? (r.left + r.width / 2 - c.left - c.width / 2) * dx : (r.top + r.height / 2 - c.top - c.height / 2) * dy;
      if (ahead < 4) continue;
      const along = dx ? gap(c.left, c.right, r.left, r.right) : gap(c.top, c.bottom, r.top, r.bottom);
      const across = dx ? gap(c.top, c.bottom, r.top, r.bottom) : gap(c.left, c.right, r.left, r.right);
      if (dx && across > 0) continue;
      const s = along + across * 3 + Math.abs(dx ? (r.top + r.height / 2) - (c.top + c.height / 2) : (r.left + r.width / 2) - (c.left + c.width / 2)) * .1;
      if (s < score) { score = s; best = el }
    }
    return best;
  }
  const held = {};
  uiNav = function (root, gp, press, dt) {
    const sc = scroller(root), list = items(root), now = performance.now();
    const ry = gp.axes[3] || 0;
    if (Math.abs(ry) > .25) sc.scrollTop += ry * 900 * (dt || .016);
    // a direction fires once when pressed, then repeats while held
    const down = i => !!(gp.buttons[i] && gp.buttons[i].pressed), ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    const dir = (n, on) => { if (!on) { held[n] = 0; return false } if (!held[n]) { held[n] = now + 420; return true } if (now > held[n]) { held[n] = now + 130; return true } return false };
    const u = dir('u', down(12) || ay < -.6), d = dir('d', down(13) || ay > .6), l = dir('l', down(14) || ax < -.6), r = dir('r', down(15) || ax > .6);
    let cur = document.activeElement; if (!list.includes(cur)) cur = null;
    // Square jumps to the satchel's action buttons (eat, plant, keep, move)
    if (root.id === 'bag' && press(2)) { const act = root.querySelector('#iinfo button'); if (act) { byMouse = false; focus(act, true); return } }
    if (u || d || l || r) {
      byMouse = false;
      if (cur && cur.type === 'range' && (l || r)) { r ? cur.stepUp() : cur.stepDown(); cur.dispatchEvent(new Event('input', { bubbles: true })); return }
      const canScroll = d ? sc.scrollTop + sc.clientHeight < sc.scrollHeight - 4 : u ? sc.scrollTop > 4 : false;
      // the journal is for reading: up and down scroll it
      if (root.id === 'journal' && (u || d)) { sc.scrollTop += (d ? 1 : -1) * 110; focus(cur || list[0]); return }
      if (!cur) { focus(list[0], true); return }
      let next = toward(list, cur, r ? 1 : l ? -1 : 0, d ? 1 : u ? -1 : 0);
      if (!next && canScroll) { sc.scrollTop += (d ? 1 : -1) * 110; return }
      if (!next) next = list[(list.indexOf(cur) + (d || r ? 1 : -1) + list.length) % list.length];
      focus(next, true);
    } else if (press(0)) {
      byMouse = false;
      if (!cur) focus(list[0], true); else cur.click();
    }
  };
  // Circle first backs out of a key binding, then closes
  { const _ub = uiBack; uiBack = () => { if (S.dlg === 'settings' && capt) { capt = null; renderSettings(); return true } return _ub() } }
  { const _cd = closeDlg; closeDlg = function () { if (S.dlg === 'settings') capt = null; return _cd() } }

  // ---- comfort settings ----
  const read = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : +v } catch (e) { return d } };
  const write = (k, v) => { try { localStorage.setItem(k, v) } catch (e) { } };
  let uiz = [1, 1.25, 1.5].includes(read('dem_uiz', 1.25)) ? read('dem_uiz', 1.25) : 1.25;
  CFG.shake = read('dem_shake', 1) !== 0;
  const applyZoom = () => document.documentElement.style.setProperty('--uiz', uiz);
  applyZoom();
  const occultOn = () => !!(window.__occulttut && __occulttut.state().on);
  const _rs = renderSettings;
  renderSettings = function () {
    _rs();
    let box = $('comfort');
    if (!box) { box = document.createElement('div'); box.id = 'comfort'; $('setTop').parentNode.insertBefore(box, $('setTop')) }
    box.innerHTML = '<h3>Comfort</h3><div class="krow"><span>Text size</span><div class="seg">' +
      [1, 1.25, 1.5].map(z => `<button data-uiz="${z}" class="${z === uiz ? 'on' : ''}" aria-pressed="${z === uiz}">${z * 100}%</button>`).join('') +
      `</div></div><div class="krow"><span>Camera shake</span><button data-shake="1" aria-pressed="${CFG.shake}">${CFG.shake ? 'On' : 'Off'}</button></div>` +
      (PAD.con ? '<p class="knote">Controller: Cross use, Square gift or Second Sight, L3 grimoire, L1 and R1 tools, L2 bag, R3 eat, Triangle journal. Right stick scrolls menus.</p>' : '');
    const t = $('tutSkip2');
    t.style.display = TUT.on || occultOn() ? 'block' : 'none';
    t.textContent = occultOn() && !TUT.on ? 'Skip Gran’s craft lessons' : 'Skip the tutorial';
  };
  $('settings').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.uiz) { uiz = +b.dataset.uiz; write('dem_uiz', uiz); applyZoom(); renderSettings() }
    else if (b.dataset.shake) { CFG.shake = !CFG.shake; write('dem_shake', CFG.shake ? 1 : 0); renderSettings() }
  });
  // runs before the button's own handler, which closes the menu
  $('tutSkip2').addEventListener('click', () => {
    if (occultOn()) __occulttut.end(true);
    if (S.day0 && window.__day0) __day0.unlockAll();
  }, true);

  // ---- prompts that depend on the controller ----
  setInterval(() => {
    const b = document.body;
    b.classList.toggle('padon', !!PAD.con);
    b.classList.toggle('hasbook', !!(S.occ && S.occ.pages));
    $('tkGift').dataset.k = PAD.con ? 'Square' : 'G';
    const sk = $('tutSkip'); sk.dataset.k = !PAD.con ? '' : sk.textContent === 'Got it' ? ' (Circle)' : ' (in Options)';
  }, 250);

  // ---- layout ----
  const css = document.createElement('style');
  css.textContent = `
body.padon .kb{display:none}
body.padon .dlg button:focus,body.padon .dlg input:focus,body.padon .isl:focus,body.padon #board button:focus,body.padon #winter button:focus,.isl:focus-visible,#board button:focus-visible,#winter button:focus-visible{outline:3px solid #FFE07A!important;outline-offset:2px}
#tkGift:not(:disabled)::after{content:' (' attr(data-k) ')';opacity:.75;font-size:.85em}
#tutSkip::after{content:attr(data-k)}
body:not(.hasbook) .kgrim,body:not(.hasbook) #moonHud{display:none!important}
/* one heading face and one button face everywhere */
.dlg h2,.dlg h3,#board h2,#winter h2{font-family:Georgia,serif!important;letter-spacing:.03em;color:#F3B85A}
.dlg button,#board button,#winter button{font-family:'Fredoka',system-ui,sans-serif!important}
.seg{display:flex;gap:4px}#settings .seg button,#settings #comfort .krow>button{padding:5px 10px;min-width:58px;background:rgba(255,214,150,.2);color:var(--cream)}
#settings .seg button.on{background:var(--amber);color:#3A261C}
/* dialogs stay inside the window */
.ord>div{flex:1}
#board{width:min(460px,calc(94vw / var(--uiz,1)));max-height:calc((100vh - 32px) / var(--uiz,1));overflow:auto}
#winter .card{max-height:calc((100vh - 32px) / var(--uiz,1));overflow:auto}
.dlg{width:min(460px,calc(92vw / var(--uiz,1)));max-height:calc(86vh / var(--uiz,1))}
#bag.dlg{width:min(780px,calc(96vw / var(--uiz,1)))}#chest.dlg{width:min(520px,calc(94vw / var(--uiz,1)))}#map.dlg{width:min(800px,calc(96vw / var(--uiz,1)))}
#talk{width:min(620px,calc(94vw / var(--uiz,1)))}#settings{width:min(380px,calc(92vw / var(--uiz,1)));max-height:calc(90vh / var(--uiz,1))}
#grim{max-height:calc(84vh / var(--uiz,1))!important}
#map.dlg{max-height:calc(96vh / var(--uiz,1))}#mapCv{max-height:calc((100vh - 32px) / var(--uiz,1) - 160px)}
@media (max-height:760px){#board{padding:10px 14px}#board .ord{padding:5px 9px;margin-bottom:5px}#board .ord small{display:inline}}
.dlg,#board,#winter .card,#top,#side,#prompt,#toast,#tut,#banner,#keyhints,#cap{zoom:var(--uiz,1)}
#cap{max-width:calc(96vw / var(--uiz,1))}
#top{max-width:calc(98vw / var(--uiz,1));flex-wrap:wrap;justify-content:center}
#side #goalPill{pointer-events:auto}
@media (max-width:900px),(max-height:560px){#keyhints{display:none!important}}
/* nothing live behind the title card */
body:has(#start:not([style*="none"])) :is(#top,#side,#hot,#prompt,#keyhints,#moonHud,#tut,#use,.vbub){visibility:hidden!important}`;
  document.head.appendChild(css);
  window.__padui = { items, openRoot };
});
