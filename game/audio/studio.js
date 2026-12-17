/* Demesne Audio Studio: the authoring tool for DAU. Plain JS, no libraries. See README.md. */
(function () {
'use strict';
const D = window.DAU;
const $ = (s, r) => (r || document).querySelector(s);
function h(tag, a, ...ch) {
  const e = document.createElement(tag);
  if (a) for (const k in a) { const v = a[k]; if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); }
  for (const c of ch.flat(3)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const fmt = (x, n = 2) => (Math.round(x * Math.pow(10, n)) / Math.pow(10, n));
const keys = o => Object.keys(o || {});
const uniq = (map, base) => { let n = base, i = 2; while (map[n]) n = base + '_' + i++; return n; };

/* ---------------------------------------------------------------- state */
let P = null;                       // the project (same object the runtime plays)
let sel = { kind: 'settings', name: '' };
let dirtyT = null, pushT = null, audioOn = false, scene = false;
const gameTel = { t: -99, data: null };
const logLines = [];
const auditions = {};               // name -> handle
const LS = 'dau.studio.project';
function log(msg, cls) { logLines.push({ t: new Date().toLocaleTimeString(), msg, cls }); if (logLines.length > 300) logLines.shift(); if (curBottom === 'log') renderLog(); }
window.addEventListener('error', e => log('ERROR ' + e.message, 'e'));

function setProject(p, silent) {
  P = D.loadProject(p);
  if (!P.studio) P.studio = { walls: [], listener: { x: 0, z: 0, yaw: 0 } };
  if (!P.studio.walls) P.studio.walls = []; if (!P.studio.listener) P.studio.listener = { x: 0, z: 0, yaw: 0 };
  sel = { kind: 'settings', name: '' };
  renderTree(); renderEditor(); renderMixer(); renderTransport(); fitSpace(); if (!silent) changed(true);
  applyOcc();
}
function applyOcc() { D.useStudioWalls(); const o = P.settings.occ; if (o) Object.assign(D.settings.occ, o); }
function changed(structural) {
  D.touch(); $('#status').textContent = 'modified';
  clearTimeout(dirtyT); dirtyT = setTimeout(() => { try { localStorage.setItem(LS, JSON.stringify(P)); $('#status').textContent = 'autosaved ' + new Date().toLocaleTimeString(); } catch (e) { $('#status').textContent = 'autosave failed'; } }, 600);
  clearTimeout(pushT); pushT = setTimeout(pushToGame, 350);
  if (structural) { renderTree(); }
}
function pushToGame() { if (gameLinked()) D.link.send({ t: 'project', project: P, from: 'studio' }); }
function gameLinked() { return D.link.ch && (performance.now() - gameTel.t < 4000 || gameTel.hello); }

/* ---------------------------------------------------------------- tree */
const CATS = [['events', 'Events'], ['sounds', 'Sounds'], ['containers', 'Containers'], ['buses', 'Buses'], ['rtpcs', 'RTPCs'], ['states', 'States'], ['switches', 'Switches'], ['zones', 'Reverb Zones'], ['emitters', 'Emitters'], ['walls', 'Walls (studio)'], ['tunes', 'Tunes'], ['assets', 'Assets'], ['snapshots', 'Snapshots']];
const collapsed = { events: true, sounds: true, assets: true };
function catItems(k) { if (k === 'walls') return P.studio.walls.map((w, i) => String(i)); return keys(P[k]); }
function renderTree() {
  const body = $('#treeBody'); body.textContent = ''; const q = $('#tq').value.toLowerCase();
  body.append(h('div', { class: 'titem' + (sel.kind === 'settings' ? ' sel' : ''), tabindex: 0, style: 'padding-left:8px', onclick: () => select('settings', ''), onkeydown: kbItem }, 'Project settings'));
  for (const [k, label] of CATS) {
    const items = catItems(k).filter(n => !q || n.toLowerCase().includes(q));
    const cat = h('div', { class: 'tcat', onclick: () => { collapsed[k] = !collapsed[k]; renderTree(); } }, (collapsed[k] ? '\u25b8 ' : '\u25be ') + label, h('span', { class: 'n' }, '(' + items.length + ')'), h('button', { class: 'sm add', title: 'Add', onclick: e => { e.stopPropagation(); addItem(k, e); } }, '+'));
    body.append(cat);
    if (!collapsed[k] || q) for (const n of items) {
      const nm = k === 'walls' ? 'wall ' + (+n + 1) + (P.studio.walls[+n].label ? ' ' + P.studio.walls[+n].label : '') : n;
      let tag = '', cls = 'titem' + (sel.kind === k && sel.name === n ? ' sel' : '');
      if (k === 'containers') tag = P.containers[n].kind; else if (k === 'sounds') { const s = P.sounds[n].source || {}; tag = s.type === 'file' ? 'sample' : s.type === 'tune' ? 'tune' : 'synth'; if (s.type === 'file' && D.assetStatus(s.asset) === 'missing') cls += ' miss'; }
      else if (k === 'buses') tag = P.buses[n].type === 'reverb' ? 'reverb' : ''; else if (k === 'assets') { const st = D.assetStatus(n); tag = st; if (st === 'missing') cls += ' miss'; }
      body.append(h('div', { class: cls, tabindex: 0, 'data-k': k, 'data-n': n, onclick: () => select(k, n), onkeydown: kbItem }, nm, tag ? h('span', { class: 'tag' }, tag) : null));
    }
  }
}
function kbItem(e) {
  const it = e.currentTarget;
  if (e.key === 'Enter') it.click();
  else if (e.key === 'ArrowDown') { const n = it.nextElementSibling; if (n && n.classList.contains('titem')) n.focus(); else if (n && n.nextElementSibling) n.nextElementSibling.focus(); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { const n = it.previousElementSibling; if (n && n.classList.contains('titem')) n.focus(); e.preventDefault(); }
}
function select(kind, name) { sel = { kind, name }; renderTree(); renderEditor(); setCenter('editor'); }
function menu(items, ev) {
  const m = $('#menu'); m.textContent = ''; m.hidden = false;
  for (const [label, fn] of items) m.append(h('div', { onclick: () => { m.hidden = true; fn(); } }, label));
  m.style.left = Math.min(ev.clientX, innerWidth - 150) + 'px'; m.style.top = Math.min(ev.clientY, innerHeight - 30 - 22 * items.length) + 'px';
  setTimeout(() => document.addEventListener('pointerdown', () => { m.hidden = true; }, { once: true }), 0);
}
function addItem(k, ev) {
  const mk = (map, base, obj) => { const n = uniq(map, base); map[n] = obj; changed(true); select(k, n); };
  switch (k) {
    case 'events': mk(P.events, 'new_event', { actions: [] }); break;
    case 'sounds': mk(P.sounds, 'new_sound', D.newSound()); break;
    case 'containers': menu(D.nodeKinds.map(kd => [kd + ' container', () => mk(P.containers, 'new_' + kd, D.newContainer(kd))]), ev); break;
    case 'buses': menu([['Bus', () => mk(P.buses, 'new_bus', { type: 'bus', volume: 0, parent: 'master' })], ['Reverb bus', () => mk(P.buses, 'new_reverb', { type: 'reverb', preset: 'room', volume: 0, parent: 'master', predelay: .01, decay: 1, damping: .5, wet: 1 })]], ev); break;
    case 'rtpcs': mk(P.rtpcs, 'new_rtpc', { min: 0, max: 1, default: 0 }); break;
    case 'states': mk(P.states, 'NewState', { values: { A: {}, B: {} }, default: 'A', transition: 1 }); break;
    case 'switches': mk(P.switches, 'NewSwitch', { values: ['a', 'b'], default: 'a' }); break;
    case 'zones': menu([['Box zone', () => mk(P.zones, 'zone', { shape: 'box', x: P.studio.listener.x, y: 0, z: P.studio.listener.z, w: 6, d: 6, reverb: firstReverb(), send: .8, priority: 10, fade: 2 })], ['Sphere zone', () => mk(P.zones, 'zone', { shape: 'sphere', x: P.studio.listener.x, y: 0, z: P.studio.listener.z, r: 6, reverb: firstReverb(), send: .8, priority: 10, fade: 2 })]], ev); break;
    case 'emitters': mk(P.emitters, 'emitter', { x: P.studio.listener.x + 5, y: 1, z: P.studio.listener.z - 5, play: [] }); break;
    case 'walls': P.studio.walls.push({ x1: P.studio.listener.x + 3, z1: P.studio.listener.z - 8, x2: P.studio.listener.x + 5, z2: P.studio.listener.z - 2, occlusion: .8, obstruction: 0 }); changed(true); select('walls', String(P.studio.walls.length - 1)); break;
    case 'tunes': mk(P.tunes, 'tune', { bpm: 90, tracks: [{ name: 'melody', lead: true, notes: [[60, 1], [62, 1], [64, 1], [65, 1]], pattern: [{ at: 0, inst: 'lute', dur: 'note', vel: [.8, 1], pan: 0 }] }] }); break;
    case 'assets': $('#fileAudio').click(); break;
    case 'snapshots': mk(P.snapshots, 'snapshot', { time: .5, buses: { music: { vol: -6 } } }); break;
  }
}
function firstReverb() { return keys(P.buses).find(b => P.buses[b].type === 'reverb') || ''; }
$('#tq').addEventListener('input', renderTree);

/* ---------------------------------------------------------------- generic form widgets */
const row = (label, ...c) => h('div', { class: 'row' }, h('label', { title: label }, label), ...c);
function numF(obj, key, o) {
  o = o || {}; const v = obj[key] != null ? obj[key] : (o.def != null ? o.def : 0), step = o.step || 'any';
  const n = h('input', { type: 'number', class: 'num', step, value: fmt(v, 4), min: o.min, max: o.max }), r = o.slider === false ? null : h('input', { type: 'range', min: o.min != null ? o.min : 0, max: o.max != null ? o.max : 1, step, value: v });
  const set = (x, from) => { x = parseFloat(x); if (isNaN(x)) return; obj[key] = x; if (from !== 'n') n.value = fmt(x, 4); if (r && from !== 'r') r.value = x; if (o.onset) o.onset(x); changed(); };
  n.addEventListener('input', () => set(n.value, 'n')); if (r) r.addEventListener('input', () => set(r.value, 'r'));
  return row(o.label || key, r, n, o.unit ? h('span', { class: 'unit' }, o.unit) : null);
}
function selF(obj, key, opts, o) {
  o = o || {}; const s = h('select', { onchange: () => { const v = s.value === '__none' ? undefined : s.value; if (v === undefined) delete obj[key]; else obj[key] = v; if (o.after) o.after(v); changed(o.structural); } });
  if (o.none) s.append(h('option', { value: '__none' }, o.none));
  for (const op of opts) { const val = Array.isArray(op) ? op[0] : op, lab = Array.isArray(op) ? op[1] : op; s.append(h('option', { value: val, selected: obj[key] === val }, lab)); }
  return row(o.label || key, s);
}
function chkF(obj, key, o) { o = o || {}; const c = h('input', { type: 'checkbox', checked: !!obj[key], onchange: () => { obj[key] = c.checked; if (o.after) o.after(); changed(); } }); return row(o.label || key, c, o.note ? h('span', { class: 'unit' }, o.note) : null); }
function txtF(obj, key, o) { o = o || {}; const t = h('input', { class: 'wide', value: obj[key] != null ? obj[key] : '', oninput: () => { obj[key] = t.value; changed(); } }); return row(o.label || key, t); }
// optional [lo,hi] range (randomisation)
function rangeF(obj, key, label, lim, unit) {
  const on = Array.isArray(obj[key]); const cur = on ? obj[key] : [0, 0];
  const c = h('input', { type: 'checkbox', checked: on, title: 'enable' }), a = h('input', { type: 'number', class: 'num', step: 'any', value: cur[0], disabled: !on }), b = h('input', { type: 'number', class: 'num', step: 'any', value: cur[1], disabled: !on });
  const ra = h('input', { type: 'range', min: lim[0], max: lim[1], step: 'any', value: cur[0], disabled: !on }), rb = h('input', { type: 'range', min: lim[0], max: lim[1], step: 'any', value: cur[1], disabled: !on });
  const apply = () => { if (!c.checked) { delete obj[key]; } else { let x = parseFloat(a.value), y = parseFloat(b.value); if (isNaN(x)) x = 0; if (isNaN(y)) y = 0; obj[key] = [Math.min(x, y), Math.max(x, y)]; } changed(); };
  c.onchange = () => { [a, b, ra, rb].forEach(e => e.disabled = !c.checked); if (c.checked && !Array.isArray(obj[key])) { a.value = ra.value = lim[2] != null ? lim[2][0] : lim[0] * .1; b.value = rb.value = lim[2] != null ? lim[2][1] : lim[1] * .1; } apply(); };
  a.oninput = () => { ra.value = a.value; apply(); }; b.oninput = () => { rb.value = b.value; apply(); }; ra.oninput = () => { a.value = fmt(+ra.value, 3); apply(); }; rb.oninput = () => { b.value = fmt(+rb.value, 3); apply(); };
  return h('div', { class: 'row' }, h('label', null, c, ' ', label), ra, a, rb, b, h('span', { class: 'unit' }, unit || ''));
}
function nodeNames() { return [...keys(P.containers), ...keys(P.sounds)]; }
const busNames = (rev) => keys(P.buses).filter(b => rev == null ? true : (P.buses[b].type === 'reverb') === rev);

/* ---------------------------------------------------------------- curve editor */
function curveEd(pts, o) {
  const W = o.w || 360, Hh = o.h || 140, cv = h('canvas', { class: 'curve', width: W, height: Hh }), g = cv.getContext('2d'), L = 34, B = 16, T = 6, Rr = 8;
  const X = x => L + (x - o.x[0]) / (o.x[1] - o.x[0]) * (W - L - Rr), Y = y => Hh - B - (y - o.y[0]) / (o.y[1] - o.y[0]) * (Hh - B - T);
  const ix = px => o.x[0] + (px - L) / (W - L - Rr) * (o.x[1] - o.x[0]), iy = py => o.y[0] + (Hh - B - py) / (Hh - B - T) * (o.y[1] - o.y[0]);
  let drag = -1;
  function draw() {
    g.clearRect(0, 0, W, Hh); g.strokeStyle = '#262b33'; g.fillStyle = '#7a8394'; g.font = '10px system-ui'; g.lineWidth = 1;
    for (let i = 0; i <= 4; i++) { const x = L + (W - L - Rr) * i / 4, y = T + (Hh - B - T) * i / 4; g.beginPath(); g.moveTo(x, T); g.lineTo(x, Hh - B); g.moveTo(L, y); g.lineTo(W - Rr, y); g.stroke(); }
    g.fillText(fmt(o.x[0], 1) + (o.xl ? ' ' + o.xl : ''), L, Hh - 3); g.textAlign = 'right'; g.fillText(fmt(o.x[1], 1), W - Rr, Hh - 3); g.fillText(fmt(o.y[1], 1), L - 3, T + 8); g.fillText(fmt(o.y[0], 1), L - 3, Hh - B); g.textAlign = 'left';
    g.strokeStyle = '#6cc3ff'; g.lineWidth = 1.6; g.beginPath();
    if (o.fn) { for (let i = 0; i <= 120; i++) { const x = o.x[0] + (o.x[1] - o.x[0]) * i / 120, y = clamp(o.fn(x), o.y[0], o.y[1]); i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); } }
    else { const p = pts; if (p.length) { g.moveTo(L, Y(clamp(p[0][1], o.y[0], o.y[1]))); p.forEach(q => g.lineTo(X(clamp(q[0], o.x[0], o.x[1])), Y(clamp(q[1], o.y[0], o.y[1])))); g.lineTo(W - Rr, Y(clamp(p[p.length - 1][1], o.y[0], o.y[1]))); } }
    g.stroke();
    if (o.marker) { const m = o.marker(); if (m != null) { g.strokeStyle = '#ffb454'; g.beginPath(); g.moveTo(X(m), T); g.lineTo(X(m), Hh - B); g.stroke(); } }
    if (!o.fn) { g.fillStyle = '#ffb454'; pts.forEach(q => { g.beginPath(); g.arc(X(q[0]), Y(q[1]), 4, 0, 7); g.fill(); }); }
  }
  function pos(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * Hh / r.height]; }
  function hit(px, py) { for (let i = 0; i < pts.length; i++) if (Math.hypot(X(pts[i][0]) - px, Y(pts[i][1]) - py) < 8) return i; return -1; }
  if (!o.fn) {
    cv.addEventListener('pointerdown', e => {
      const [px, py] = pos(e); let i = hit(px, py);
      if (e.button === 2 || e.shiftKey) { if (i >= 0 && pts.length > 2) { pts.splice(i, 1); o.onChange && o.onChange(); draw(); } e.preventDefault(); return; }
      if (i < 0) { pts.push([clamp(ix(px), o.x[0], o.x[1]), clamp(iy(py), o.y[0], o.y[1])]); pts.sort((a, b) => a[0] - b[0]); i = hit(px, py); o.onChange && o.onChange(); }
      drag = i; cv.setPointerCapture(e.pointerId); draw();
    });
    cv.addEventListener('pointermove', e => { if (drag < 0) return; const [px, py] = pos(e); const q = pts[drag]; q[0] = clamp(ix(px), o.x[0], o.x[1]); q[1] = clamp(iy(py), o.y[0], o.y[1]); if (o.xr) q[0] = Math.round(q[0] * 100) / 100; pts.sort((a, b) => a[0] - b[0]); drag = pts.indexOf(q); o.onChange && o.onChange(); draw(); });
    cv.addEventListener('pointerup', () => { drag = -1; });
    cv.addEventListener('contextmenu', e => e.preventDefault());
  }
  cv.redraw = draw; draw(); (curveEd.live = curveEd.live || new Set()).add(cv); return cv;
}

/* ---------------------------------------------------------------- audition */
async function ensureAudio() {
  if (audioOn) return true;
  await D.init(); audioOn = true; D.useStudioWalls(); $('#bAudio').textContent = 'Audio on'; $('#bAudio').classList.remove('accent'); log('audio started (' + D.ctx.sampleRate + ' Hz)', 'p'); return true;
}
function auditionEmitter() {
  const L = D.getListener(), mode = (window.__audMode || '2d');
  if (mode === '2d') return null; return { x: L.x + L.fx * 4, y: L.y, z: L.z + L.fz * 4 };
}
async function audition(name, params) {
  await ensureAudio(); const key = name;
  if (auditions[key] && auditions[key].insts.some(i => i.state !== 'done')) { auditions[key].stop(.1); delete auditions[key]; refreshAudButtons(); return; }
  const hd = D.post(name, auditionEmitter(), params || {}); if (hd) { auditions[key] = hd; log('audition ' + name, 'p'); } else log('nothing to play: ' + name, 'e'); refreshAudButtons();
}
function refreshAudButtons() { document.querySelectorAll('[data-aud]').forEach(b => { const hd = auditions[b.dataset.aud]; const on = hd && hd.insts.some(i => i.state !== 'done'); b.classList.toggle('on', !!on); b.textContent = on ? 'Stop' : 'Audition'; }); }
const audBtn = name => h('button', { class: 'accent', 'data-aud': name, onclick: () => audition(name), title: 'Audition (Space)' }, 'Audition');

/* ---------------------------------------------------------------- editors */
function renderEditor() {
  const el = $('#vEditor'); el.textContent = ''; curveEd.live = new Set();
  const k = sel.kind, n = sel.name;
  try {
    if (k === 'settings') edSettings(el);
    else if (k === 'walls') edWall(el, +n);
    else { const obj = P[k] && P[k][n]; if (!obj) { el.append(h('div', { class: 'hint' }, 'Nothing selected.')); return; } ({ events: edEvent, sounds: edSound, containers: edContainer, buses: edBus, rtpcs: edRtpc, states: edState, switches: edSwitch, zones: edZone, emitters: edEmitter, tunes: edTune, assets: edAsset, snapshots: edSnapshot })[k](el, n, obj); }
  } catch (e) { el.append(h('div', { class: 'log' }, h('div', { class: 'e' }, 'editor error: ' + e.message))); console.error(e); }
}
function header(el, kind, name, o) {
  o = o || {}; const t = h('input', { class: 'title', value: name, style: 'font-size:14px;font-weight:600;color:#ffb454;background:transparent;border:1px solid transparent;width:240px', title: 'Rename (Enter)', onchange: () => doRename(kind, name, t.value.trim()) });
  let armed = false; const del = h('button', { class: 'sm', onclick: () => { if (!armed) { armed = true; del.textContent = 'Confirm delete?'; del.classList.add('warn'); setTimeout(() => { armed = false; del.textContent = 'Delete'; del.classList.remove('warn'); }, 2200); } else doDelete(kind, name); } }, 'Delete');
  el.append(h('h2', null, t, h('span', { class: 'dim', style: 'font-weight:400;font-size:11px' }, o.badge || kind), o.aud ? audBtn(o.aud) : null, o.noDup ? null : h('button', { class: 'sm', onclick: () => doDup(kind, name) }, 'Duplicate'), del));
}
function doRename(kind, from, to) {
  if (!to || to === from) return; const map = P[kind]; if (!map || map[to]) { log('name taken: ' + to, 'e'); renderEditor(); return; }
  const o = {}; for (const k of keys(map)) o[k === from ? to : k] = map[k]; P[kind] = o;
  const each = (m, fn) => Object.values(m).forEach(fn);
  if (kind === 'sounds' || kind === 'containers') { D.renameRefs('node', from, to); }
  if (kind === 'events') each(P.emitters, e => { e.play = (e.play || []).map(x => x === from ? to : x); });
  if (kind === 'buses') { each(P.sounds, s => { if (s.bus === from) s.bus = to; }); each(P.containers, s => { if (s.bus === from) s.bus = to; }); each(P.buses, b => { if (b.parent === from) b.parent = to; if (b.sends && from in b.sends) { b.sends[to] = b.sends[from]; delete b.sends[from]; } if (b.duck && b.duck.by) b.duck.by = b.duck.by.map(x => x === from ? to : x); }); each(P.zones, z => { if (z.reverb === from) z.reverb = to; }); }
  if (kind === 'rtpcs') { const fix = m => { if (m.rtpc === from) m.rtpc = to; }; each(P.sounds, s => (s.rtpc || []).forEach(fix)); each(P.containers, c => { (c.rtpc || []).forEach(fix); if (c.blend && c.blend.rtpc === from) c.blend.rtpc = to; if (c.scatter) (c.scatter.gate || []).forEach(fix); }); each(P.buses, b => (b.rtpc || []).forEach(fix)); each(P.events, e => e.actions.forEach(a => { if (a.rtpc === from) a.rtpc = to; })); }
  if (kind === 'switches') { each(P.containers, c => { if (c.switch && c.switch.group === from) c.switch.group = to; }); each(P.events, e => e.actions.forEach(a => { if (a.type === 'setSwitch' && a.group === from) a.group = to; })); }
  if (kind === 'states') each(P.events, e => e.actions.forEach(a => { if (a.type === 'setState' && a.group === from) a.group = to; }));
  sel.name = to; changed(true); renderTree(); renderEditor();
}
function doDelete(kind, name) { delete P[kind][name]; sel = { kind: 'settings', name: '' }; changed(true); renderEditor(); }
function doDup(kind, name) { const n = uniq(P[kind], name + '_copy'); P[kind][n] = JSON.parse(JSON.stringify(P[kind][name])); changed(true); select(kind, n); }

function edSettings(el) {
  header(el, 'settings', P.name || 'Project', { noDup: true, badge: 'project' }); el.querySelector('input.title').onchange = e => { P.name = e.target.value; changed(); };
  el.querySelector('h2 button.sm:last-child').remove();
  el.append(h('h3', null, 'Runtime'), numF(P.settings, 'maxVoices', { min: 8, max: 256, step: 1, label: 'Max voices', onset: v => D.settings.maxVoices = v }), numF(P.settings, 'occlusionRate', { min: 1, max: 60, step: 1, label: 'Occlusion rate', unit: 'Hz', onset: v => D.settings.occlusionRate = v }),
    h('h3', null, 'Default zone (outdoors)'), (() => { const dz = P.settings.defaultZone = P.settings.defaultZone || { reverb: '', send: .1 }; return h('div', null, selF(dz, 'reverb', busNames(true), { label: 'Reverb bus' }), numF(dz, 'send', { min: 0, max: 1.5, label: 'Send' })); })(),
    h('h3', null, 'Occlusion / obstruction response'));
  const o = P.settings.occ = Object.assign({ lpf: 600, volDb: -18, sendCut: .9, obsLpf: 1800, obsDb: -6 }, P.settings.occ);
  el.append(numF(o, 'lpf', { min: 100, max: 8000, label: 'Occluded LPF', unit: 'Hz', onset: v => D.settings.occ.lpf = v }), numF(o, 'volDb', { min: -48, max: 0, label: 'Occluded vol', unit: 'dB', onset: v => D.settings.occ.volDb = v }), numF(o, 'sendCut', { min: 0, max: 1, label: 'Send cut', onset: v => D.settings.occ.sendCut = v }),
    numF(o, 'obsLpf', { min: 100, max: 12000, label: 'Obstructed LPF', unit: 'Hz', onset: v => D.settings.occ.obsLpf = v }), numF(o, 'obsDb', { min: -24, max: 0, label: 'Obstructed vol', unit: 'dB', onset: v => D.settings.occ.obsDb = v }),
    h('h3', null, 'Quick start'), h('div', { class: 'hint' }, 'Pick items on the left. Space auditions the selection. Space tab: drag the listener and emitters; draw walls (occluders) and reverb zones while it plays. Open the game with ?studio=1 to live-link: edits here are heard in the running game.'));
}
function nodeSelect(obj, key, label, o) { return selF(obj, key, nodeNames(), Object.assign({ label }, o)); }

function commonParams(d, isC) {
  const f = h('div'); const loopMode = d.loop === true ? 'inf' : (typeof d.loop === 'number' && d.loop > 1 ? 'n' : 'off');
  f.append(selF(d, 'bus', busNames(false), { label: 'Bus' }), numF(d, 'vol', { min: -48, max: 18, label: 'Volume', unit: 'dB' }), numF(d, 'pitch', { min: -2400, max: 2400, step: 1, label: 'Pitch', unit: 'cents' }), numF(d, 'priority', { min: 0, max: 100, step: 1, label: 'Priority' }));
  const lm = h('select', { onchange: () => { if (lm.value === 'off') d.loop = false; else if (lm.value === 'inf') d.loop = true; else d.loop = Math.max(2, +d.loop || 2); changed(); renderEditor(); } }, ['off', 'One-shot'], ['inf', 'Loop (infinite)'], ['n', 'Loop N times']);
  lm.innerHTML = ''; [['off', 'One-shot'], ['inf', 'Loop (infinite)'], ['n', 'Loop N times']].forEach(([v, l]) => lm.append(h('option', { value: v, selected: v === loopMode }, l)));
  f.append(row('Looping', lm)); if (loopMode === 'n') f.append(numF(d, 'loop', { min: 2, max: 32, step: 1, label: 'Loop count' }));
  f.append(numF(d, 'delay', { min: 0, max: 10, label: 'Initial delay', unit: 's' }), numF(d, 'fadeIn', { min: 0, max: 10, label: 'Fade in', unit: 's' }), numF(d, 'fadeOut', { min: 0, max: 10, label: 'Fade out', unit: 's' }));
  f.append(numF(d, 'maxInstances', { min: 0, max: 32, step: 1, label: 'Max instances', note: '0 = unlimited' }), selF(d, 'limit', [['oldest', 'kill oldest'], ['quietest', 'kill quietest'], ['priority', 'by priority'], ['drop', 'drop new']], { label: 'When exceeded' }));
  if (!isC) f.append(chkF(d, 'spatial', { label: '3D (if emitter)' }), chkF(d, 'perEmitter', { label: 'Limit per emitter' }));
  return f;
}
function randParams(d) {
  const r = d.rand = d.rand || {}, f = h('div');
  f.append(rangeF(r, 'vol', 'Volume', [-24, 12, [-2, 2]], 'dB'), rangeF(r, 'pitch', 'Pitch', [-1200, 1200, [-50, 50]], 'cents'), rangeF(r, 'lpf', 'Lowpass', [200, 20000, [4000, 12000]], 'Hz'), rangeF(r, 'offset', 'Start offset', [0, 5, [0, .2]], 's'), rangeF(r, 'pan', 'Pan jitter', [-1, 1, [-.3, .3]], ''), rangeF(r, 'delay', 'Delay', [0, 5, [0, .1]], 's'));
  return f;
}
function rtpcMaps(d, opts) {
  const f = h('div'); d.rtpc = d.rtpc || [];
  const Y = { volume: [-48, 12], gain: [0, 2], pitch: [-2400, 2400], lowpass: [100, 20000], send: [0, 2] };
  d.rtpc.forEach((m, i) => {
    const rd = P.rtpcs[m.rtpc] || { min: 0, max: 1 }, yr = Y[m.target] || [0, 1];
    f.append(h('div', { class: 'box' }, h('div', { class: 'row' }, h('label', null, 'Map'), selSimple(['volume', 'gain', 'pitch', 'lowpass', 'send'], m.target, v => { m.target = v; changed(); renderEditor(); }), h('span', null, 'from'), selSimple(keys(P.rtpcs), m.rtpc, v => { m.rtpc = v; changed(); renderEditor(); }), h('button', { class: 'sm', onclick: () => { d.rtpc.splice(i, 1); changed(); renderEditor(); } }, 'x'), h('span', { class: 'unit' }, { volume: 'dB', gain: 'x', pitch: 'cents', lowpass: 'Hz', send: 'x' }[m.target])),
      curveEd(m.points = m.points || [[rd.min, 0], [rd.max, 0]], { x: [rd.min, rd.max], y: yr, w: 400, h: 120, xl: m.rtpc, onChange: changed, marker: () => D.getRTPC(m.rtpc) })));
  });
  f.append(h('button', { class: 'sm', onclick: () => { const r0 = keys(P.rtpcs)[0]; if (!r0) { log('create an RTPC first', 'e'); return; } const rd = P.rtpcs[r0]; d.rtpc.push({ target: 'volume', rtpc: r0, points: [[rd.min, 0], [rd.max, -12]] }); changed(); renderEditor(); } }, '+ RTPC mapping'));
  return f;
}
function selSimple(opts, cur, fn) { const s = h('select', { onchange: () => fn(s.value) }); opts.forEach(o => s.append(h('option', { value: o, selected: o === cur }, o))); return s; }

function attEditor(d) {
  const a = d.att = d.att || { curve: 'inverse', min: 2, max: 100, rolloff: 1, absorb: .2, doppler: 0, spread: 0 }, f = h('div');
  f.append(selF(a, 'curve', ['inverse', 'linear', 'log', 'custom'], { label: 'Curve', after: () => renderEditor() }), numF(a, 'min', { min: .1, max: 50, label: 'Min distance', unit: 'm', onset: redraw }), numF(a, 'max', { min: 5, max: 400, label: 'Max distance', unit: 'm', onset: redraw }));
  if (a.curve === 'inverse' || !a.curve) f.append(numF(a, 'rolloff', { min: .1, max: 4, label: 'Rolloff', onset: redraw }));
  if (a.curve === 'custom' && !a.points) a.points = [[0, 1], [.25, .5], [.6, .15], [1, 0]];
  f.append(numF(a, 'absorb', { min: 0, max: 1, label: 'Air absorption' }), numF(a, 'doppler', { min: 0, max: 2, label: 'Doppler' }), numF(a, 'spread', { min: 0, max: 30, label: 'Size / spread', unit: 'm' }), selF(d, 'pan', [['hrtf', 'HRTF binaural'], ['stereo', 'Equal-power stereo']], { label: 'Panning' }), numF(d, 'send', { min: 0, max: 2, label: 'Reverb send x', def: 1 }));
  const isC = a.curve === 'custom';
  const cv = curveEd(isC ? a.points : null, { x: isC ? [0, 1] : [0, a.max || 100], y: [0, 1], fn: isC ? null : (x => D.attenuation(a, x)), w: 400, h: 130, xl: isC ? 'min..max' : 'm', onChange: changed, marker: () => { const L = D.getListener(), em = lastEmDist; return em; } });
  function redraw() { cv.redraw(); }
  f.append(row('Preview', cv), h('div', { class: 'hint' }, isC ? 'Custom curve: x = 0..1 between min and max distance. Click to add, drag to move, Shift/right-click to delete.' : 'Gain over distance.'));
  return f;
}
let lastEmDist = null;
function edSound(el, name, d) {
  header(el, 'sounds', name, { aud: name, badge: 'sound' });
  const c = h('div', { class: 'cols' }), l = h('div'), r = h('div');
  l.append(h('h3', null, 'Source'), sourceEditor(d), h('h3', null, 'Playback'), commonParams(d, false), h('h3', null, 'Randomisation'), randParams(d));
  r.append(h('h3', null, 'Distance attenuation / 3D'), attEditor(d), h('h3', null, 'RTPC mappings'), rtpcMaps(d), h('h3', null, 'Extra aux sends (absolute)'), sendsEditor(d));
  c.append(l, r); el.append(c);
}
function sendsEditor(d) { const f = h('div'); d.sends = d.sends || {}; for (const rb of busNames(true)) f.append(numF(d.sends, rb, { min: 0, max: 1.5, label: rb, def: 0 })); f.append(h('div', { class: 'hint' }, 'Zone reverb is automatic for buses with zoneSend. These are extra, distance-attenuated sends.')); return f; }

function sourceEditor(d) {
  const s = d.source = d.source || { type: 'synth', recipe: { layers: [] } }, f = h('div');
  const type = s.type === 'file' ? 'file' : s.type === 'tune' ? 'tune' : 'synth';
  f.append(row('Type', selSimple(['synth', 'file', 'tune'], type, v => {
    if (v === 'file') { const fb = s.type === 'synth' ? s : (s.fallback || null); const an = keys(P.assets)[0] || ''; d.source = { type: 'file', asset: an, start: 0, end: (D.getAssetBuffer(an) || {}).duration || 0, fallback: fb }; }
    else if (v === 'tune') d.source = { type: 'tune', tune: keys(P.tunes)[0] || '' };
    else d.source = (s.type === 'file' && s.fallback) ? s.fallback : { type: 'synth', recipe: { layers: [{ t: 'osc', wave: 'sine', f: 440, d: .3, g: .3 }] } };
    changed(true); renderEditor();
  })));
  if (type === 'synth') {
    const ta = h('textarea', { class: 'json', spellcheck: 'false' }); ta.value = JSON.stringify(s.recipe || { layers: s.layers || [] }, null, 1);
    const msg = h('span', { class: 'unit' }, 'edit JSON then Apply (Ctrl+Enter)');
    const apply = () => { try { const j = JSON.parse(ta.value); s.recipe = j; delete s.layers; msg.textContent = 'applied ' + (j.layers || []).length + ' layers'; msg.style.color = '#7bd88f'; changed(); } catch (e) { msg.textContent = e.message; msg.style.color = '#ff6b6b'; } };
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && e.ctrlKey) apply(); });
    f.append(h('div', { class: 'hint' }, 'Synth recipe: layers of noise/oscillators with filters and envelopes. Values may be numbers, [min,max] ranges, {choice:[..]} or "$param" from the event. See README.'), ta, h('div', { class: 'row' }, h('button', { onclick: apply }, 'Apply'), msg));
    f.append(h('div', { class: 'row' }, h('button', { onclick: () => $('#fileAudio').click() }, 'Replace with sample...'), h('span', { class: 'unit' }, 'keeps this recipe as the fallback')));
  } else if (type === 'file') {
    f.append(selF(s, 'asset', keys(P.assets), { label: 'Asset', none: '(none)', after: () => { const b = D.getAssetBuffer(s.asset); if (b) { s.start = 0; s.end = b.duration; } renderEditor(); } }),
      h('div', { class: 'row' }, h('button', { onclick: () => $('#fileAudio').click() }, 'Import audio...'), h('span', { class: 'unit' }, D.assetStatus(s.asset)), s.fallback ? h('button', { class: 'sm', onclick: () => { d.source = s.fallback; changed(true); renderEditor(); } }, 'Revert to synth') : null));
    const buf = D.getAssetBuffer(s.asset);
    if (buf) f.append(waveEd(d, s, buf)); else f.append(h('div', { class: 'hint' }, 'No audio loaded for this asset. The synth fallback ' + (s.fallback ? 'plays instead.' : 'is not set: silent.')));
    f.append(numF(s, 'start', { min: 0, max: buf ? buf.duration : 10, label: 'Trim start', unit: 's' }), numF(s, 'end', { min: 0, max: buf ? buf.duration : 10, label: 'Trim end', unit: 's' }));
    if (d.loop === true) f.append(numF(s, 'loopStart', { min: 0, max: buf ? buf.duration : 10, label: 'Loop start', unit: 's', def: s.start || 0 }), numF(s, 'loopEnd', { min: 0, max: buf ? buf.duration : 10, label: 'Loop end', unit: 's', def: s.end || 0 }));
  } else { f.append(selF(s, 'tune', keys(P.tunes), { label: 'Tune' }), h('div', { class: 'hint' }, 'Data-driven music: edit the tune under Tunes.')); }
  return f;
}
function waveEd(d, s, buf) {
  const cv = h('canvas', { class: 'wave', width: 700, height: 120 }), g = cv.getContext('2d'), W = 700, Hh = 120, data = buf.getChannelData(0), dur = buf.duration;
  const peaks = new Float32Array(W * 2); for (let x = 0; x < W; x++) { const a = Math.floor(x / W * data.length), b = Math.max(a + 1, Math.floor((x + 1) / W * data.length)); let mn = 1, mx = -1; const st = Math.max(1, Math.floor((b - a) / 40)); for (let i = a; i < b; i += st) { const v = data[i]; if (v < mn) mn = v; if (v > mx) mx = v; } peaks[x * 2] = mn; peaks[x * 2 + 1] = mx; }
  const mk = [['start', '#7bd88f'], ['end', '#ff6b6b']]; if (d.loop === true) mk.push(['loopStart', '#6cc3ff'], ['loopEnd', '#c39bff']);
  const val = k => s[k] != null ? s[k] : (k === 'end' || k === 'loopEnd' ? dur : 0);
  function draw() {
    g.clearRect(0, 0, W, Hh); g.fillStyle = '#1a2a38'; g.fillRect(val('start') / dur * W, 0, (val('end') - val('start')) / dur * W, Hh);
    g.strokeStyle = '#4c8fb8'; g.beginPath(); for (let x = 0; x < W; x++) { g.moveTo(x + .5, Hh / 2 - peaks[x * 2 + 1] * Hh / 2); g.lineTo(x + .5, Hh / 2 - peaks[x * 2] * Hh / 2); } g.stroke();
    for (const [k, col] of mk) { const x = val(k) / dur * W; g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, Hh); g.stroke(); g.fillStyle = col; g.fillText(k, Math.min(x + 3, W - 50), 10); } g.lineWidth = 1;
    g.fillStyle = '#8a93a3'; g.fillText(dur.toFixed(2) + ' s  ' + buf.numberOfChannels + ' ch  ' + buf.sampleRate + ' Hz', 4, Hh - 4);
  }
  let drag = null; const px = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
  cv.addEventListener('pointerdown', e => { const x = px(e); let best = null, bd = 12; for (const [k] of mk) { const dd = Math.abs(val(k) / dur * W - x); if (dd < bd) { bd = dd; best = k; } } if (best) { drag = best; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', e => { if (!drag) return; s[drag] = clamp(px(e) / W * dur, 0, dur); if (drag === 'start') s.start = Math.min(s.start, val('end') - .01); if (drag === 'end') s.end = Math.max(s.end, val('start') + .01); draw(); changed(); });
  cv.addEventListener('pointerup', () => { if (drag) { drag = null; renderEditor(); } });
  draw(); return h('div', null, cv, h('div', { class: 'row' }, h('button', { onclick: () => audition(sel.name) }, 'Preview trimmed'), h('span', { class: 'unit' }, 'drag the markers; loop markers appear when Looping is on')));
}

function edContainer(el, name, d) {
  header(el, 'containers', name, { aud: name, badge: d.kind + ' container' });
  const c = h('div', { class: 'cols' }), l = h('div'), r = h('div');
  l.append(selF(d, 'kind', D.nodeKinds, { label: 'Type', structural: true, after: () => { Object.assign(d, { ...D.newContainer(d.kind), ...d }); renderEditor(); } }));
  if (d.kind === 'random') { d.random = d.random || { mode: 'random', avoid: 1 }; l.append(selF(d.random, 'mode', [['random', 'Random (weighted)'], ['shuffle', 'Shuffle (no repeats until all played)'], ['bag', 'Weighted bag']], { label: 'Mode' }), numF(d.random, 'avoid', { min: 0, max: 8, step: 1, label: 'Avoid last N' })); }
  if (d.kind === 'sequence') { d.sequence = d.sequence || { mode: 'step' }; l.append(selF(d.sequence, 'mode', [['step', 'Step (next child per trigger)'], ['loop', 'Loop (play all in order)'], ['pingpong', 'Ping-pong (per trigger)']], { label: 'Mode' })); }
  if (d.kind === 'switch') { d.switch = d.switch || { group: '', default: '', map: {} }; l.append(selF(d.switch, 'group', keys(P.switches), { label: 'Switch group', none: '(none)', after: () => renderEditor() })); }
  if (d.kind === 'blend') { d.blend = d.blend || { rtpc: '' }; l.append(selF(d.blend, 'rtpc', keys(P.rtpcs), { label: 'Blend RTPC', none: '(none)', after: () => renderEditor() })); }
  if (d.kind === 'scatter') {
    const sc = d.scatter = d.scatter || { interval: [1, 3], radius: [4, 12], height: [0, 3], gate: [] };
    l.append(h('h3', null, 'Scatter (continuous random plays around the emitter)'), rangeF(sc, 'interval', 'Interval', [.1, 60, [1, 3]], 's'), rangeF(sc, 'radius', 'Radius', [0, 100, [4, 12]], 'm'), rangeF(sc, 'height', 'Height', [-5, 30, [0, 3]], 'm'), numF(sc, 'chance', { min: 0, max: 1, label: 'Chance', def: 1 }));
    sc.gate = sc.gate || []; sc.gate.forEach((g, i) => l.append(h('div', { class: 'row' }, h('label', null, 'Gate'), selSimple(keys(P.rtpcs), g.rtpc, v => { g.rtpc = v; changed(); }), 'min', h('input', { class: 'num', type: 'number', step: 'any', value: g.min != null ? g.min : '', oninput: e => { e.target.value === '' ? delete g.min : g.min = +e.target.value; changed(); } }), 'max', h('input', { class: 'num', type: 'number', step: 'any', value: g.max != null ? g.max : '', oninput: e => { e.target.value === '' ? delete g.max : g.max = +e.target.value; changed(); } }), h('button', { class: 'sm', onclick: () => { sc.gate.splice(i, 1); changed(); renderEditor(); } }, 'x'))));
    l.append(h('button', { class: 'sm', onclick: () => { const r0 = keys(P.rtpcs)[0]; if (r0) { sc.gate.push({ rtpc: r0 }); changed(); renderEditor(); } } }, '+ RTPC gate'));
  }
  l.append(h('h3', null, 'Children'), childrenEditor(d), h('h3', null, 'Playback'), commonParams(d, true), h('h3', null, 'Randomisation (added to children)'), randParams(d));
  r.append(h('h3', null, 'RTPC mappings'), rtpcMaps(d)); c.append(l, r); el.append(c);
}
function childrenEditor(d) {
  const f = h('div', { class: 'kids' }); d.children = d.children || []; let dragI = -1;
  d.children.forEach((c, i) => {
    const k = h('div', { class: 'kid', draggable: true, ondragstart: e => { dragI = i; e.dataTransfer.effectAllowed = 'move'; }, ondragover: e => { e.preventDefault(); k.classList.add('over'); }, ondragleave: () => k.classList.remove('over'), ondrop: e => { e.preventDefault(); if (dragI >= 0 && dragI !== i) { const [m] = d.children.splice(dragI, 1); d.children.splice(i, 0, m); changed(); renderEditor(); } } },
      h('span', { class: 'grip', title: 'Drag to reorder' }, '\u2630'), selSimple(nodeNames(), c.ref, v => { c.ref = v; changed(); renderEditor(); }));
    if (d.kind === 'random') k.append('weight', h('input', { class: 'num', type: 'number', step: 'any', min: 0, value: c.weight != null ? c.weight : 1, oninput: e => { c.weight = +e.target.value; changed(); } }));
    k.append(h('button', { class: 'sm', title: 'Move up', onclick: () => { if (i > 0) { [d.children[i - 1], d.children[i]] = [d.children[i], d.children[i - 1]]; changed(); renderEditor(); } } }, '\u2191'), h('button', { class: 'sm', onclick: () => { d.children.splice(i, 1); changed(); renderEditor(); } }, 'x'), h('button', { class: 'sm', title: 'Audition child', onclick: () => audition(c.ref) }, '\u25b6'));
    f.append(k);
    if (d.kind === 'blend') { const rd = P.rtpcs[(d.blend || {}).rtpc] || { min: 0, max: 1 }; c.points = c.points || [[rd.min, 1], [rd.max, 1]]; f.append(curveEd(c.points, { x: [rd.min, rd.max], y: [0, 1.5], w: 360, h: 90, xl: (d.blend || {}).rtpc, onChange: changed, marker: () => D.getRTPC(d.blend.rtpc) })); }
  });
  if (d.kind === 'switch') {
    const sw = P.switches[(d.switch || {}).group]; if (sw) { f.append(h('h3', null, 'Switch map')); sw.values.forEach(v => { d.switch.map = d.switch.map || {}; f.append(row(v, selSimple(['', ...d.children.map(c => c.ref)], d.switch.map[v] || '', x => { if (x) d.switch.map[v] = x; else delete d.switch.map[v]; changed(); }))); }); f.append(row('default', selSimple(sw.values, d.switch.default || sw.default, x => { d.switch.default = x; changed(); }))); }
  }
  const add = selSimple(['+ add child...', ...nodeNames().filter(n => n !== sel.name)], '', v => { if (v !== '+ add child...') { d.children.push({ ref: v, weight: 1 }); changed(); renderEditor(); } });
  f.append(h('div', { class: 'row' }, add, h('button', { class: 'sm', onclick: () => { const n = uniq(P.sounds, 'new_sound'); P.sounds[n] = D.newSound(); d.children.push({ ref: n, weight: 1 }); changed(true); renderEditor(); } }, '+ new sound')));
  return f;
}
const ACTIONS = ['play', 'stop', 'stopAll', 'pause', 'resume', 'setRTPC', 'setSwitch', 'setState', 'setSnapshot'];
function edEvent(el, name, ev) {
  header(el, 'events', name, { aud: name, badge: 'event' });
  el.append(numF(ev, 'maxInstances', { min: 0, max: 32, step: 1, label: 'Max instances', note: '0 = unlimited' }), selF(ev, 'limit', [['oldest', 'kill oldest'], ['drop', 'drop new']], { label: 'When exceeded' }), h('h3', null, 'Actions (run in order, each with optional delay)'));
  ev.actions.forEach((a, i) => {
    const b = h('div', { class: 'box' }), top = h('div', { class: 'row' }, h('label', null, '#' + (i + 1)), selSimple(ACTIONS, a.type, v => { a.type = v; changed(); renderEditor(); }));
    if (a.type === 'play' || a.type === 'stop' || a.type === 'pause' || a.type === 'resume') top.append(selSimple(['', ...nodeNames()], a.target || '', v => { a.target = v; changed(); }));
    if (a.type === 'stopAll') top.append('bus', selSimple(['', ...busNames()], a.bus || '', v => { v ? a.bus = v : delete a.bus; changed(); }));
    if (a.type === 'setRTPC') top.append(selSimple(keys(P.rtpcs), a.rtpc, v => { a.rtpc = v; changed(); }), 'value', h('input', { class: 'num', type: 'number', step: 'any', value: a.value || 0, oninput: e => { a.value = +e.target.value; changed(); } }), selSimple(['global', 'emitter'], a.scope || 'global', v => { a.scope = v; changed(); }));
    if (a.type === 'setSwitch') { top.append(selSimple(keys(P.switches), a.group, v => { a.group = v; changed(); renderEditor(); })); const sw = P.switches[a.group]; if (sw) top.append(selSimple(sw.values, a.value, v => { a.value = v; changed(); })); top.append(selSimple(['global', 'emitter'], a.scope || 'global', v => { a.scope = v; changed(); })); }
    if (a.type === 'setState') { top.append(selSimple(keys(P.states), a.group, v => { a.group = v; changed(); renderEditor(); })); const st = P.states[a.group]; if (st) top.append(selSimple(keys(st.values), a.value, v => { a.value = v; changed(); })); }
    if (a.type === 'setSnapshot') top.append(selSimple(['', ...keys(P.snapshots)], a.value || '', v => { a.value = v; changed(); }));
    top.append(h('button', { class: 'sm', onclick: () => { ev.actions.splice(i, 1); changed(); renderEditor(); } }, 'x')); b.append(top);
    const o = h('div', { class: 'row' }, 'delay', h('input', { class: 'num', type: 'number', step: 'any', min: 0, value: a.delay || 0, oninput: e => { a.delay = +e.target.value; changed(); } }), 's   fade', h('input', { class: 'num', type: 'number', step: 'any', min: 0, value: a.fade || 0, oninput: e => { a.fade = +e.target.value; changed(); } }), 's');
    if (a.type === 'play') o.append('   vol', h('input', { class: 'num', type: 'number', step: 'any', value: a.vol || 0, oninput: e => { a.vol = +e.target.value; changed(); } }), 'dB'); b.append(o); el.append(b);
  });
  el.append(h('button', { onclick: () => { ev.actions.push({ type: 'play', target: nodeNames()[0] || '' }); changed(); renderEditor(); } }, '+ Action'));
}
function edBus(el, name, b) {
  header(el, 'buses', name, { badge: b.type === 'reverb' ? 'reverb bus' : 'bus', noDup: true });
  const f = h('div'); f.append(numF(b, 'volume', { min: -60, max: 12, label: 'Volume', unit: 'dB' }), numF(b, 'lowpass', { min: 200, max: 20000, label: 'Lowpass', unit: 'Hz', def: 20000 }), chkF(b, 'mute', { label: 'Mute' }), chkF(b, 'solo', { label: 'Solo' }));
  if (name !== 'master') f.append(selF(b, 'parent', busNames().filter(x => x !== name), { label: 'Output', structural: true, after: () => D.touch() }));
  if (b.type !== 'reverb') f.append(chkF(b, 'zoneSend', { label: 'Zone reverb', note: 'sounds on this bus feed reverb zones' }));
  if (b.type === 'reverb') {
    f.append(h('h3', null, 'Reverb'), selF(b, 'preset', Object.keys(D.reverbPresets), { label: 'Preset', after: v => { const pr = D.reverbPresets[v]; Object.assign(b, { predelay: pr.predelay, decay: pr.decay, damping: pr.damping, wet: pr.wet }); D.touch(); renderEditor(); } }),
      numF(b, 'predelay', { min: 0, max: .3, label: 'Pre-delay', unit: 's' }), numF(b, 'decay', { min: .1, max: 8, label: 'Decay (RT60)', unit: 's' }), numF(b, 'damping', { min: 0, max: 1, label: 'Damping' }), numF(b, 'wet', { min: 0, max: 2, label: 'Wet level' }));
  } else {
    f.append(h('h3', null, 'Aux sends (post-fader)')); b.sends = b.sends || {}; for (const rb of busNames(true)) f.append(numF(b.sends, rb, { min: 0, max: 1.5, label: rb, def: 0, onset: () => D.touch() }));
    f.append(h('h3', null, 'Ducking (envelope follower on other buses)')); const dk = b.duck || { by: [], amount: -6, attack: .05, release: .6, threshold: -50 };
    const en = h('input', { type: 'checkbox', checked: !!b.duck, onchange: () => { if (en.checked) b.duck = dk; else delete b.duck; changed(); renderEditor(); } });
    f.append(row('Enabled', en));
    if (b.duck) { f.append(h('div', { class: 'row' }, h('label', null, 'Ducked by'), ...busNames(false).filter(x => x !== name).map(x => h('label', { style: 'width:auto;margin-right:6px;color:#d6dbe3' }, h('input', { type: 'checkbox', checked: b.duck.by.includes(x), onchange: e => { const s = new Set(b.duck.by); e.target.checked ? s.add(x) : s.delete(x); b.duck.by = [...s]; changed(); } }), ' ' + x))), numF(b.duck, 'amount', { min: -36, max: 0, label: 'Amount', unit: 'dB' }), numF(b.duck, 'threshold', { min: -80, max: -10, label: 'Threshold', unit: 'dB' }), numF(b.duck, 'attack', { min: .005, max: 1, label: 'Attack', unit: 's' }), numF(b.duck, 'release', { min: .05, max: 4, label: 'Release', unit: 's' })); }
    f.append(h('h3', null, 'RTPC mappings on this bus (volume / gain / lowpass)'), rtpcMaps(b));
  }
  el.append(f);
}
function edRtpc(el, name, r) {
  header(el, 'rtpcs', name, { badge: 'RTPC' });
  const live = { v: D.getRTPC(name) };
  el.append(numF(r, 'min', { min: -100, max: 100, label: 'Min', slider: false }), numF(r, 'max', { min: -100, max: 1000, label: 'Max', slider: false }), numF(r, 'default', { min: r.min, max: r.max, label: 'Default' }), numF(r, 'smooth', { min: 0, max: 5, label: 'Smoothing', unit: 's', def: 0 }),
    h('h3', null, 'Live value (global)'), numF(live, 'v', { min: r.min, max: r.max, label: 'Current', onset: v => { D.setRTPC(name, v); if (D.link.ch) D.link.send({ t: 'rtpc', name, value: v }); } }));
  const using = []; for (const [k, s] of Object.entries(P.sounds)) if ((s.rtpc || []).some(m => m.rtpc === name)) using.push(k); for (const [k, s] of Object.entries(P.containers)) if ((s.rtpc || []).some(m => m.rtpc === name) || (s.blend || {}).rtpc === name) using.push(k);
  el.append(h('div', { class: 'hint' }, 'Used by: ' + (using.join(', ') || 'nothing yet')));
}
function edSwitch(el, name, s) {
  header(el, 'switches', name, { badge: 'switch group' }); el.append(valuesEditor(s.values, () => changed(true)), selF(s, 'default', s.values, { label: 'Default' }), h('h3', null, 'Live (global)'), selF(Object.assign({}, { v: D.getSwitch(name) }), 'v', s.values, { label: 'Current' }));
  const cur = el.lastChild.querySelector('select'); cur.onchange = () => { D.setSwitch(name, cur.value); if (D.link.ch) D.link.send({ t: 'switch', group: name, value: cur.value }); };
}
function valuesEditor(vals, onchange) {
  const f = h('div', { class: 'kids' }); vals.forEach((v, i) => f.append(h('div', { class: 'kid' }, h('input', { class: 'wide', value: v, onchange: e => { vals[i] = e.target.value; onchange(); } }), h('button', { class: 'sm', onclick: () => { vals.splice(i, 1); onchange(); renderEditor(); } }, 'x'))));
  f.append(h('button', { class: 'sm', onclick: () => { vals.push('value' + (vals.length + 1)); onchange(); renderEditor(); } }, '+ value')); return h('div', null, h('h3', null, 'Values'), f);
}
function edState(el, name, st) {
  header(el, 'states', name, { badge: 'state group' });
  el.append(numF(st, 'transition', { min: 0, max: 20, label: 'Transition', unit: 's' }), selF(st, 'default', keys(st.values), { label: 'Default' }));
  const cur = h('select', { onchange: () => { D.setState(name, cur.value); if (D.link.ch) D.link.send({ t: 'state', group: name, value: cur.value }); } }); keys(st.values).forEach(v => cur.append(h('option', { value: v, selected: D.getState(name) === v }, v)));
  el.append(row('Live state', cur), h('h3', null, 'Values and their mix overrides (per bus: volume dB, lowpass Hz)'));
  for (const v of keys(st.values)) {
    const eff = st.values[v].buses = st.values[v].buses || {}, box = h('div', { class: 'box' });
    box.append(h('div', { class: 'row' }, h('b', null, v), h('button', { class: 'sm', onclick: () => { delete st.values[v]; changed(true); renderEditor(); } }, 'remove value')));
    for (const bn of keys(eff)) { const e = eff[bn]; box.append(h('div', { class: 'row' }, h('label', null, bn), 'vol', h('input', { class: 'num', type: 'number', step: 'any', value: e.vol || 0, oninput: x => { e.vol = +x.target.value; changed(); } }), 'dB  lpf', h('input', { class: 'num', style: 'width:70px', type: 'number', value: e.lpf || '', placeholder: 'off', oninput: x => { x.target.value ? e.lpf = +x.target.value : delete e.lpf; changed(); } }), 'Hz', h('button', { class: 'sm', onclick: () => { delete eff[bn]; changed(); renderEditor(); } }, 'x'))); }
    box.append(selSimple(['+ bus override...', ...busNames().filter(x => !(x in eff))], '', x => { if (x[0] !== '+') { eff[x] = { vol: 0 }; changed(); renderEditor(); } })); el.append(box);
  }
  el.append(h('button', { onclick: () => { const n = uniq(st.values, 'Value'); st.values[n] = {}; changed(true); renderEditor(); } }, '+ state value'));
}
function edSnapshot(el, name, sn) {
  header(el, 'snapshots', name, { badge: 'snapshot' }); el.append(numF(sn, 'time', { min: 0, max: 10, label: 'Transition', unit: 's' }), h('div', { class: 'row' }, h('button', { onclick: () => { D.setSnapshot(name); if (D.link.ch) D.link.send({ t: 'post', event: '' }); } }, 'Apply'), h('button', { onclick: () => D.setSnapshot(null) }, 'Clear')));
  const eff = sn.buses = sn.buses || {}; for (const bn of keys(eff)) { const e = eff[bn]; el.append(h('div', { class: 'row' }, h('label', null, bn), 'vol', h('input', { class: 'num', type: 'number', value: e.vol || 0, oninput: x => { e.vol = +x.target.value; changed(); } }), 'dB lpf', h('input', { class: 'num', style: 'width:70px', type: 'number', value: e.lpf || '', oninput: x => { x.target.value ? e.lpf = +x.target.value : delete e.lpf; changed(); } }))); }
  el.append(selSimple(['+ bus override...', ...busNames().filter(x => !(x in eff))], '', x => { if (x[0] !== '+') { eff[x] = { vol: 0 }; changed(); renderEditor(); } }));
}
function edZone(el, name, z) {
  header(el, 'zones', name, { badge: z.shape + ' reverb zone' }); el.append(selF(z, 'shape', ['box', 'sphere'], { label: 'Shape', after: () => { if (z.shape === 'box') { z.w = z.w || 6; z.d = z.d || 6; } else z.r = z.r || 6; renderEditor(); } }), numF(z, 'x', { min: -200, max: 200, label: 'Centre X', unit: 'm' }), numF(z, 'y', { min: -20, max: 40, label: 'Centre Y', unit: 'm' }), numF(z, 'z', { min: -200, max: 200, label: 'Centre Z', unit: 'm' }));
  if (z.shape === 'box') el.append(numF(z, 'w', { min: .5, max: 100, label: 'Half width (x)', unit: 'm' }), numF(z, 'd', { min: .5, max: 100, label: 'Half depth (z)', unit: 'm' }), numF(z, 'h', { min: 0, max: 40, label: 'Half height (y)', unit: 'm', def: 0 }), h('div', { class: 'hint' }, 'Half height 0 = ignore height.')); else el.append(numF(z, 'r', { min: .5, max: 100, label: 'Radius', unit: 'm' }));
  el.append(numF(z, 'fade', { min: .05, max: 20, label: 'Edge fade', unit: 'm' }), selF(z, 'reverb', busNames(true), { label: 'Reverb bus' }), numF(z, 'send', { min: 0, max: 1.5, label: 'Send level' }), numF(z, 'priority', { min: 0, max: 100, step: 1, label: 'Priority' }), txtF(z, 'label', { label: 'Label' }), h('div', { class: 'hint' }, 'Listener inside = reverb for everything on zoneSend buses. Emitter inside the zone while the listener is outside (or the other way round) gets a reduced send, like a doorway.'));
}
function edEmitter(el, name, e) {
  header(el, 'emitters', name, { badge: 'emitter' }); el.append(numF(e, 'x', { min: -200, max: 200, label: 'X', unit: 'm', onset: v => D.moveEmitter(name, v, e.y, e.z) }), numF(e, 'y', { min: -20, max: 40, label: 'Y', unit: 'm', onset: v => D.moveEmitter(name, e.x, v, e.z) }), numF(e, 'z', { min: -200, max: 200, label: 'Z', unit: 'm', onset: v => D.moveEmitter(name, e.x, e.y, v) }), chkF(e, 'twoD', { label: '2D (no position)' }), selF(e, 'follow', [['', 'none'], ['listener', 'follow listener']], { label: 'Follow' }), txtF(e, 'label', { label: 'Label' }));
  e.play = e.play || []; el.append(h('h3', null, 'Plays on start (events)'));
  e.play.forEach((p, i) => el.append(h('div', { class: 'row' }, selSimple(keys(P.events), p, v => { e.play[i] = v; changed(); }), h('button', { class: 'sm', onclick: () => { e.play.splice(i, 1); changed(); renderEditor(); } }, 'x'))));
  el.append(selSimple(['+ add event...', ...keys(P.events)], '', v => { if (v[0] !== '+') { e.play.push(v); changed(); renderEditor(); } }), h('h3', null, 'Switches (per emitter)'));
  e.switches = e.switches || {}; for (const g of keys(P.switches)) el.append(selF(e.switches, g, P.switches[g].values, { label: g, none: '(global)', after: v => D.setSwitch(g, v, name) }));
}
function edWall(el, i) {
  const w = P.studio.walls[i]; if (!w) { el.append('no wall'); return; }
  el.append(h('h2', null, 'Wall ' + (i + 1), h('span', { class: 'dim', style: 'font-weight:400;font-size:11px' }, 'studio occluder'), h('button', { class: 'sm', onclick: () => { P.studio.walls.splice(i, 1); sel = { kind: 'settings', name: '' }; changed(true); renderEditor(); } }, 'Delete')), txtF(w, 'label', { label: 'Label' }), numF(w, 'x1', { min: -200, max: 200, label: 'X1' }), numF(w, 'z1', { min: -200, max: 200, label: 'Z1' }), numF(w, 'x2', { min: -200, max: 200, label: 'X2' }), numF(w, 'z2', { min: -200, max: 200, label: 'Z2' }),
    numF(w, 'occlusion', { min: 0, max: 1, label: 'Occlusion', def: .8 }), numF(w, 'obstruction', { min: 0, max: 1, label: 'Obstruction', def: 0 }), h('div', { class: 'hint' }, 'Occlusion: lowpass + volume + reverb-send cut (sound through a wall). Obstruction: direct path only (sound around a corner). Walls only exist in the studio; the game supplies its own raycast provider.'));
}
function edTune(el, name, t) {
  header(el, 'tunes', name, { aud: null, badge: 'tune (music data)' });
  const ta = h('textarea', { class: 'json', style: 'min-height:320px', spellcheck: 'false' }); ta.value = JSON.stringify(t, null, 1); const msg = h('span', { class: 'unit' });
  el.append(h('div', { class: 'hint' }, 'tracks[]: notes [[midi,beats]], pattern entries {at,inst,semi,dur,vel,pan,when} with inst lute|recorder|cello|bourdon|tabor; lead:true track counts passes.'), ta, h('div', { class: 'row' }, h('button', { onclick: () => { try { const j = JSON.parse(ta.value); P.tunes[name] = j; msg.textContent = 'applied'; changed(); } catch (e) { msg.textContent = e.message; } } }, 'Apply'), msg));
}
function edAsset(el, name, a) {
  header(el, 'assets', name, { badge: 'audio asset', noDup: true });
  const buf = D.getAssetBuffer(name);
  el.append(h('div', { class: 'row' }, h('label', null, 'Status'), D.assetStatus(name) + (buf ? '  ' + buf.duration.toFixed(2) + ' s, ' + buf.numberOfChannels + ' ch, ' + buf.sampleRate + ' Hz' : '')), chkF(a, 'idb', { label: 'In IndexedDB', note: 'imported files live in this browser' }), txtF(a, 'url', { label: 'URL (optional)' }), h('div', { class: 'hint' }, 'Put files in game/audio/samples/ and set the URL (e.g. samples/chop1.ogg) so the game loads them without the studio. IndexedDB is shared by the game page on the same origin.'));
  const users = []; for (const [k, s] of Object.entries(P.sounds)) if ((s.source || {}).asset === name) users.push(k); el.append(h('div', { class: 'hint' }, 'Used by: ' + (users.join(', ') || 'no sound')));
  if (buf) el.append(waveEd({ loop: false }, { start: 0, end: buf.duration }, buf), h('div', { class: 'row' }, h('button', { onclick: () => playBuffer(buf) }, 'Play raw')));
  el.append(h('button', { onclick: async () => { await D.idb.del(name).catch(() => { }); delete P.assets[name]; changed(true); select('settings', ''); } }, 'Remove asset'));
}
async function playBuffer(buf) { await ensureAudio(); const s = D.ctx.createBufferSource(); s.buffer = buf; s.connect(D.ctx.destination); s.start(); }

/* ---------------------------------------------------------------- importing audio */
async function importFiles(files, assignToSel) {
  await ensureAudio(); files = [...files].filter(f => /audio|ogg|wav|mp3|flac|m4a/i.test(f.type + f.name));
  let first = true;
  for (const f of files) {
    try {
      const r = await D.importAudio(f); if (!r.buffer) { log('could not decode ' + f.name, 'e'); continue; }
      const src = { type: 'file', asset: r.name, start: 0, end: r.buffer.duration };
      if (assignToSel && first && sel.kind === 'sounds' && P.sounds[sel.name]) { const d = P.sounds[sel.name]; if (d.source && d.source.type === 'synth') src.fallback = d.source; else if (d.source && d.source.fallback) src.fallback = d.source.fallback; d.source = src; changed(true); renderEditor(); }
      else { const n = uniq(P.sounds, r.name); P.sounds[n] = D.newSound({ source: src }); changed(true); select('sounds', n); }
      first = false; D.link.send({ t: 'reloadAsset', name: r.name }); log('imported ' + f.name + ' (' + r.buffer.duration.toFixed(2) + ' s)', 'p');
    } catch (e) { log('import failed: ' + e.message, 'e'); }
  }
  changed(true);
}
$('#bImport').onclick = () => $('#fileAudio').click(); $('#fileAudio').onchange = e => { importFiles(e.target.files, true); e.target.value = ''; };
let dragN = 0;
window.addEventListener('dragenter', e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { dragN++; $('#drop').classList.add('on'); } });
window.addEventListener('dragleave', () => { dragN = Math.max(0, dragN - 1); if (!dragN) $('#drop').classList.remove('on'); });
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('drop', e => { e.preventDefault(); dragN = 0; $('#drop').classList.remove('on'); if (e.dataTransfer && e.dataTransfer.files.length) importFiles(e.dataTransfer.files, !e.shiftKey); });

/* ---------------------------------------------------------------- mixer */
let meterCtx = [];
function renderMixer() {
  const el = $('#vMixer'); el.textContent = ''; meterCtx = [];
  const wrap = h('div', { class: 'mixer' }); const names = [...busNames(false), ...busNames(true)];
  for (const n of names) {
    const b = P.buses[n], rev = b.type === 'reverb', cv = h('canvas', { width: 14, height: 170 }), fader = h('input', { type: 'range', orient: 'vertical', min: -60, max: 12, step: .1, value: b.volume || 0, oninput: () => { b.volume = +fader.value; db.textContent = (+fader.value).toFixed(1) + ' dB'; changed(); if (sel.kind === 'buses' && sel.name === n) renderEditor(); } });
    const db = h('div', { class: 'dim' }, (b.volume || 0).toFixed(1) + ' dB'); fader.addEventListener('dblclick', () => { fader.value = 0; fader.oninput(); });
    const st = h('div', { class: 'strip' + (rev ? ' rev' : '') + (sel.kind === 'buses' && sel.name === n ? ' sel' : '') }, h('div', { class: 'nm', title: n, onclick: () => select('buses', n), style: 'cursor:pointer' }, n), h('div', { class: 'fad' }, fader, cv), db,
      h('div', { class: 'btns' }, h('button', { class: b.mute ? 'warn' : '', title: 'Mute', onclick: e => { b.mute = !b.mute; e.target.classList.toggle('warn', b.mute); changed(); } }, 'M'), h('button', { class: b.solo ? 'on' : '', title: 'Solo', onclick: e => { b.solo = !b.solo; e.target.classList.toggle('on', b.solo); changed(); } }, 'S')));
    if (!rev) { b.sends = b.sends || {}; for (const rb of busNames(true)) st.append(h('div', { class: 'snd' }, rb.replace('rv_', ''), h('input', { type: 'range', min: 0, max: 1, step: .01, value: b.sends[rb] || 0, title: 'send to ' + rb, oninput: e => { b.sends[rb] = +e.target.value; changed(); } }))); }
    if (b.duck) st.append(h('div', { class: 'dim', title: 'ducked by ' + b.duck.by.join(',') }, 'duck ' + b.duck.amount + ' dB'));
    st.append(h('div', { class: 'dim duckv', 'data-d': n }, ''));
    wrap.append(st); meterCtx.push({ n, g: cv.getContext('2d'), cv });
  }
  el.append(wrap, h('div', { class: 'hint', style: 'margin-top:8px' }, 'Faders edit bus volume (dB). Double-click resets to 0. Meters show the local studio engine, or the running game when "Meter source" in the Profiler tab is set to Game.'));
}
function drawMeters() {
  const src = meterSrc === 'game' && gameTel.data ? gameTel.data.stats.buses : null;
  for (const m of meterCtx) {
    const b = src ? src[m.n] : D.getBus(m.n); if (!m.cv.isConnected) continue; const g = m.g; g.clearRect(0, 0, 14, 170); g.fillStyle = '#101216'; g.fillRect(0, 0, 14, 170);
    if (b) { const pk = src ? b.peak : b.peak, hold = src ? b.hold : b.hold, rms = b.rms; const Y = v => 170 - clamp((20 * Math.log10(Math.max(v, 1e-5)) + 60) / 66, 0, 1) * 170; const gr = g.createLinearGradient(0, 0, 0, 170); gr.addColorStop(0, '#ff6b6b'); gr.addColorStop(.2, '#ffb454'); gr.addColorStop(.4, '#7bd88f'); g.fillStyle = gr; g.fillRect(0, Y(pk), 6, 170 - Y(pk)); g.fillRect(8, Y(rms), 6, 170 - Y(rms)); g.fillStyle = '#fff'; g.fillRect(0, Y(hold), 6, 1); }
  }
}

/* ---------------------------------------------------------------- space view */
const view = { cx: 0, cz: 0, s: 6, fitted: false }; let spaceTool = 'select', spaceSrc = 'studio', spaceSel = null, spaceDrag = null; let cvS, gS;
function buildSpace() {
  const el = $('#vSpace'); el.textContent = '';
  const tool = h('div', { class: 'tool' });
  [['select', 'Select/Move'], ['wall', 'Draw wall'], ['zbox', 'Zone box'], ['zsph', 'Zone sphere'], ['emit', 'Add emitter']].forEach(([k, l]) => tool.append(h('button', { 'data-tool': k, class: k === spaceTool ? 'on' : '', onclick: e => { spaceTool = k; tool.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === k)); } }, l)));
  const src = h('select', { onchange: () => { spaceSrc = src.value; } }, h('option', { value: 'studio' }, 'Studio scene'), h('option', { value: 'game' }, 'Live game'));
  const am = h('select', { title: 'Where the Audition buttons place the sound', onchange: () => { window.__audMode = am.value; } }, h('option', { value: '2d' }, 'Audition: 2D'), h('option', { value: '3d' }, 'Audition: 3D 4 m ahead'));
  tool.append(h('span', { class: 'sp' }), h('button', { id: 'bScene', class: 'accent', onclick: toggleScene }, 'Play scene'), h('button', { onclick: fitSpace }, 'Fit'), src, am, h('span', { id: 'spInfo', class: 'dim' }));
  cvS = h('canvas', { id: 'spaceCv' }); gS = cvS.getContext('2d'); el.append(tool, cvS);
  cvS.addEventListener('pointerdown', spDown); cvS.addEventListener('pointermove', spMove); cvS.addEventListener('pointerup', spUp); cvS.addEventListener('wheel', e => { e.preventDefault(); const p = s2w(e); const f = Math.exp(-e.deltaY * .0012); view.s = clamp(view.s * f, .5, 60); const q = s2w(e); view.cx += p[0] - q[0]; view.cz += p[1] - q[1]; }, { passive: false });
  new ResizeObserver(() => { const r = cvS.getBoundingClientRect(); if (r.width > 0) { cvS.width = r.width; cvS.height = r.height; } }).observe(cvS);
}
function toggleScene() { ensureAudio().then(() => { scene = !scene; $('#bScene').textContent = scene ? 'Stop scene' : 'Play scene'; $('#bScene').classList.toggle('warn', scene); $('#bScene').classList.toggle('accent', !scene); if (scene) { D.spawnProjectEmitters(); log('scene started: ' + keys(P.emitters).length + ' emitters', 'p'); } else { D.stopAll(.3); for (const k in D.emitters()) D.emitters()[k]._playing = false; } }); }
const w2s = (x, z) => [(x - view.cx) * view.s + cvS.width / 2, (z - view.cz) * view.s + cvS.height / 2];
function s2w(e) { const r = cvS.getBoundingClientRect(); const px = (e.clientX - r.left) * cvS.width / r.width, py = (e.clientY - r.top) * cvS.height / r.height; return [(px - cvS.width / 2) / view.s + view.cx, (py - cvS.height / 2) / view.s + view.cz]; }
function fitSpace() {
  if (!P || !cvS) return; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const add = (x, z) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); };
  const L = P.studio.listener; add(L.x, L.z); for (const e of Object.values(P.emitters)) if (!e.twoD && !e.follow) add(e.x, e.z); for (const z of Object.values(P.zones)) add(z.x, z.z); for (const w of P.studio.walls) { add(w.x1, w.z1); add(w.x2, w.z2); }
  if (x0 > x1) { x0 = -20; x1 = 20; z0 = -20; z1 = 20; } view.cx = (x0 + x1) / 2; view.cz = (z0 + z1) / 2; const W = cvS.width || 800, H = cvS.height || 400; view.s = clamp(Math.min(W / (x1 - x0 + 20), H / (z1 - z0 + 20)), .8, 30);
}
function listenerYawPos() { const L = P.studio.listener; return { x: L.x, z: L.z, yaw: L.yaw || 0 }; }
function pushListener() { const L = P.studio.listener, y = L.yaw || 0; D.setListener(L.x, 1.6, L.z, Math.sin(y), 0, -Math.cos(y), 0, 1, 0); }
function spHit(wx, wz) {
  const tol = 10 / view.s; const L = P.studio.listener, y = L.yaw || 0;
  const hx = L.x + Math.sin(y) * 26 / view.s, hz = L.z - Math.cos(y) * 26 / view.s; if (Math.hypot(wx - hx, wz - hz) < tol) return { t: 'lyaw' };
  if (Math.hypot(wx - L.x, wz - L.z) < tol * 1.3) return { t: 'listener' };
  for (const [id, e] of Object.entries(P.emitters)) { if (e.twoD) continue; if (Math.hypot(wx - e.x, wz - e.z) < tol) return { t: 'emitter', id }; }
  for (let i = P.studio.walls.length - 1; i >= 0; i--) { const w = P.studio.walls[i]; for (const [k, x, z] of [['c1', w.x1, w.z1], ['c2', w.x2, w.z2]]) if (Math.hypot(wx - x, wz - z) < tol) return { t: 'wallc', i, k }; if (wx > Math.min(w.x1, w.x2) && wx < Math.max(w.x1, w.x2) && wz > Math.min(w.z1, w.z2) && wz < Math.max(w.z1, w.z2)) return { t: 'wall', i }; }
  for (const [id, z] of Object.entries(P.zones)) { if (z.shape === 'sphere') { if (Math.abs(Math.hypot(wx - z.x, wz - z.z) - z.r) < tol) return { t: 'zres', id }; } else { if (Math.abs(wx - (z.x + z.w)) < tol && Math.abs(wz - (z.z + z.d)) < tol) return { t: 'zres', id }; } }
  for (const [id, z] of Object.entries(P.zones)) { const ins = z.shape === 'sphere' ? Math.hypot(wx - z.x, wz - z.z) < z.r : Math.abs(wx - z.x) < z.w && Math.abs(wz - z.z) < z.d; if (ins) return { t: 'zone', id }; }
  return null;
}
function spDown(e) {
  cvS.setPointerCapture(e.pointerId); const [wx, wz] = s2w(e);
  if (e.button === 1 || e.button === 2 || e.altKey) { spaceDrag = { t: 'pan', sx: e.clientX, sy: e.clientY, cx: view.cx, cz: view.cz }; return; }
  if (spaceSrc === 'game') { spaceDrag = { t: 'pan', sx: e.clientX, sy: e.clientY, cx: view.cx, cz: view.cz }; return; }
  if (spaceTool === 'wall') { P.studio.walls.push({ x1: wx, z1: wz, x2: wx, z2: wz, occlusion: .85, obstruction: 0 }); spaceDrag = { t: 'newwall', i: P.studio.walls.length - 1 }; return; }
  if (spaceTool === 'zbox' || spaceTool === 'zsph') { const n = uniq(P.zones, 'zone'); P.zones[n] = spaceTool === 'zbox' ? { shape: 'box', x: wx, y: 0, z: wz, w: .5, d: .5, reverb: firstReverb(), send: .8, priority: 10, fade: 2 } : { shape: 'sphere', x: wx, y: 0, z: wz, r: .5, reverb: firstReverb(), send: .8, priority: 10, fade: 2 }; spaceDrag = { t: 'newzone', id: n, x: wx, z: wz }; return; }
  if (spaceTool === 'emit') { const n = uniq(P.emitters, 'emitter'); P.emitters[n] = { x: wx, y: 1, z: wz, play: [] }; D.registerEmitter(n, P.emitters[n]); changed(true); select('emitters', n); spaceTool = 'select'; document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === 'select')); return; }
  const hit = spHit(wx, wz); spaceSel = hit; if (!hit) { spaceDrag = { t: 'pan', sx: e.clientX, sy: e.clientY, cx: view.cx, cz: view.cz }; return; }
  if (hit.t === 'emitter') select('emitters', hit.id); else if (hit.t === 'wall' || hit.t === 'wallc') select('walls', String(hit.i)); else if (hit.t === 'zone' || hit.t === 'zres') select('zones', hit.id);
  spaceDrag = Object.assign({ wx, wz }, hit);
  if (hit.t === 'emitter') { const em = P.emitters[hit.id]; spaceDrag.ox = em.x - wx; spaceDrag.oz = em.z - wz; } if (hit.t === 'zone') { const z = P.zones[hit.id]; spaceDrag.ox = z.x - wx; spaceDrag.oz = z.z - wz; }
}
function spMove(e) {
  const [wx, wz] = s2w(e); spMove.last = [wx, wz]; const d = spaceDrag; if (!d) return;
  if (d.t === 'pan') { view.cx = d.cx - (e.clientX - d.sx) / view.s; view.cz = d.cz - (e.clientY - d.sy) / view.s; return; }
  const L = P.studio.listener;
  if (d.t === 'listener') { L.x = wx; L.z = wz; pushListener(); }
  else if (d.t === 'lyaw') { L.yaw = Math.atan2(wx - L.x, -(wz - L.z)); pushListener(); }
  else if (d.t === 'emitter') { const em = P.emitters[d.id]; em.x = wx + d.ox; em.z = wz + d.oz; D.moveEmitter(d.id, em.x, em.y, em.z); if (sel.name === d.id) renderEditorSoon(); }
  else if (d.t === 'newwall') { const w = P.studio.walls[d.i]; w.x2 = wx; w.z2 = wz; }
  else if (d.t === 'wallc') { const w = P.studio.walls[d.i]; w[d.k === 'c1' ? 'x1' : 'x2'] = wx; w[d.k === 'c1' ? 'z1' : 'z2'] = wz; renderEditorSoon(); }
  else if (d.t === 'wall') { const w = P.studio.walls[d.i], dx = wx - d.wx, dz = wz - d.wz; w.x1 += dx; w.x2 += dx; w.z1 += dz; w.z2 += dz; d.wx = wx; d.wz = wz; }
  else if (d.t === 'zone') { const z = P.zones[d.id]; z.x = wx + d.ox; z.z = wz + d.oz; renderEditorSoon(); }
  else if (d.t === 'zres') { const z = P.zones[d.id]; if (z.shape === 'sphere') z.r = Math.max(.5, Math.hypot(wx - z.x, wz - z.z)); else { z.w = Math.max(.5, Math.abs(wx - z.x)); z.d = Math.max(.5, Math.abs(wz - z.z)); } renderEditorSoon(); }
  else if (d.t === 'newzone') { const z = P.zones[d.id]; if (z.shape === 'sphere') z.r = Math.max(.5, Math.hypot(wx - d.x, wz - d.z)); else { z.x = (wx + d.x) / 2; z.z = (wz + d.z) / 2; z.w = Math.max(.5, Math.abs(wx - d.x) / 2); z.d = Math.max(.5, Math.abs(wz - d.z) / 2); } }
  if (d.t !== 'listener' && d.t !== 'lyaw') D.touch();
}
let edSoon = null; const renderEditorSoon = () => { clearTimeout(edSoon); edSoon = setTimeout(() => { if (['emitters', 'walls', 'zones'].includes(sel.kind)) renderEditor(); }, 120); };
function spUp() { const d = spaceDrag; spaceDrag = null; if (!d) return; if (d.t === 'newwall') { const w = P.studio.walls[d.i]; if (Math.hypot(w.x2 - w.x1, w.z2 - w.z1) < .3) P.studio.walls.pop(); else select('walls', String(d.i)); } if (d.t === 'newzone') select('zones', d.id); if (d.t !== 'pan') changed(d.t === 'newwall' || d.t === 'newzone'); }
function zoneColor(z) { let hh = 0; for (const c of z.reverb || '') hh = (hh * 31 + c.charCodeAt(0)) % 360; return hh; }
function drawSpace() {
  if (!cvS || !cvS.isConnected || !$('#vSpace').classList.contains('on')) return; const g = gS, W = cvS.width, H = cvS.height; g.fillStyle = '#0f1114'; g.fillRect(0, 0, W, H);
  const game = spaceSrc === 'game'; const gd = gameTel.data && performance.now() - gameTel.t < 3000 ? gameTel.data : null;
  const step = view.s > 20 ? 1 : view.s > 4 ? 10 : 50; g.strokeStyle = '#1b1f26'; g.lineWidth = 1; g.font = '10px system-ui'; g.fillStyle = '#4a5260';
  const [ax, az] = [view.cx - W / 2 / view.s, view.cz - H / 2 / view.s]; for (let x = Math.floor(ax / step) * step; x < ax + W / view.s; x += step) { const [sx] = w2s(x, 0); g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, H); g.stroke(); g.fillText(x, sx + 2, 10); }
  for (let z = Math.floor(az / step) * step; z < az + H / view.s; z += step) { const [, sy] = w2s(0, z); g.beginPath(); g.moveTo(0, sy); g.lineTo(W, sy); g.stroke(); g.fillText(z, 2, sy - 2); }
  for (const [id, z] of Object.entries(P.zones)) { const hue = zoneColor(z), [sx, sy] = w2s(z.x, z.z); g.fillStyle = `hsla(${hue},60%,50%,.14)`; g.strokeStyle = `hsla(${hue},70%,60%,.8)`; g.lineWidth = sel.kind === 'zones' && sel.name === id ? 2.5 : 1; g.beginPath(); if (z.shape === 'sphere') g.arc(sx, sy, z.r * view.s, 0, 7); else g.rect(sx - z.w * view.s, sy - z.d * view.s, z.w * 2 * view.s, z.d * 2 * view.s); g.fill(); g.stroke(); g.fillStyle = g.strokeStyle; g.fillText((z.label || id) + '  [' + (z.reverb || '').replace('rv_', '') + ']', sx - (z.shape === 'sphere' ? z.r : z.w) * view.s + 4, sy - (z.shape === 'sphere' ? z.r : z.d) * view.s + 12); }
  if (!game) for (let i = 0; i < P.studio.walls.length; i++) { const w = P.studio.walls[i], [a, b] = w2s(Math.min(w.x1, w.x2), Math.min(w.z1, w.z2)), [c, d] = w2s(Math.max(w.x1, w.x2), Math.max(w.z1, w.z2)); const isel = sel.kind === 'walls' && +sel.name === i; g.fillStyle = `rgba(200,200,210,${.18 + .4 * (w.occlusion || 0)})`; g.strokeStyle = isel ? '#ffb454' : '#aab'; g.lineWidth = isel ? 2 : 1; g.fillRect(a, b, c - a, d - b); g.strokeRect(a, b, c - a, d - b); for (const [x, z] of [[w.x1, w.z1], [w.x2, w.z2]]) { const [px, py] = w2s(x, z); g.fillStyle = '#ffb454'; g.fillRect(px - 3, py - 3, 6, 6); } }
  const L = game && gd ? gd.listener : P.studio.listener, lx = L.x, lz = L.z, yaw = game && gd ? Math.atan2(L.fx, -L.fz) : (L.yaw || 0);
  // emitters
  const ems = game ? (gd ? gd.emitters.map(e => Object.assign({}, e, { twoD: false })) : []) : keys(P.emitters).map(id => { const e = D.getEmitter(id) || P.emitters[id]; return { id, x: e.x, y: e.y, z: e.z, occ: e.occ || 0, twoD: P.emitters[id].twoD }; });
  for (const e of ems) {
    if (e.twoD) continue; const [sx, sy] = w2s(e.x, e.z), isSel = sel.kind === 'emitters' && sel.name === e.id; const def = P.emitters[e.id] || {};
    const rad = emitterRadius(e.id); if (rad && (isSel || view.s > 3)) { g.strokeStyle = isSel ? 'rgba(255,180,84,.7)' : 'rgba(255,180,84,.18)'; g.setLineDash([4, 4]); g.lineWidth = 1; g.beginPath(); g.arc(sx, sy, rad[0] * view.s, 0, 7); g.stroke(); g.beginPath(); g.arc(sx, sy, rad[1] * view.s, 0, 7); g.stroke(); g.setLineDash([]); }
    const [lsx, lsy] = w2s(lx, lz); const occ = e.occ || 0; g.strokeStyle = `rgba(${Math.round(120 + 135 * occ)},${Math.round(220 - 140 * occ)},120,.35)`; g.beginPath(); g.moveTo(lsx, lsy); g.lineTo(sx, sy); g.stroke();
    g.fillStyle = isSel ? '#ffb454' : '#e8a14a'; g.beginPath(); g.arc(sx, sy, 5, 0, 7); g.fill(); g.fillStyle = '#d6dbe3'; g.fillText((def.label || e.id) + (occ > .02 ? ' occ ' + occ.toFixed(2) : ''), sx + 8, sy + 3);
  }
  const [lsx, lsy] = w2s(lx, lz); g.save(); g.translate(lsx, lsy); g.rotate(yaw); g.fillStyle = '#6cc3ff'; g.beginPath(); g.moveTo(0, -12); g.lineTo(8, 8); g.lineTo(0, 4); g.lineTo(-8, 8); g.closePath(); g.fill(); g.strokeStyle = '#6cc3ff'; g.beginPath(); g.moveTo(0, -12); g.lineTo(0, -26); g.stroke(); g.beginPath(); g.arc(0, -26, 4, 0, 7); g.stroke(); g.restore();
  g.fillStyle = '#6cc3ff'; g.fillText(game ? 'game listener' : 'listener', lsx + 12, lsy + 14);
  const info = $('#spInfo'); if (info) { const st = D.stats(); info.textContent = game ? (gd ? 'live game: ' + gd.stats.voices + ' voices' : 'no game telemetry (open index.html?studio=1)') : 'zone: ' + (st.listenerZone || 'outdoors') + '  voices ' + st.voices + (st.virtual ? '+' + st.virtual + 'v' : ''); }
}
function emitterRadius(id) {
  const e = P.emitters[id]; if (!e) return null; for (const evn of e.play || []) { const ev = P.events[evn]; if (!ev) continue; for (const a of ev.actions) { const nd = P.sounds[a.target] || firstSound(P.containers[a.target]); if (nd && nd.att) return [nd.att.min || 1, nd.att.max || 100]; } } return null;
}
function firstSound(c, depth) { depth = depth || 0; if (!c || depth > 4) return null; for (const ch of c.children || []) { if (P.sounds[ch.ref]) return P.sounds[ch.ref]; const x = firstSound(P.containers[ch.ref], depth + 1); if (x) return x; } return null; }

