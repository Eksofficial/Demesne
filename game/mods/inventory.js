// mod: inventory. The bag becomes a satchel with slots: drag things to arrange them, move stacks to the chest, and reorder the hotbar.
// The counts in S stay the source of truth (so every old system keeps working); S.inv only remembers where each stack sits.
DEMESNE_MODS.push(function inventoryMod() {
  const NB = 36, NC = 36;
  S.inv = S.inv || { bag: [], chest: [], hot: [0, 1, 2, 3, 4, 5, 6] };
  const I = () => { const v = S.inv = S.inv || {}; v.bag = v.bag || []; v.chest = v.chest || []; if (!v.hot || v.hot.length !== 7) v.hot = [0, 1, 2, 3, 4, 5, 6]; return v };
  const st = document.createElement('style');
  st.textContent = `#bag.dlg{width:min(780px,96vw)}#bgBody{display:grid;grid-template-columns:124px 1fr;gap:14px;align-items:start}
  @media(max-width:700px){#bgBody{grid-template-columns:1fr}.igrid{grid-template-columns:repeat(6,52px)}}
  .ipane h4{margin:0 0 6px;font-size:13px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);font-weight:600}
  .igrid{display:grid;grid-template-columns:repeat(9,52px);gap:5px}.itools{display:grid;grid-template-columns:repeat(2,52px);gap:5px}
  .isl{position:relative;width:52px;height:52px;border-radius:9px;background:rgba(255,230,190,.07);border:1.5px solid rgba(255,214,150,.18);display:flex;align-items:center;justify-content:center;user-select:none;touch-action:none}
  .isl.has{background:rgba(255,230,190,.14);cursor:grab}.isl.sel{border-color:#F3B85A;box-shadow:0 0 0 1px #F3B85A inset}.isl.over{border-color:#8FD18A;background:rgba(143,209,138,.2)}
  .isl.kept::after{content:'';position:absolute;top:3px;right:3px;width:7px;height:7px;border-radius:50%;background:#8FD18A}
  .isl b{position:absolute;right:4px;bottom:2px;font-size:12px;text-shadow:0 1px 2px #000}.isl small{position:absolute;left:4px;top:2px;font-size:10px;opacity:.8}
  .isl.lock{opacity:.35}.isl.on{border-color:#F3B85A}.isl img{pointer-events:none}
  #igh{position:fixed;z-index:80;pointer-events:none;opacity:.92;width:52px;height:52px;display:none;align-items:center;justify-content:center;border-radius:9px;background:rgba(40,26,18,.9);border:1.5px solid #F3B85A}
  #iinfo{grid-column:1/-1;min-height:42px;font-size:13px;color:var(--cream);display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:2px}
  #iinfo button{font-size:12px;padding:4px 10px}.isort{margin-top:8px;font-size:12px;padding:4px 10px}`;
  document.head.appendChild(st);
  const gh = document.createElement('div'); gh.id = 'igh'; document.body.appendChild(gh);

  // ---- what the bag holds, as stack ids ----
  const FK = () => Object.keys(S.finds || {}).filter(k => S.finds[k] > 0);
  const have = {};
  function counts() {
    for (const k in have) delete have[k];
    for (const k in ITEMS) if (S[k] > 0) have[k] = S[k];
    for (const k in CROPS) if ((S.seeds[k] || 0) > 0) have['seed:' + k] = S.seeds[k];
    for (const k of FK()) have['find:' + k] = S.finds[k];
  }
  const nameOf = id => id.startsWith('seed:') ? CROPS[id.slice(5)].name + ' seeds' : id.startsWith('find:') ? FINDS[id.slice(5)].n : ITEMS[id].n[have[id] > 1 ? 1 : 0];
  const priceOf = id => id.startsWith('seed:') ? 0 : id.startsWith('find:') ? FINDS[id.slice(5)].p : PRICE(id);
  const iconOf = (id, sz) => id.startsWith('seed:') ? icon(CROPS[id.slice(5)].item, sz) : id.startsWith('find:') ? icon(id.slice(5), sz) : icon(id, sz);
  function reconcile() {
    counts(); const v = I();
    v.bag.length = NB; for (let i = 0; i < NB; i++) if (v.bag[i] === undefined) v.bag[i] = null;
    for (let i = 0; i < NB; i++) if (v.bag[i] && !have[v.bag[i]]) v.bag[i] = null;
    const seen = new Set(v.bag.filter(Boolean));
    for (const id in have) if (!seen.has(id)) { const j = v.bag.indexOf(null); if (j >= 0) v.bag[j] = id; }
    const sk = Object.keys(S.store || {}).filter(k => ITEMS[k] && S.store[k] > 0);
    v.chest.length = NC; for (let i = 0; i < NC; i++) if (v.chest[i] === undefined) v.chest[i] = null;
    for (let i = 0; i < NC; i++) if (v.chest[i] && !(S.store[v.chest[i]] > 0)) v.chest[i] = null;
    const cs = new Set(v.chest.filter(Boolean));
    for (const k of sk) if (!cs.has(k)) { const j = v.chest.indexOf(null); if (j >= 0) v.chest[j] = k; }
  }
  const nearChest = () => { try { return (player.position.x - CHESTP.x) ** 2 + (player.position.z - CHESTP.z) ** 2 < 5 * 5 } catch (e) { return false } };
  let sel = null;   // {pane, i}
  let carry = false; // pad / keyboard: the selected stack or tool is being moved

  function slotHtml(pane, i, id, n) {
    const kept = pane === 'bag' && id && !id.startsWith('seed:') && !id.startsWith('find:') && S.keep[id] && !ITEMS[id].keep;
    const cls = 'isl' + (id ? ' has' : '') + (kept ? ' kept' : '') + (sel && sel.pane === pane && sel.i === i ? ' sel' : '');
    return `<div class="${cls}" tabindex="0" role="button" aria-label="${id ? nameOf(id).replace(/"/g, '') + ' ' + n : 'empty slot'}" data-pane="${pane}" data-i="${i}" title="${id ? nameOf(id).replace(/"/g, '') : ''}">${id ? iconOf(id, 30) + (n > 1 ? `<b>${n}</b>` : '') + (id.startsWith('seed:') ? '<small>seeds</small>' : '') : ''}</div>`;
  }
  function toolSlot(slot) {
    const v = I(), ti = v.hot[slot], locked = ti === 6 && !S.sword;
    return `<div class="isl has${locked ? ' lock' : ''}${S.tool === ti ? ' on' : ''}${carry && sel && sel.pane === 'tool' && sel.i === slot ? ' sel' : ''}" tabindex="0" role="button" aria-label="${TOOLS[ti].name}" data-pane="tool" data-i="${slot}" title="${TOOLS[ti].name}">${toolIcon(TOOLS[ti].id)}<small>${slot + 1}</small></div>`;
  }
  const info = () => {
    if (!sel) return PAD.con ? '<span>Cross picks up a stack or equips a tool. Press Cross on another slot to move it there.</span>' : '<span>Drag stacks to arrange them. Click a stack for details, a tool to equip it.</span>';
    const v = I(), id = sel.pane === 'bag' ? v.bag[sel.i] : sel.pane === 'chest' ? v.chest[sel.i] : null;
    if (sel.pane === 'tool') return `<span><b>${TOOLS[v.hot[sel.i]].name}</b>${PAD.con ? '' : ' · key ' + (sel.i + 1)}. ${carry ? 'Choose another tool slot to swap places. Circle cancels.' : PAD.con ? '' : 'Drag onto another tool slot to swap places.'}</span><button data-a="move">Move this tool</button>`;
    if (!id) return '<span>Empty slot.</span>';
    const n = sel.pane === 'chest' ? S.store[id] : have[id], pr = sel.pane === 'chest' ? PRICE(id) : priceOf(id);
    let h = `<span><b>${nameOf(id)}</b> × ${n}${pr ? ` · ${pr} pennies each` : ''}</span>`;
    if (sel.pane === 'bag') {
      if (DISHK.includes(id) || RAW[id]) h += `<button data-a="eat">Eat it</button>`;
      else if (id.startsWith('seed:')) h += `<button data-a="seed">Plant these</button>`;
      if (!DISHK.includes(id) && !id.startsWith('seed:') && !id.startsWith('find:')) h += `<button data-a="keep">${S.keep[id] ? 'Allow selling' : 'Keep from the crate'}</button>`;
    }
    if (carry) h += `<span>${PAD.con ? 'Cross' : 'Enter'} on another slot moves it${h.includes('data-a="eat"') ? ', on this one again eats it' : h.includes('data-a="seed"') ? ', on this one again readies the seeds' : ''}. ${PAD.con ? 'Square reaches the buttons, Circle cancels' : 'Escape cancels'}.</span>`;
    return h;
  };
  // Cross or Enter on a slot: first press picks up, second press moves (another slot) or uses (same slot)
  function activate(pane, i) {
    const v = I(), id = pane === 'bag' ? v.bag[i] : pane === 'chest' ? v.chest[i] : 1;
    const same = sel && sel.pane === pane && sel.i === i;
    if (carry && sel && !same) { if ((sel.pane === 'tool') !== (pane === 'tool')) { toast('Tools only swap with tools'); return } move(sel, { pane, i }); carry = false; sel = { pane, i } }
    else if (carry && same) {
      carry = false;
      const sid = pane === 'bag' ? id : null;
      if (sid && DISHK.includes(sid)) eatIt(sid); else if (sid && sid.startsWith('seed:')) { setSeed(sid.slice(5)); setTool(2); toast('Seeds ready: ' + nameOf(sid)) }
    } else {
      sel = { pane, i };
      if (pane === 'tool') { const ti = v.hot[i]; if (!(ti === 6 && !S.sword)) { if (ti === 2 && S.tool === 2) cycleSeed(); else setTool(ti) } }
      else carry = !!id;
    }
    renderBag();
  }
  $('bgBody').addEventListener('click', e => { const s = e.target.closest('.isl'); if (s && e.detail === 0) activate(s.dataset.pane, +s.dataset.i) });
  { const _ub = uiBack; uiBack = () => { if (S.dlg === 'bag' && carry) { carry = false; sel = null; renderBag(); return true } return _ub() } }
  { const _cd = closeDlg; closeDlg = function () { if (S.dlg === 'bag') { sel = null; carry = false } return _cd() } }
  renderBag = function () {
    reconcile(); const v = I(), el = $('bgBody'); if (!el) return;
    $('bag').querySelector('h2').textContent = 'Satchel';
    const bagH = v.bag.map((id, i) => slotHtml('bag', i, id, id ? have[id] : 0)).join('');
    let right = `<div class="ipane"><h4>Satchel</h4><div class="igrid">${bagH}</div><button class="isort" data-a="sort">Sort by type</button></div>`;
    if (nearChest()) right += `<div class="ipane" style="margin-top:10px;grid-column:2"><h4>Storage chest</h4><div class="igrid">${v.chest.map((id, i) => slotHtml('chest', i, id, id ? S.store[id] : 0)).join('')}</div></div>`;
    const tools = [0, 1, 2, 3, 4, 5, 6].map(toolSlot).join('');
    el.innerHTML = `<div class="ipane"><h4>Hotbar</h4><div class="itools">${tools}</div></div><div>${right}</div><div id="iinfo">${info()}</div>`;
    if (!nearChest()) { }
  };

  // ---- dragging with pointer events, so it works on touch too ----
  let drag = null;
  document.addEventListener('pointerdown', e => {
    const s = e.target.closest && e.target.closest('#bgBody .isl'); if (!s || S.dlg !== 'bag') return;
    drag = { pane: s.dataset.pane, i: +s.dataset.i, x: e.clientX, y: e.clientY, on: false, html: s.innerHTML };
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) {
      const v = I(), id = drag.pane === 'bag' ? v.bag[drag.i] : drag.pane === 'chest' ? v.chest[drag.i] : 1;
      if (!id) { drag = null; return } drag.on = true; gh.innerHTML = drag.html; gh.style.display = 'flex';
    }
    if (drag.on) { gh.style.left = e.clientX - 26 + 'px'; gh.style.top = e.clientY - 26 + 'px'; document.querySelectorAll('#bgBody .isl.over').forEach(n => n.classList.remove('over')); const t = document.elementFromPoint(e.clientX, e.clientY), s = t && t.closest && t.closest('#bgBody .isl'); if (s) s.classList.add('over') }
  });
  function move(from, to) {
    const v = I();
    if (from.pane === 'tool') { if (to.pane !== 'tool') return; const a = v.hot[from.i], b = v.hot[to.i]; if ((a === 6 || b === 6) && !S.sword) { toast('You have not found the sword yet'); return } v.hot[from.i] = b; v.hot[to.i] = a; applyHot(); SND('pop'); return }
    if (to.pane === 'tool') return;
    const arr = p => p === 'bag' ? v.bag : v.chest;
    const id = arr(from.pane)[from.i]; if (!id) return;
    if (from.pane === to.pane) { const o = arr(to.pane)[to.i]; arr(to.pane)[to.i] = id; arr(from.pane)[from.i] = o; SND('pop'); return }
    if (!nearChest()) { toast('The storage chest is by the cottage door'); return }
    if (id.startsWith('seed:') || id.startsWith('find:')) { toast('Only goods can go in the chest'); SND('deny'); return }
    if (from.pane === 'bag') { S.store[id] = (S.store[id] || 0) + S[id]; S[id] = 0; v.bag[from.i] = null; const cur = v.chest[to.i]; if (cur && cur !== id) { const j = v.chest.indexOf(null); if (j >= 0) v.chest[j] = cur } v.chest[to.i] = id; }
    else { S[id] = (S[id] || 0) + S.store[id]; S.store[id] = 0; v.chest[from.i] = null; const cur = v.bag[to.i]; if (cur && cur !== id) { const j = v.bag.indexOf(null); if (j >= 0) v.bag[j] = cur } v.bag[to.i] = id; }
    SND('pop'); hud();
  }
  document.addEventListener('pointerup', e => {
    if (!drag) return; const d = drag; drag = null; gh.style.display = 'none';
    const t = document.elementFromPoint(e.clientX, e.clientY), s = t && t.closest && t.closest('#bgBody .isl');
    if (d.on) { if (s) move({ pane: d.pane, i: d.i }, { pane: s.dataset.pane, i: +s.dataset.i }); sel = null; carry = false; }
    else if (s) {   // a click
      sel = { pane: d.pane, i: d.i }; carry = false;
      if (d.pane === 'tool') { const ti = I().hot[d.i]; if (!(ti === 6 && !S.sword)) { if (ti === 2 && S.tool === 2) cycleSeed(); else setTool(ti); } }
    }
    renderBag();
  });
  $('bgBody').addEventListener('click', e => {
    const b = e.target.closest('button[data-a]'); if (!b || (!sel && b.dataset.a !== 'sort')) return; e.stopPropagation();
    const v = I(), id = sel && v.bag[sel.i], a = b.dataset.a;
    if (a === 'move') { carry = true; renderBag(); return }
    carry = false;
    if (a === 'sort') { const order = ['Crops', 'Forage', 'Fish', 'Minerals and wood', 'Animals', 'Meals']; const key = id => { if (id.startsWith('seed:')) return 0; if (id.startsWith('find:')) return 99; const c = BAGCAT.findIndex(([, ks]) => ks.includes(id)); return c < 0 ? 98 : c + 1 }; counts(); const ids = Object.keys(have).sort((x, y) => key(x) - key(y) || x.localeCompare(y)); v.bag = ids.concat(Array(NB).fill(null)).slice(0, NB); sel = null; SND('pop') }
    else if (a === 'eat' && id) { eatIt(id) }
    else if (a === 'seed' && id) { setSeed(id.slice(5)); setTool(2); toast('Seeds ready: ' + nameOf(id)) }
    else if (a === 'keep' && id) { S.keep[id] = !S.keep[id]; SND('pop') }
    renderBag();
  }, true);
  // the old handler on #bgBody toggles "keep" on button[data-k]; our cells are divs with data-pane, so nothing clashes

  // ---- hotbar order ----
  function applyHot() {
    const v = I(); [...hot.children].forEach(b => { const ti = +b.dataset.i, slot = v.hot.indexOf(ti); b.style.order = slot; const sm = b.querySelector('small'); if (sm) sm.textContent = slot + 1 });
  }
  const _rh = renderHot; renderHot = function () { const r = _rh(); applyHot(); return r };
  applyHot();
  addEventListener('keydown', e => {
    if (!running || S.dlg || S.boardOpen || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key; if (k < '1' || k > '7') return;
    const ti = I().hot[+k - 1]; e.preventDefault(); e.stopImmediatePropagation();
    if (ti === 6 && !S.sword) return;
    if (ti === 2 && S.tool === 2) cycleSeed(); else setTool(ti);
  }, true);
  window.__inventory = { reconcile, I };
});