/* ---------------------------------------------------------------- transport / profiler / log */
let curBottom = 'transport', curCenter = 'editor', meterSrc = 'local', profSrc = 'local', evFilter = '', postEmit = '(2D)', postTarget = 'local', postParams = '';
function setCenter(v) { curCenter = v; document.querySelectorAll('#ctabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); $('#vEditor').classList.toggle('on', v === 'editor'); $('#vMixer').classList.toggle('on', v === 'mixer'); $('#vSpace').classList.toggle('on', v === 'space'); if (v === 'mixer') renderMixer(); if (v === 'space' && !view.fitted) { view.fitted = true; setTimeout(fitSpace, 120); } }
function setBottom(v) { curBottom = v; document.querySelectorAll('#btabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); ['transport', 'profiler', 'log'].forEach(k => $('#v' + k[0].toUpperCase() + k.slice(1)).classList.toggle('on', k === v)); if (v === 'log') renderLog(); }
document.querySelectorAll('#ctabs button').forEach(b => b.onclick = () => setCenter(b.dataset.v)); document.querySelectorAll('#btabs button').forEach(b => b.onclick = () => setBottom(b.dataset.v));
function parseParams(s) { const o = {}; (s || '').split(/[\s,]+/).filter(Boolean).forEach(kv => { const [k, v] = kv.split('='); if (k && v != null) o[k] = isNaN(+v) ? v : +v; }); return o; }
async function postEvent(name) {
  const params = parseParams(postParams); let tgt = null;
  if (postEmit === '(listener +4m)') { const L = D.getListener(); tgt = { x: L.x + L.fx * 4, y: L.y, z: L.z + L.fz * 4 }; } else if (postEmit !== '(2D)') tgt = postEmit;
  if (postTarget === 'game') { D.link.send({ t: 'post', event: name, emitter: typeof tgt === 'string' ? tgt : null, pos: tgt && typeof tgt === 'object' ? tgt : null, params }); log('-> game: ' + name, 'p'); return; }
  await ensureAudio(); if (typeof tgt === 'string' && !D.getEmitter(tgt)) D.registerEmitter(tgt, P.emitters[tgt]); const hd = D.post(name, tgt, params); log('post ' + name + (typeof tgt === 'string' ? ' @' + tgt : '') + (hd ? '' : '  (unknown)'), hd ? 'p' : 'e');
}
function renderTransport() {
  const el = $('#vTransport'); el.textContent = ''; const grid = h('div', { class: 'tr3' }); const c1 = h('div'), c2 = h('div'), c3 = h('div');
  const q = h('input', { placeholder: 'filter events', value: evFilter, oninput: e => { evFilter = e.target.value; fillEvents(); }, style: 'width:140px' });
  const em = h('select', { onchange: () => { postEmit = em.value; } }, ...['(2D)', '(listener +4m)', ...keys(P.emitters)].map(x => h('option', { selected: x === postEmit }, x)));
  const tg = h('select', { onchange: () => { postTarget = tg.value; } }, h('option', { value: 'local', selected: postTarget === 'local' }, 'Post to: studio engine'), h('option', { value: 'game', selected: postTarget === 'game' }, 'Post to: running game'));
  const pr = h('input', { placeholder: 'params: Surface=wood dur=1.2', value: postParams, style: 'width:190px', oninput: e => { postParams = e.target.value; } });
  c1.append(h('div', { class: 'row' }, q, em, tg), h('div', { class: 'row' }, pr, h('button', { class: 'warn', onclick: () => { if (postTarget === 'game') D.link.send({ t: 'stopAll' }); else D.stopAll(.1); } }, 'Stop all')));
  const evl = h('div'); c1.append(evl);
  function fillEvents() { evl.textContent = ''; for (const n of keys(P.events)) if (!evFilter || n.includes(evFilter)) evl.append(h('div', { class: 'evrow' }, h('button', { class: 'sm', onclick: () => postEvent(n) }, '\u25b6'), h('span', { onclick: () => select('events', n), style: 'cursor:pointer' }, n))); }
  fillEvents();
  c2.append(h('b', null, 'RTPCs')); for (const n of keys(P.rtpcs)) { const r = P.rtpcs[n]; const sl = h('input', { type: 'range', min: r.min, max: r.max, step: (r.max - r.min) / 500, value: D.getRTPC(n), style: 'flex:1', oninput: () => { D.setRTPC(n, +sl.value); val.textContent = (+sl.value).toFixed(2); if (D.link.ch && gameLinked()) D.link.send({ t: 'rtpc', name: n, value: +sl.value }); } }), val = h('span', { class: 'dim', style: 'width:40px' }, D.getRTPC(n).toFixed(2)); c2.append(h('div', { class: 'row' }, h('label', { style: 'width:90px' }, n), sl, val)); }
  c3.append(h('b', null, 'Switches')); for (const n of keys(P.switches)) { const s = h('select', { onchange: () => { D.setSwitch(n, s.value); if (gameLinked()) D.link.send({ t: 'switch', group: n, value: s.value }); } }); P.switches[n].values.forEach(v => s.append(h('option', { selected: v === D.getSwitch(n) }, v))); c3.append(row(n, s)); }
  c3.append(h('b', null, 'States')); for (const n of keys(P.states)) { const s = h('select', { onchange: () => { D.setState(n, s.value); if (gameLinked()) D.link.send({ t: 'state', group: n, value: s.value }); } }); keys(P.states[n].values).forEach(v => s.append(h('option', { selected: v === D.getState(n) }, v))); c3.append(row(n, s)); }
  const sn = h('select', { onchange: () => D.setSnapshot(sn.value || null) }, h('option', { value: '' }, '(none)'), ...keys(P.snapshots).map(k => h('option', null, k))); c3.append(row('Snapshot', sn));
  grid.append(c1, c2, c3); el.append(grid);
}
let profT = 0;
function renderProfiler() {
  const el = $('#vProfiler'); const game = profSrc === 'game'; const gd = gameTel.data && performance.now() - gameTel.t < 3000 ? gameTel.data : null; const st = game ? (gd ? gd.stats : null) : D.stats();
  if (!el.firstChild) { el.append(h('div', { class: 'row' }, h('select', { id: 'profSel', onchange: e => { profSrc = e.target.value; meterSrc = profSrc; } }, h('option', { value: 'local' }, 'Meter / profiler source: studio engine'), h('option', { value: 'game' }, 'Meter / profiler source: running game')), h('span', { id: 'profInfo', class: 'dim' })), h('div', { id: 'profTab' })); }
  const info = $('#profInfo'), tab = $('#profTab');
  if (!st) { info.textContent = game ? 'no telemetry: open the game with ?studio=1' : ''; tab.textContent = ''; return; }
  info.textContent = `voices ${st.voices}/${st.maxVoices}  virtual ${st.virtual}  instances ${st.instances}  zone ${st.listenerZone || 'outdoors'}  states ${Object.entries(st.states).map(([k, v]) => k + '=' + v).join(' ')}`;
  const rows = st.list.slice().sort((a, b) => a.virtual - b.virtual || b.age - a.age).map(v => `<tr${v.virtual ? ' style="color:#667"' : ''}><td>${v.id}</td><td>${v.name}</td><td>${v.emitter || '-'}</td><td>${v.bus}</td><td>${v.db}</td><td>${v.adb != null ? v.adb : ''}</td><td>${v.dist}</td><td>${v.occ}</td><td>${v.prio}</td><td>${v.virtual ? 'virtual' : v.looping ? 'loop' : 'play'}</td><td>${v.age}</td></tr>`).join('');
  tab.innerHTML = '<table class="t"><tr><th>id</th><th>sound</th><th>emitter</th><th>bus</th><th>vol dB</th><th>out dB</th><th>dist m</th><th>occl</th><th>prio</th><th>state</th><th>age s</th></tr>' + rows + '</table>';
}
function renderLog() { const el = $('#vLog'); el.className = 'view log' + (curBottom === 'log' ? ' on' : ''); el.textContent = ''; logLines.slice(-200).forEach(l => el.append(h('div', { class: l.cls || '' }, l.t + '  ' + l.msg))); el.scrollTop = el.scrollHeight; }

/* ---------------------------------------------------------------- link + header buttons + main loop */
function openLink() {
  D.connect({ role: 'studio' }); const lk = D.link;
  lk.on(m => {
    if (m.t === 'hello' && m.role === 'game') { gameTel.hello = true; gameTel.t = performance.now(); if (!m.ack) lk.send({ t: 'hello', role: 'studio', ack: true }); log('game connected', 'p'); pushToGame(); }
    else if (m.t === 'telemetry') { gameTel.t = performance.now(); gameTel.data = m; gameTel.hello = true; }
    else if (m.t === 'project' && m.from === 'game' && window.__adoptGame) { setProject(m.project); }
  });
  setInterval(() => lk.send({ t: 'hello', role: 'studio', ack: true }), 2000); lk.send({ t: 'hello', role: 'studio' });
}
function updLinkPill() { const p = $('#link'), on = performance.now() - gameTel.t < 4000 && gameTel.data; p.textContent = on ? 'game: linked (' + gameTel.data.stats.voices + ' voices)' : 'game: not linked'; p.classList.toggle('off', !on); }
$('#bAudio').onclick = ensureAudio; $('#bPanic').onclick = () => { D.stopAll(.1); if (gameLinked()) D.link.send({ t: 'stopAll' }); };
$('#bNew').onclick = () => { if (confirm('Discard the current project and start an empty one?')) setProject(D.blankProject()); };
$('#bDefault').onclick = async () => { try { setProject(await (await fetch('default_project.json')).json()); } catch (e) { log('cannot load default: ' + e.message, 'e'); } };
$('#bOpen').onclick = () => $('#fileOpen').click(); $('#fileOpen').onchange = async e => { const f = e.target.files[0]; if (f) { try { setProject(JSON.parse(await f.text())); log('opened ' + f.name, 'p'); } catch (er) { log('bad project: ' + er.message, 'e'); } } e.target.value = ''; };
$('#bSave').onclick = saveFile; function saveFile() { const a = h('a', { href: URL.createObjectURL(new Blob([D.exportProject()], { type: 'application/json' })), download: (P.name || 'project').replace(/\W+/g, '_') + '.dau.json' }); document.body.append(a); a.click(); a.remove(); log('saved project JSON', 'p'); }
$('#bGame').onclick = () => { try { localStorage.setItem('dau.gameProject', JSON.stringify(P)); } catch (e) { } pushToGame(); log('project stored for the game (localStorage dau.gameProject) and pushed live. Reload the game to use it from the start; add ?dauDefault=1 to ignore it.', 'p'); $('#status').textContent = 'stored for game'; };
document.querySelectorAll('canvas').forEach(c => c); const mm = $('#mMeter').getContext('2d');
function drawMaster() { const b = D.getBus('master'); mm.clearRect(0, 0, 90, 16); mm.fillStyle = '#101216'; mm.fillRect(0, 0, 90, 16); if (b) { const w = v => clamp((20 * Math.log10(Math.max(v, 1e-5)) + 60) / 60, 0, 1) * 90; mm.fillStyle = b.peak > .9 ? '#ff6b6b' : '#7bd88f'; mm.fillRect(0, 2, w(b.peak), 5); mm.fillStyle = '#5aa'; mm.fillRect(0, 9, w(b.rms), 5); } }
window.addEventListener('keydown', e => {
  const t = e.target, inField = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT');
  if (e.ctrlKey && e.key === 's') { e.preventDefault(); saveFile(); } else if (e.ctrlKey && e.key === 'o') { e.preventDefault(); $('#fileOpen').click(); } else if (e.ctrlKey && e.key === 'f') { e.preventDefault(); $('#tq').focus(); }
  else if (e.key === 'Escape' && !inField) { D.stopAll(.1); } else if (!inField && e.key === ' ') { e.preventDefault(); const k = sel.kind; if (k === 'sounds' || k === 'containers' || k === 'events') audition(sel.name); }
  else if (!inField && e.key === 'Delete' && sel.kind !== 'settings') { if (sel.kind === 'walls') { P.studio.walls.splice(+sel.name, 1); sel = { kind: 'settings', name: '' }; changed(true); renderEditor(); } else doDelete(sel.kind, sel.name); }
  else if (!inField && e.key === '1') setCenter('editor'); else if (!inField && e.key === '2') setCenter('mixer'); else if (!inField && e.key === '3') setCenter('space');
});
document.addEventListener('pointerdown', () => { if (!audioOn) ensureAudio().catch(() => { }); }, { once: true });
let last = performance.now(), frame = 0;
function loop(now) {
  const dt = Math.min(.1, (now - last) / 1000); last = now; frame++;
  if (audioOn) {
    pushListener(); for (const [id, e] of Object.entries(P.emitters)) if (e.follow === 'listener') D.moveEmitter(id, P.studio.listener.x, 0, P.studio.listener.z, dt);
    D.tick(dt);
  }
  if (curCenter === 'mixer') drawMeters(); if (curCenter === 'space') drawSpace(); if (audioOn) drawMaster();
  if (frame % 6 === 0) { updLinkPill(); if (curBottom === 'profiler') renderProfiler(); refreshAudButtons(); if (curveEd.live) curveEd.live.forEach(c => c.isConnected ? c.redraw() : curveEd.live.delete(c)); }
  requestAnimationFrame(loop);
}

/* ---------------------------------------------------------------- boot */
async function boot() {
  buildSpace(); openLink(); let proj = null;
  try { const s = localStorage.getItem(LS); if (s) proj = JSON.parse(s); } catch (e) { }
  if (!proj) { try { proj = await (await fetch('default_project.json')).json(); } catch (e) { proj = D.blankProject(); log('default_project.json not found: starting empty', 'e'); } }
  P = D.loadProject(proj); setProject(P, true); $('#status').textContent = 'loaded'; setBottom('transport'); requestAnimationFrame(loop);
  window.__studio = { D, get P() { return P; }, select, audition, importFiles, postEvent, setProject, setCenter, setBottom, ensureAudio, spaceView: view };
}
boot();
})();
