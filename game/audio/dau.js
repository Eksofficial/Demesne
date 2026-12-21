/* Demesne Audio (DAU) - a small Wwise-style audio middleware on pure Web Audio. No dependencies, no build step.
   Runtime: buses, synth/file sources, events, containers, 3D emitters, reverb zones, occlusion, RTPCs, states, switches,
   voice management, live link to the authoring studio.  See README.md.  */
(function (root) {
'use strict';
const DAU = root.DAU = { version: '1.0.0' };
// asset urls in the project are relative to this file (audio/), so the game page and the studio both find audio/samples/*
const DAU_BASE = (document.currentScript && document.currentScript.src) || (location.href.replace(/[^/]*$/, '') + 'audio/dau.js');

/* ------------------------------------------------------------------ helpers */
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const db2lin = d => Math.pow(10, d / 20);
const lin2db = l => 20 * Math.log10(Math.max(l, 1e-6));
const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const isNum = x => typeof x === 'number' && isFinite(x);
const deep = o => JSON.parse(JSON.stringify(o));
// random-able value: number | [lo,hi] | {choice:[..]} | '$param'
function R(v, p) {
  if (v == null || typeof v === 'number') return v;
  if (typeof v === 'string') { if (v[0] === '$') { const x = p && p[v.slice(1)]; return x == null ? 0.5 : +x; } return v; }
  if (Array.isArray(v)) return rnd(+R(v[0], p), +R(v[1], p));
  if (v.choice) return R(v.choice[Math.floor(Math.random() * v.choice.length)], p);
  if (v.base !== undefined) return R(v.base, p) * R(v.mul != null ? v.mul : 1, p);
  return v;
}
const rint = (v, p) => { if (Array.isArray(v)) return Math.floor(rnd(+R(v[0], p), +R(v[1], p) + 1)); return Math.round(R(v, p)); };
const smooth01 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function evalPts(pts, x) {
  if (!pts || !pts.length) return 0;
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const a = pts[i - 1], b = pts[i], d = b[0] - a[0]; return d <= 0 ? b[1] : lerp(a[1], b[1], (x - a[0]) / d); }
  return pts[pts.length - 1][1];
}
DAU.evalCurve = evalPts;
function attGain(att, d) {
  att = att || {}; const mn = att.min != null ? att.min : 1, mx = att.max != null ? att.max : 100;
  if (d <= mn) return 1; if (d >= mx) return 0; let g;
  const t = (d - mn) / Math.max(1e-6, mx - mn);
  switch (att.curve) {
    case 'linear': g = 1 - t; break;
    case 'log': g = Math.pow(10, -3 * t); break;           // -60 dB at max distance
    case 'custom': g = evalPts(att.points, t); break;      // x = 0..1 between min and max
    default: g = mn / (mn + (att.rolloff != null ? att.rolloff : 1) * (d - mn));
  }
  const fs = mx * 0.9; if (d > fs) g *= (mx - d) / (mx - fs);
  return clamp(g, 0, 1);
}
DAU.attenuation = attGain;

/* ------------------------------------------------------------------ state */
const S = DAU._S = {
  ctx: null, project: null, rev: 0, time: 0, nextId: 1, buses: {}, emitters: {}, voices: [], insts: [], timers: [],
  rtpc: {}, rtpcCur: {}, switches: {}, states: {}, snapshot: null, assets: {}, assetState: {}, bufs: {}, rt: {},
  listener: { x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: -1, ux: 0, uy: 1, uz: 0, vx: 0, vy: 0, vz: 0, rx: 1, ry: 0, rz: 0 },
  zoneW: {}, zoneTarget: {}, occProvider: null, occAcc: 0, role: 'local', linkAcc: 0, peerSeen: -99, stats: {}, userGain: {}, muteAll: false,
  settings: { maxVoices: 64, occlusionRate: 10, speedOfSound: 343, meters: true, occ: { lpf: 600, volDb: -18, sendCut: 0.9, obsLpf: 1800, obsDb: -6 } }
};
DAU.settings = S.settings;
const nowT = () => S.ctx ? S.ctx.currentTime : 0;

/* ------------------------------------------------------------------ project */
const BLANK = () => ({
  format: 'demesne-audio', version: 1, name: 'Untitled', assets: {}, settings: { maxVoices: 64, occlusionRate: 10, defaultZone: { reverb: 'forest', send: 0.12 } },
  buses: { master: { type: 'bus', volume: 0, parent: null }, sfx: { type: 'bus', volume: 0, parent: 'master', zoneSend: true }, ambience: { type: 'bus', volume: 0, parent: 'master' },
    music: { type: 'bus', volume: 0, parent: 'master' }, voice: { type: 'bus', volume: 0, parent: 'master', zoneSend: true }, ui: { type: 'bus', volume: 0, parent: 'master' } },
  rtpcs: {}, states: {}, switches: {}, sounds: {}, containers: {}, events: {}, emitters: {}, zones: {}, tunes: {}, snapshots: {}, studio: { walls: [], listener: { x: 0, z: 0, yaw: 0 } }
});
DAU.blankProject = BLANK;
function normalizeProject(p) {
  const b = BLANK(); p = p || {};
  for (const k in b) if (p[k] == null) p[k] = b[k];
  p.settings = Object.assign({}, b.settings, p.settings);
  if (!p.buses.master) p.buses.master = b.buses.master;
  for (const n in p.events) { const e = p.events[n]; if (!e.actions) e.actions = e.target ? [{ type: 'play', target: e.target }] : []; }
  return p;
}
DAU.loadProject = function (json, opts) {
  opts = opts || {};
  const p = normalizeProject(typeof json === 'string' ? JSON.parse(json) : json);
  S.project = p; S.rev++;
  Object.assign(S.settings, { maxVoices: p.settings.maxVoices || 64, occlusionRate: p.settings.occlusionRate || 10 });
  for (const k in p.rtpcs) if (S.rtpc[k] == null) { S.rtpc[k] = p.rtpcs[k].default != null ? p.rtpcs[k].default : 0; S.rtpcCur[k] = S.rtpc[k]; }
  for (const g in p.states) if (S.states[g] == null) S.states[g] = p.states[g].default || Object.keys(p.states[g].values || {})[0];
  for (const g in p.switches) if (S.switches[g] == null) S.switches[g] = p.switches[g].default || (p.switches[g].values || [])[0];
  if (S.ctx) { syncBuses(); }
  DAU.loadAssets();
  S.dirtyBus = true;
  return p;
};
DAU.getProject = () => S.project;
DAU.newProject = () => DAU.loadProject(BLANK());
DAU.touch = function () { S.rev++; if (S.ctx) syncBuses(); S.dirtyBus = true; };   // call after mutating the project object in place
DAU.exportProject = () => JSON.stringify(S.project, null, 1);
const P = () => S.project || (S.project = normalizeProject({}));

/* ------------------------------------------------------------------ audio graph / init */
const NOISE = { white: [3, 'white'], brown: [4, 'brown'], crackle: [3.7, 'crackle'], pink: [3, 'pink'] };
function mkNoise(ctx, sec, kind) {
  const sr = ctx.sampleRate, n = Math.floor(sr * sec), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); let last = 0, b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'brown') { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
    else if (kind === 'pink') { b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * .1848) * .25; }
    else d[i] = w;
  }
  if (kind === 'crackle') {
    for (let i = 0; i < n; i++) d[i] *= .04;
    for (let k = 0; k < sec * 26; k++) { const p = Math.floor(Math.random() * n), L = Math.floor(sr * (.002 + Math.random() * .012)), a = .3 + Math.random() * .7; for (let j = 0; j < L && p + j < n; j++) d[p + j] += (Math.random() * 2 - 1) * a * Math.pow(1 - j / L, 2); }
  }
  const f = Math.floor(sr * .05); for (let i = 0; i < f; i++) { const t = i / f; d[i] *= t; d[n - 1 - i] *= t; }
  return b;
}
DAU.init = function (opts) {
  opts = opts || {};
  if (S.ctx) { return S.ctx.state === 'suspended' && S.ctx.resume && !(root.OfflineAudioContext && S.ctx instanceof root.OfflineAudioContext) ? S.ctx.resume() : Promise.resolve(); }
  const AC = root.AudioContext || root.webkitAudioContext; if (!AC && !opts.ctx) return Promise.resolve(null);
  const ctx = S.ctx = opts.ctx || new AC({ latencyHint: 'interactive' });
  for (const k in NOISE) S.bufs[k] = mkNoise(ctx, NOISE[k][0], NOISE[k][1]);
  S.master = null; S.buses = {}; syncBuses(); DAU.loadAssets();
  if (opts.link !== false && /[?&]studio=1/.test(root.location ? root.location.search : '')) DAU.connect({ role: 'game' });
  return opts.ctx ? Promise.resolve(ctx) : ctx.resume();
};
Object.defineProperty(DAU, 'ctx', { get: () => S.ctx });
DAU.resume = () => S.ctx && S.ctx.resume && S.ctx.resume();

/* ---- reverb impulse responses ---- */
const REVERB_PRESETS = {
  none: { decay: .1, predelay: 0, damping: .5, wet: 0, echoes: 0 },
  room: { decay: .7, predelay: .008, damping: .5, wet: 1, echoes: 5 },
  hall: { decay: 2.6, predelay: .02, damping: .35, wet: 1, echoes: 0 },
  cave: { decay: 3.2, predelay: .035, damping: .5, wet: 1, echoes: 4 },
  forest: { decay: 1.3, predelay: .045, damping: .8, wet: 1, echoes: 3 }
};
DAU.reverbPresets = REVERB_PRESETS;
function makeIR(ctx, o) {
  const sr = ctx.sampleRate, len = clamp(o.decay * 1.05, .08, 9), n = Math.max(64, Math.floor(sr * len)), buf = ctx.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch); let y = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr, env = Math.exp(-6.9 * t / o.decay), a = 1 - o.damping * (0.25 + 0.74 * Math.min(1, t / (o.decay * .7)));
      const x = (Math.random() * 2 - 1) * env; y += a * (x - y); d[i] = y * (1 + 1.5 * Math.exp(-t * 40));
    }
    for (let k = 0; k < (o.echoes || 0); k++) { const t = (.06 + k * (.07 + Math.random() * .06)) * (o.decay > 1.5 ? 1.6 : 1), i = Math.floor(t * sr); if (i < n) for (let j = 0; j < 40 && i + j < n; j++) d[i + j] += (ch ? -1 : 1) * (Math.random() * 2 - 1) * .9 * Math.exp(-t * 2.2) * (1 - j / 40); }
  }
  return buf;
}
function revParams(def) { const pr = REVERB_PRESETS[def.preset] || REVERB_PRESETS.room; return { decay: def.decay != null ? def.decay : pr.decay, predelay: def.predelay != null ? def.predelay : pr.predelay, damping: def.damping != null ? def.damping : pr.damping, wet: def.wet != null ? def.wet : pr.wet, echoes: pr.echoes }; }

/* ---- buses ---- */
function mkBus(name, def) {
  const ctx = S.ctx, b = { name, def, in: ctx.createGain(), lp: ctx.createBiquadFilter(), an: ctx.createAnalyser(), sends: {}, cur: { g: 1, f: 20000 }, duckEnv: 0, peak: 0, rms: 0, sig: '' };
  b.lp.type = 'lowpass'; b.lp.frequency.value = 20000; b.an.fftSize = 512; b.td = new Float32Array(512);
  if (def.type === 'reverb') {
    b.pre = ctx.createDelay(1); b.damp = ctx.createBiquadFilter(); b.damp.type = 'lowpass'; b.damp.frequency.value = 20000; b.conv = ctx.createConvolver(); b.wet = ctx.createGain();
    b.in.connect(b.pre); b.pre.connect(b.damp); b.damp.connect(b.conv); b.conv.connect(b.wet); b.wet.connect(b.lp);
  } else b.in.connect(b.lp);
  b.lp.connect(b.an);
  return b;
}
function syncBuses() {
  const ctx = S.ctx, p = P();
  for (const name in p.buses) {
    const def = p.buses[name]; let b = S.buses[name];
    if (!b) { b = S.buses[name] = mkBus(name, def); }
    b.def = def;
    if (def.type === 'reverb') {
      const rp = revParams(def), sig = JSON.stringify(rp);
      if (b.sig !== sig) { b.sig = sig; b.conv.buffer = makeIR(ctx, rp); b.pre.delayTime.value = rp.predelay; b.damp.frequency.value = 20000; b.wet.gain.value = rp.wet; }
    }
  }
  // routing
  for (const name in S.buses) {
    const b = S.buses[name], def = p.buses[name]; if (!def) continue;
    const parent = name === 'master' ? null : (def.parent && S.buses[def.parent] ? def.parent : 'master');
    if (b.parentName !== parent) {
      if (b.parentName !== undefined) { b.lp.disconnect(); b.lp.connect(b.an); for (const r in b.sends) b.lp.connect(b.sends[r]); }
      b.parentName = parent;
      if (name === 'master') {
        if (!S.master) { const comp = ctx.createDynamicsCompressor(); S.master = { comp }; b.lp.connect(comp); comp.connect(ctx.destination); }
      } else b.lp.connect(S.buses[parent].in);
    }
    // aux sends from this bus (e.g. music -> hall)
    const sends = def.sends || {};
    for (const r in sends) { if (!S.buses[r]) continue; let g = b.sends[r]; if (!g) { g = b.sends[r] = ctx.createGain(); g.gain.value = 0; b.lp.connect(g); g.connect(S.buses[r].in); } g._base = sends[r]; }
    for (const r in b.sends) if (!(r in sends)) b.sends[r]._base = 0;
  }
  S.dirtyBus = true;
}
function stateEffect(busName) {
  const p = P(); let vol = 0, lpf = 20000, sendMul = {}, tc = 0.3, any = false;
  const apply = (fx, t) => { if (!fx) return; const e = fx[busName] || (fx.buses && fx.buses[busName]); if (!e) return; any = true; vol += e.vol || 0; if (e.lpf) lpf = Math.min(lpf, e.lpf); if (e.send) for (const r in e.send) sendMul[r] = (sendMul[r] == null ? 1 : sendMul[r]) * e.send[r]; tc = Math.max(tc, (t || 0) / 3); };
  for (const g in S.states) { const gd = p.states[g]; if (!gd || !gd.values) continue; const v = gd.values[S.states[g]]; if (v) apply(v.buses ? v : { buses: v }, gd.transition != null ? gd.transition : 1); }
  if (S.snapshot && p.snapshots[S.snapshot]) apply(p.snapshots[S.snapshot], p.snapshots[S.snapshot].time);
  return { vol, lpf, sendMul, tc };
}
function anySolo() { for (const n in S.buses) if (S.buses[n].def.solo) return true; return false; }
function busAncestorSolo(b) { let x = b; while (x) { if (x.def.solo) return true; x = x.parentName ? S.buses[x.parentName] : null; } return false; }
function applyBuses(dt) {
  const now = nowT(), solo = anySolo();
  for (const name in S.buses) {
    const b = S.buses[name], def = b.def, se = stateEffect(name), isRev = def.type === 'reverb';
    let g = db2lin((def.volume || 0) + se.vol) * (S.userGain[name] != null ? S.userGain[name] : 1);
    if (def.mute || (solo && !isRev && name !== 'master' && !busAncestorSolo(b))) g = 0;
    if (S.muteAll && name === 'master') g = 0;
    // ducking
    if (def.duck && def.duck.by) {
      let lvl = -120; for (const s of [].concat(def.duck.by)) { const sb = S.buses[s]; if (sb) lvl = Math.max(lvl, lin2db(sb.rms)); }
      const tgt = lvl > (def.duck.threshold != null ? def.duck.threshold : -50) ? 1 : 0, tcd = tgt > b.duckEnv ? (def.duck.attack || .05) : (def.duck.release || .6);
      b.duckEnv += (tgt - b.duckEnv) * (1 - Math.exp(-dt / Math.max(.005, tcd)));
      g *= db2lin((def.duck.amount != null ? def.duck.amount : -6) * b.duckEnv);
    }
    // bus RTPC mappings
    if (def.rtpc) for (const m of def.rtpc) { const v = rtpcValue(m.rtpc, null), y = evalPts(m.points, v); if (m.target === 'volume') g *= db2lin(y); else if (m.target === 'gain') g *= y; }
    let f = Math.min(def.lowpass || 20000, se.lpf);
    if (def.rtpc) for (const m of def.rtpc) if (m.target === 'lowpass') f = Math.min(f, evalPts(m.points, rtpcValue(m.rtpc, null)));
    const tc = Math.max(.02, se.tc);
    if (Math.abs(g - b.cur.g) > 1e-5 * (1 + b.cur.g) || b.cur.tc !== tc) { b.in.gain.setTargetAtTime(g, now, tc / 1); b.cur.g = g; }
    if (Math.abs(f - b.cur.f) > 1) { b.lp.frequency.setTargetAtTime(f, now, tc); b.cur.f = f; }
    b.cur.tc = tc;
    for (const r in b.sends) { const sg = b.sends[r], v = (sg._base || 0) * (se.sendMul[r] != null ? se.sendMul[r] : 1); if (sg._cur !== v) { sg.gain.setTargetAtTime(v, now, tc); sg._cur = v; } }
    if (isRev && def.damp != null) { /* reserved */ }
  }
}
function readMeters() {
  for (const name in S.buses) {
    const b = S.buses[name]; b.an.getFloatTimeDomainData(b.td); let pk = 0, sum = 0; for (let i = 0; i < 512; i++) { const x = b.td[i], a = Math.abs(x); if (a > pk) pk = a; sum += x * x; }
    b.peak = pk; b.rms = Math.sqrt(sum / 512); b.hold = Math.max(pk, (b.hold || 0) * .94);
  }
}
DAU.setBusUserGain = (name, lin) => { S.userGain[name] = lin; S.dirtyBus = true; };
DAU.setBusVolume = (name, db) => { const b = P().buses[name]; if (b) { b.volume = db; S.dirtyBus = true; } };
DAU.setBusMute = (name, m) => { const b = P().buses[name]; if (b) { b.mute = !!m; S.dirtyBus = true; } };
DAU.setBusSolo = (name, m) => { const b = P().buses[name]; if (b) { b.solo = !!m; S.dirtyBus = true; } };
DAU.setBusSend = (name, rev, lin) => { const b = P().buses[name]; if (b) { (b.sends = b.sends || {})[rev] = lin; syncBuses(); } };
DAU.setMasterMute = m => { S.muteAll = !!m; S.dirtyBus = true; };
DAU.getBus = n => S.buses[n];

/* ------------------------------------------------------------------ assets (URL + IndexedDB) */
const IDB = {
  db: null,
  open() { if (IDB.p) return IDB.p; IDB.p = new Promise((res, rej) => { if (!root.indexedDB) return rej(new Error('no indexedDB')); const r = indexedDB.open('dau-assets', 1); r.onupgradeneeded = () => r.result.createObjectStore('assets', { keyPath: 'name' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); return IDB.p; },
  async get(name) { const db = await IDB.open(); return new Promise((res, rej) => { const q = db.transaction('assets').objectStore('assets').get(name); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); },
  async put(rec) { const db = await IDB.open(); return new Promise((res, rej) => { const q = db.transaction('assets', 'readwrite').objectStore('assets').put(rec); q.onsuccess = () => res(); q.onerror = () => rej(q.error); }); },
  async del(name) { const db = await IDB.open(); return new Promise((res, rej) => { const q = db.transaction('assets', 'readwrite').objectStore('assets').delete(name); q.onsuccess = () => res(); q.onerror = () => rej(q.error); }); },
  async all() { const db = await IDB.open(); return new Promise((res, rej) => { const q = db.transaction('assets').objectStore('assets').getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
};
DAU.idb = IDB;
const _inflight = {};
DAU.loadAsset = function (name, force) {
  if (!S.ctx) return Promise.resolve(null);
  if (S.assets[name] && !force) return Promise.resolve(S.assets[name]);
  if (S.assetState[name] === 'loading' && _inflight[name]) return _inflight[name];       // a second caller waits for the same decode instead of getting nothing
  return _inflight[name] = loadAssetNow(name).finally(() => { delete _inflight[name]; });
};
/* Long loops and music are streamed through <audio> elements instead of being decoded whole: a decoded
   2-minute stereo loop holds about 45 MB of memory, and the game has nine of them (about 370 MB together).
   An asset streams when its meta says stream:true, or its url looks like a loop or music file (*_loop.ogg, music_*.ogg).
   The studio keeps decoding everything, because it draws waveforms. */
const STREAM_RE = /(?:_loop|(?:^|\/)music_)[^\/]*\.(?:ogg|oga|mp3|m4a|opus|webm)$/i;
S.streamOK = !!(root.Audio && !/studio\.html/i.test(root.location ? root.location.pathname : ''));
DAU.setStreaming = on => { S.streamOK = !!on && !!root.Audio; };
const wantsStream = meta => S.streamOK && meta && meta.url && !meta.idb && (meta.stream === true || (meta.stream !== false && STREAM_RE.test(meta.url)));
function streamMeta(url) {
  return new Promise(res => {
    const a = new root.Audio(); let done = false;
    const fin = v => { if (done) return; done = true; a.onloadedmetadata = a.onerror = null; try { a.removeAttribute('src'); a.load(); } catch (e) { } res(v); };
    a.preload = 'metadata'; a.onloadedmetadata = () => fin(a.duration); a.onerror = () => fin(null); setTimeout(() => fin(null), 15000); a.src = url;
  });
}
// a small pool of <audio> elements, each wired once into the audio graph (an element can only ever have one source node)
const SPOOL = [];
const SILENT = 'data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
function streamEl() {
  let e = SPOOL.find(x => !x.busy);
  if (!e) { if (SPOOL.length >= 12 || !S.ctx || !S.ctx.createMediaElementSource) return null; const el = new root.Audio(); el.preload = 'auto'; let node = null; try { node = S.ctx.createMediaElementSource(el); } catch (x) { return null; } e = { el, node, busy: false, primed: false }; SPOOL.push(e); }
  e.busy = true; return e;
}
const PENDING = new Set();
// phones only let an <audio> element start from inside a tap or key press, so the pool is unlocked on the first one
function unlockStreams() {
  for (let i = SPOOL.length; i < 8; i++) { const e = streamEl(); if (!e) break; e.busy = false; }
  for (const e of SPOOL) { if (e.primed || e.busy) continue; e.primed = true; try { e.el.src = SILENT; const p = e.el.play(); if (p && p.then) p.then(() => { if (!e.busy) e.el.pause(); }, () => { e.primed = false; }); else e.el.pause(); } catch (x) { e.primed = false; } }
  for (const w of PENDING) { try { const p = w._e.el.play(); if (p && p.then) p.then(() => PENDING.delete(w), () => { }); else PENDING.delete(w); } catch (x) { } }
}
if (root.addEventListener) for (const ev of ['pointerdown', 'keydown', 'touchend']) root.addEventListener(ev, () => { if (S.ctx) unlockStreams(); }, true);
function streamSource(v, buf, s, d, offset) {
  const e = streamEl(); if (!e) return null; const el = e.el, loop = d.loop === true;
  el.loop = loop; if (el.src !== buf.url) el.src = buf.url;
  const dur = buf.duration || 1, tS = clamp(s.start || 0, 0, dur); let off = tS + (v.startOff || 0) + offset; if (loop) off = off % Math.max(.01, dur); else off = Math.min(off, dur - .005);
  try { if (el.readyState >= 1) el.currentTime = off; else el.addEventListener('loadedmetadata', () => { try { el.currentTime = off; } catch (x) { } }, { once: true }); } catch (x) { }
  try { el.preservesPitch = false; el.mozPreservesPitch = false; el.webkitPreservesPitch = false; } catch (x) { }
  e.node.connect(v.fadeG);
  let cents = 0; const rate = () => { try { el.playbackRate = clamp(Math.pow(2, cents / 1200), .25, 4); } catch (x) { } };
  const detune = { get value() { return cents; }, set value(c) { cents = c; rate(); }, cancelScheduledValues() { }, setValueAtTime(c) { this.value = c; }, setTargetAtTime(c) { this.value = c; }, linearRampToValueAtTime(c) { this.value = c; }, exponentialRampToValueAtTime(c) { this.value = c; } };
  const w = { _e: e, onended: null, done: false, detune,
    _end(fire) { if (this.done) return; this.done = true; clearTimeout(this._t); PENDING.delete(this); try { el.pause(); } catch (x) { } el.onended = null; try { e.node.disconnect(); } catch (x) { } e.busy = false; const f = this.onended; this.onended = null; if (fire && f) f(); },
    stop(when) { if (this.done) return; clearTimeout(this._t); const ms = Math.max(0, ((when == null ? nowT() : when) - nowT()) * 1000); this._t = setTimeout(() => this._end(true), ms); },
    disconnect() { this._end(false); } };
  el.onended = () => w._end(true);
  try { const p = el.play(); if (p && p.catch) p.catch(() => PENDING.add(w)); } catch (x) { PENDING.add(w); }
  return { w, loop, off, dur };
}
async function loadAssetNow(name) {
  S.assetState[name] = 'loading';
  try {
    const meta = (P().assets || {})[name] || {}; let bytes = null;
    if (wantsStream(meta)) {
      const url = new URL(meta.url, DAU_BASE).href, dur = await streamMeta(url);
      if (dur && isFinite(dur)) { S.assets[name] = { isStream: true, url, duration: dur, numberOfChannels: meta.channels || 2, sampleRate: S.ctx.sampleRate }; S.assetState[name] = 'ok'; S.rev++; return S.assets[name]; }
      // the browser could not read it as a stream: decode it as before
    }
    if (meta.idb || !meta.url) { try { const rec = await IDB.get(name); if (rec) bytes = rec.bytes.slice(0); } catch (e) { } }
    if (!bytes && meta.url) { const r = await fetch(new URL(meta.url, DAU_BASE).href); if (!r.ok) throw new Error('HTTP ' + r.status); bytes = await r.arrayBuffer(); }
    if (!bytes) throw new Error('not found');
    const buf = await new Promise((res, rej) => { const pr = S.ctx.decodeAudioData(bytes, res, rej); if (pr && pr.catch) pr.catch(rej); });
    S.assets[name] = buf; S.assetState[name] = 'ok'; S.rev++; return buf;
  } catch (e) { S.assetState[name] = 'missing'; return null; }
}
DAU.loadAssets = function () { if (!S.ctx) return Promise.resolve(); const names = new Set(Object.keys(P().assets || {})); return Promise.all([...names].map(n => DAU.loadAsset(n))); };
DAU.importAudio = async function (file, name) {
  name = name || file.name.replace(/\.[^.]+$/, '').replace(/[^\w\- ]/g, '_');
  const bytes = await file.arrayBuffer();
  await IDB.put({ name, mime: file.type, bytes, size: bytes.byteLength, added: Date.now() });
  const p = P(); p.assets[name] = { idb: true, mime: file.type, size: bytes.byteLength };
  if (!S.ctx) await DAU.init();
  delete S.assets[name]; S.assetState[name] = null;
  const buf = await DAU.loadAsset(name, true); if (buf) { p.assets[name].duration = buf.duration; p.assets[name].channels = buf.numberOfChannels; p.assets[name].sampleRate = buf.sampleRate; }
  return { name, buffer: buf };
};
DAU.getAssetBuffer = n => (S.assets[n] && !S.assets[n].isStream) ? S.assets[n] : null;
DAU.isStreamed = n => !!(S.assets[n] && S.assets[n].isStream);
DAU.assetStatus = n => S.assetState[n] || 'unloaded';

/* ------------------------------------------------------------------ RTPC / switch / state */
function rtpcValue(name, em) { if (em && em.rtpc && em.rtpc[name] != null) return em.rtpc[name]; const v = S.rtpcCur[name]; return v == null ? ((P().rtpcs[name] || {}).default || 0) : v; }
DAU.setRTPC = function (name, value, emitter, smooth) {
  const em = typeof emitter === 'string' ? S.emitters[emitter] : emitter;
  if (em) { (em.rtpc = em.rtpc || {})[name] = value; return; }
  S.rtpc[name] = value; const d = P().rtpcs[name]; if (!(smooth || (d && d.smooth))) S.rtpcCur[name] = value; else if (smooth) S.rtpcTc = S.rtpcTc || {}, S.rtpcTc[name] = smooth;
};
DAU.getRTPC = (name, emitter) => rtpcValue(name, typeof emitter === 'string' ? S.emitters[emitter] : emitter);
DAU.setSwitch = function (group, value, emitter) { const em = typeof emitter === 'string' ? S.emitters[emitter] : emitter; if (em) (em.switches = em.switches || {})[group] = value; else S.switches[group] = value; };
DAU.getSwitch = function (group, emitter) { const em = typeof emitter === 'string' ? S.emitters[emitter] : emitter; if (em && em.switches && em.switches[group] != null) return em.switches[group]; return S.switches[group] != null ? S.switches[group] : (P().switches[group] || {}).default; };
DAU.setState = function (group, value) { if (S.states[group] === value) return; S.states[group] = value; S.dirtyBus = true; };
DAU.getState = g => S.states[g];
DAU.setSnapshot = function (name) { S.snapshot = name || null; S.dirtyBus = true; };

/* ------------------------------------------------------------------ emitters */
DAU.registerEmitter = function (id, o) {
  o = o || {}; let em = S.emitters[id];
  if (!em) em = S.emitters[id] = { id, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, occ: 0, obs: 0, occT: 0, obsT: 0, occNext: 0, switches: {}, rtpc: {}, zoneW: {}, zoneNext: 0 };
  Object.assign(em, o); em.id = id; em._px = em.x; em._py = em.y; em._pz = em.z; return em;
};
DAU.moveEmitter = function (id, x, y, z, dt) {
  const em = typeof id === 'string' ? S.emitters[id] : id; if (!em) return null;
  if (isNum(x) && typeof x === 'object') { const o = x; x = o.x; y = o.y; z = o.z; }
  dt = dt || S.lastDt || 1 / 60; const k = 1 - Math.exp(-dt * 10);
  em.vx = lerp(em.vx, (x - em.x) / dt, k); em.vy = lerp(em.vy, (y - em.y) / dt, k); em.vz = lerp(em.vz, (z - em.z) / dt, k);
  em.x = x; em.y = y; em.z = z; return em;
};
DAU.removeEmitter = function (id, fade) { const em = S.emitters[id]; if (!em) return; for (const i of S.insts.slice()) if (i.em === em) stopInst(i, fade != null ? fade : .1); delete S.emitters[id]; };
DAU.getEmitter = id => S.emitters[id];
DAU.emitters = () => S.emitters;
DAU.setListener = function (x, y, z, fx, fy, fz, ux, uy, uz) {
  if (typeof x === 'object') { const o = x; x = o.x; y = o.y; z = o.z; fx = o.fx; fy = o.fy; fz = o.fz; ux = o.ux; uy = o.uy; uz = o.uz; }
  const L = S.listener; L.x = x; L.y = y; L.z = z;
  if (fx != null) { L.fx = fx; L.fy = fy; L.fz = fz; } if (ux != null) { L.ux = ux; L.uy = uy; L.uz = uz; }
  const f = [L.fx, L.fy, L.fz], u = [L.ux, L.uy, L.uz];
  let rx = f[1] * u[2] - f[2] * u[1], ry = f[2] * u[0] - f[0] * u[2], rz = f[0] * u[1] - f[1] * u[0]; const m = Math.hypot(rx, ry, rz) || 1; L.rx = rx / m; L.ry = ry / m; L.rz = rz / m;
};
DAU.getListener = () => S.listener;
function spawnEphemeral(pos, parent) {  // a short-lived emitter for one-shots posted at a bare position

  const em = { id: '~' + (S.nextId++), temp: true, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, occ: 0, obs: 0, occT: 0, obsT: 0, occNext: 0, switches: parent ? parent.switches : {}, rtpc: parent ? parent.rtpc : {}, zoneW: {}, zoneNext: 0, twoD: !pos, _fresh: true };
  if (pos) { em.x = pos.x; em.y = pos.y || 0; em.z = pos.z; if (parent) { em.occT = parent.occT; em.obsT = parent.obsT; em.occ = parent.occ; em.obs = parent.obs; } computeZones(em.x, em.y, em.z, em.zoneW); if (S.occProvider) try { const r = S.occProvider({ x: em.x, y: em.y, z: em.z }, { x: S.listener.x, y: S.listener.y, z: S.listener.z }, em) || {}; em.occT = em.occ = clamp(r.occlusion || 0, 0, 1); em.obsT = em.obs = clamp(r.obstruction || 0, 0, 1); } catch (e) { } }
  return em;
}

/* ------------------------------------------------------------------ zones */
function zoneWeight(z, x, y, zz) {
  const f = Math.max(.01, z.fade != null ? z.fade : 1); let sd;
  if (z.shape === 'box') { const dx = Math.abs(x - z.x) - (z.w || 5), dz = Math.abs(zz - z.z) - (z.d || 5), dy = z.h != null ? Math.abs(y - (z.y || 0)) - z.h : -1e9; sd = Math.max(dx, dz, dy); }
  else { const dd = Math.hypot(x - z.x, (y - (z.y || 0)) * (z.flat ? 0 : 1), zz - z.z); sd = dd - (z.r || 5); }
  return clamp(-sd / f, 0, 1);
}
function computeZones(x, y, z, out) {
  const p = P(), zs = Object.values(p.zones || {}).map(zd => ({ zd, w: zoneWeight(zd, x, y, z) })).filter(o => o.w > 0).sort((a, b) => (b.zd.priority || 0) - (a.zd.priority || 0));
  let rem = 1; for (const k in out) delete out[k]; let top = null;
  for (const o of zs) { if (rem <= 0) break; const take = Math.min(rem, o.w); if (!top) top = o.zd; rem -= take; if (o.zd.reverb) out[o.zd.reverb] = (out[o.zd.reverb] || 0) + take * (o.zd.send != null ? o.zd.send : 1); }
  const dz = p.settings.defaultZone; if (rem > 0 && dz && dz.reverb) out[dz.reverb] = (out[dz.reverb] || 0) + rem * (dz.send != null ? dz.send : .1);
  return top;
}
DAU.zoneAt = function (x, y, z) { const o = {}; const top = computeZones(x, y, z, o); return { zone: top, weights: o }; };

/* ------------------------------------------------------------------ occlusion */
DAU.setOcclusionProvider = fn => { S.occProvider = fn; };
function segBox(x0, z0, x1, z1, b) {  // 2D segment vs aabb
  let t0 = 0, t1 = 1; const dx = x1 - x0, dz = z1 - z0;
  for (const [p, q] of [[-dx, x0 - b.x1], [dx, b.x2 - x0], [-dz, z0 - b.z1], [dz, b.z2 - z0]]) { if (p === 0) { if (q < 0) return false; } else { const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } } }
  return true;
}
DAU.boxProvider = function (walls) {   // walls: [{x1,z1,x2,z2,occlusion:0..1,obstruction:0..1, y1?,y2?}] (live array reference)
  return (ep, lp) => {
    let ko = 1, kb = 1;
    for (const w of walls()) { const b = { x1: Math.min(w.x1, w.x2), x2: Math.max(w.x1, w.x2), z1: Math.min(w.z1, w.z2), z2: Math.max(w.z1, w.z2) }; if (segBox(ep.x, ep.z, lp.x, lp.z, b)) { ko *= 1 - (w.occlusion != null ? w.occlusion : .8); kb *= 1 - (w.obstruction || 0); } }
    return { occlusion: 1 - ko, obstruction: 1 - kb };
  };
};
DAU.useStudioWalls = () => DAU.setOcclusionProvider(DAU.boxProvider(() => (P().studio && P().studio.walls) || []));
function updateOcclusion(dt) {
  S.occAcc += dt; const period = 1 / Math.max(1, S.settings.occlusionRate);
  const need = {}; for (const v of S.voices) if (v.em && v.spatial) need[v.em.id] = v.em;
  for (const id in need) {
    const em = need[id];
    if (S.occProvider && S.time >= em.occNext) {
      em.occNext = S.time + period * (0.8 + Math.random() * .4);
      try { const r = S.occProvider({ x: em.x, y: em.y, z: em.z }, { x: S.listener.x, y: S.listener.y, z: S.listener.z }, em) || {}; em.occT = clamp(r.occlusion || 0, 0, 1); em.obsT = clamp(r.obstruction || 0, 0, 1); } catch (e) { em.occT = em.obsT = 0; }
    } else if (!S.occProvider) { em.occT = em.obsT = 0; }
    const k = em._fresh ? 1 : 1 - Math.exp(-dt * 8); em.occ = lerp(em.occ, em.occT, k); em.obs = lerp(em.obs, em.obsT, k);
    if (S.time >= em.zoneNext) { em.zoneNext = S.time + .2; computeZones(em.x, em.y, em.z, em.zoneW); }
  }
}

/* ------------------------------------------------------------------ nodes, containers, instances */
function findNode(name) {
  const p = P();
  if (p.containers[name]) return { kind: p.containers[name].kind || 'random', def: p.containers[name], container: true };
  if (p.sounds[name]) return { kind: 'sound', def: p.sounds[name] };
  return null;
}
DAU.nodeKinds = ['random', 'sequence', 'switch', 'blend', 'scatter'];
function rtOf(name) { return S.rt[name] || (S.rt[name] = { last: [], bag: [], idx: -1, dir: 1 }); }
function weightedPick(children, weights) {
  let tot = 0; for (const w of weights) tot += w; if (tot <= 0) return -1;
  let r = Math.random() * tot; for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r <= 0) return i; } return weights.length - 1;
}
function pickRandomChild(name, def) {
  const ch = (def.children || []).filter(c => findNode(c.ref)); if (!ch.length) return null; const rt = rtOf(name), mode = (def.random && def.random.mode) || 'random', avoid = (def.random && def.random.avoid) || 0;
  let idx;
  if (mode === 'bag' || mode === 'shuffle') {
    if (!rt.bag.length) { rt.bag = ch.map((_, i) => i); if (mode === 'shuffle') for (let i = rt.bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rt.bag[i], rt.bag[j]] = [rt.bag[j], rt.bag[i]]; } if (mode === 'shuffle' && rt.bag.length > 1 && rt.bag[0] === rt.lastIdx) rt.bag.push(rt.bag.shift()); }
    if (mode === 'bag') { const w = rt.bag.map(i => ch[i].weight != null ? ch[i].weight : 1), k = weightedPick(ch, w); idx = rt.bag.splice(k, 1)[0]; } else idx = rt.bag.shift();
  } else {
    const w = ch.map((c, i) => (rt.last.includes(c.ref) && ch.length > avoid ? 0 : (c.weight != null ? c.weight : 1)));
    idx = weightedPick(ch, w); if (idx < 0) idx = Math.floor(Math.random() * ch.length);
  }
  rt.lastIdx = idx; const ref = ch[idx].ref; if (avoid > 0) { rt.last.push(ref); while (rt.last.length > avoid) rt.last.shift(); }
  return ch[idx];
}
function newAcc(parentAcc, def) {
  const a = parentAcc ? { db: parentAcc.db, pitch: parentAcc.pitch, lpfMul: parentAcc.lpfMul, pan: parentAcc.pan, delay: parentAcc.delay, lpf: parentAcc.lpf } : { db: 0, pitch: 0, lpfMul: 1, pan: 0, delay: 0, lpf: null };
  if (def) { const r = def.rand || {}, p = null; a.db += (def.vol || 0) + (r.vol ? rnd(r.vol[0], r.vol[1]) : 0); a.pitch += (def.pitch || 0) + (r.pitch ? rnd(r.pitch[0], r.pitch[1]) : 0); if (r.lpf) a.lpf = rnd(r.lpf[0], r.lpf[1]); if (r.pan) a.pan += rnd(r.pan[0], r.pan[1]); a.delay += (def.delay || 0) + (r.delay ? rnd(r.delay[0], r.delay[1]) : 0); }
  return a;
}
function loopCount(def) { const l = def.loop; if (l === true || l === 0 && def.loop === true) return Infinity; if (typeof l === 'number' && l > 0) return l; return 1; }
function playNode(name, em, params, parentAcc, parent, opts) {
  const nd = findNode(name); if (!nd) return null; opts = opts || {};
  const inst = { id: S.nextId++, name, kind: nd.kind, def: nd.def, em, params: params || {}, parent, children: [], voices: [], state: 'run', t0: S.time, loops: loopCount(nd.def), blend: opts.blend || null, evName: opts.evName, evId: opts.evId, scatterDue: 0 };
  inst.acc = newAcc(parentAcc, nd.def);
  if (parent) parent.children.push(inst); else S.insts.push(inst);
  if (nd.kind === 'sound') {
    const delay = inst.acc.delay;
    if (delay > .001) { inst.state = 'delay'; inst.due = S.time + delay; } else startLeaf(inst);
  } else if (nd.kind === 'blend') {
    const b = nd.def.blend || {};
    for (const c of nd.def.children || []) playNode(c.ref, em, params, inst.acc, inst, { blend: { rtpc: b.rtpc || c.rtpc, points: c.points || c.curve || [[0, 1], [1, 1]] }, evName: opts.evName });
  } else if (nd.kind === 'scatter') {
    const r = nd.def.scatter || {}; inst.scatterDue = S.time + (nd.def.delay || 0) + rnd(0, 1) * ((r.interval || [1, 3])[0] * .5);
    if (r.immediate) inst.scatterDue = S.time;
  } else stepContainer(inst);
  return inst;
}
function stepContainer(inst) {
  const d = inst.def, k = inst.kind; let ch = null;
  if (k === 'random') ch = pickRandomChild(inst.name, d);
  else if (k === 'sequence') {
    const kids = (d.children || []).filter(c => findNode(c.ref)); if (!kids.length) return endInst(inst); const rt = rtOf(inst.name), mode = (d.sequence && d.sequence.mode) || 'step';
    if (mode === 'pingpong') { rt.idx += rt.dir; if (rt.idx >= kids.length) { rt.dir = -1; rt.idx = Math.max(0, kids.length - 2); } if (rt.idx < 0) { rt.dir = 1; rt.idx = Math.min(1, kids.length - 1); } }
    else if (mode === 'loop') { inst.seq = (inst.seq == null ? 0 : inst.seq + 1); if (inst.seq >= kids.length) { inst.seq = 0; if (inst.loops !== Infinity) { inst.loops--; if (inst.loops <= 0) return endInst(inst); } } rt.idx = inst.seq; }
    else rt.idx = (rt.idx + 1) % kids.length;
    ch = kids[clamp(rt.idx, 0, kids.length - 1)];
  } else if (k === 'switch') {
    const sw = d.switch || {}, val = DAU.getSwitch(sw.group, inst.em); inst.swVal = val;
    const ref = (sw.map && (sw.map[val] != null ? sw.map[val] : sw.map[sw.default])) || null; if (ref) ch = { ref };
  }
  if (!ch || !findNode(ch.ref)) return endInst(inst);
  const c = playNode(ch.ref, inst.em, inst.params, inst.acc, inst, { evName: inst.evName });
  if (c && ch.vol) { c.acc = Object.assign({}, c.acc, { db: c.acc.db + ch.vol }); }
}
function childEnded(inst, child) {
  const i = inst.children.indexOf(child); if (i >= 0) inst.children.splice(i, 1);
  if (inst.state !== 'run' && inst.state !== 'stopping') return;
  if (inst.state === 'run' && (inst.kind === 'random' || inst.kind === 'switch' || inst.kind === 'sequence')) {
    if (inst.kind === 'sequence' && ((inst.def.sequence || {}).mode) === 'loop') return stepContainer(inst);
    if (inst.loops === Infinity || inst.loops > 1) { if (inst.loops !== Infinity) inst.loops--; return stepContainer(inst); }
  }
  if (!inst.children.length && !inst.voices.length && (inst.kind !== 'scatter' || inst.state === 'stopping') && inst.state !== 'delay') endInst(inst);
}
function endInst(inst) {
  if (inst.state === 'done') return; inst.state = 'done';
  for (const c of inst.children.slice()) stopInst(c, 0);
  if (inst.parent) childEnded(inst.parent, inst); else { const i = S.insts.indexOf(inst); if (i >= 0) S.insts.splice(i, 1); }
}
function stopInst(inst, fade) {
  if (inst.state === 'done') return;
  fade = fade != null ? fade : (inst.def.fadeOut || 0);
  inst.state = 'stopping';
  for (const c of inst.children.slice()) stopInst(c, fade);
  for (const v of inst.voices.slice()) stopVoice(v, fade);
  if (!inst.voices.length && !inst.children.length) { inst.state = 'run'; endInst(inst); }
}

/* ------------------------------------------------------------------ voices */
const DEF_ATT = { curve: 'inverse', min: 2, max: 100, rolloff: 1, absorb: .2, doppler: 0 };
function soundDef(v) { const s = P().sounds[v.name]; return s || v.def; }
function startLeaf(inst) {
  const d = inst.def, em = inst.em; inst.state = 'run';
  if (!makeVoice(inst, d, em)) endInst(inst);
}
function bumpLimits(d, name, em, prio) {
  const mi = d.maxInstances; if (mi) {
    const same = S.voices.filter(v => v.name === name && !v.dying && (!d.perEmitter || v.em === em));
    if (same.length >= mi) {
      const mode = d.limit || 'oldest';
      if (mode === 'drop') return false;
      let victim = same[0]; for (const x of same) { if (mode === 'quietest' ? x.aud < victim.aud : mode === 'priority' ? x.prio < victim.prio : x.t < victim.t) victim = x; }
      if (mode === 'priority' && victim.prio > prio) return false; killVoice(victim, .04);
    }
  }
  if (S.voices.filter(v => !v.dying).length >= S.settings.maxVoices) {
    let victim = null; for (const x of S.voices) { if (x.dying) continue; if (!victim || x.prio < victim.prio || (x.prio === victim.prio && x.aud < victim.aud)) victim = x; }
    if (victim && victim.prio <= prio) killVoice(victim, .03); else return false;
  }
  return true;
}
function makeVoice(inst, d, em) {
  if (!S.ctx) return null; const ctx = S.ctx, acc = inst.acc, r = d.rand || {};
  const spatial = !!(em && !em.twoD && d.spatial !== false);
  const att = d.att || DEF_ATT;
  const L = S.listener; let dist = 0;
  if (spatial) { dist = Math.hypot(em.x - L.x, em.y - L.y, em.z - L.z); if (!d.loop && attGain(att, dist) < .0004) return null; }   // inaudible one-shot: don't even start
  const prio = (d.priority != null ? d.priority : 50) + (acc.prioAdd || 0);
  if (!bumpLimits(d, inst.name, em, prio)) return null;
  const busName = (P().buses[d.bus] ? d.bus : 'sfx');
  const v = { id: S.nextId++, inst, name: inst.name, def: d, em, spatial, busName, bus: S.buses[busName] || S.buses.master, params: inst.params, t: S.time, ct0: nowT(), prio, aud: 1, vdb: 0, dist, srcs: [], pitchP: [], pending: 0, sendG: {}, cur: {}, fresh: true, looping: false, rev: S.rev, ctor: null };
  v.rndDb = acc.db; v.vol0 = d.vol || 0; v.rndPitch = acc.pitch; v.panRnd = acc.pan; v.lpfBase = acc.lpf;
  v.startOff = r.offset ? rnd(r.offset[0], r.offset[1]) : 0;
  v.mods = []; for (let x = inst; x; x = x.parent) { if (x.def.rtpc) for (const m of x.def.rtpc) v.mods.push(m); if (x.blend) v.mods.push({ target: 'gain', rtpc: x.blend.rtpc, points: x.blend.points }); }
  if (d.rtpc && v.mods.indexOf(d.rtpc[0]) < 0 && inst.def !== d) for (const m of d.rtpc) v.mods.push(m);
  v.sig = JSON.stringify(d.source || null);
  // graph
  v.fadeG = ctx.createGain(); v.pre = ctx.createGain(); v.lpC = ctx.createBiquadFilter(); v.lpC.type = 'lowpass'; v.lpC.frequency.value = 20000;
  v.fadeG.connect(v.pre); v.pre.connect(v.lpC); v.dryG = ctx.createGain();
  if (spatial) {
    v.lpD = ctx.createBiquadFilter(); v.lpD.type = 'lowpass'; v.lpD.frequency.value = 20000; v.lpC.connect(v.lpD); v.lpD.connect(v.dryG);
    v.panModel = d.pan === 'stereo' ? 'stereo' : 'hrtf';
    if (v.panModel === 'hrtf') { const pn = v.panNode = ctx.createPanner(); pn.panningModel = 'HRTF'; pn.distanceModel = 'linear'; pn.rolloffFactor = 0; pn.refDistance = 1; pn.maxDistance = 10000; v.dryG.connect(pn); }
    else { v.panNode = ctx.createStereoPanner(); v.dryG.connect(v.panNode); }
  } else { v.lpC.connect(v.dryG); v.panNode = ctx.createStereoPanner(); v.dryG.connect(v.panNode); }
  v.panNode.connect(v.bus.in);
  v.out = v.fadeG;
  if (!buildSources(v, 0)) { disposeVoice(v); return null; }
  v.hasWet = !!((v.bus.def.zoneSend && d.zoneSend !== false) || d.sends);
  S.voices.push(v); inst.voices.push(v);
  // fades
  const fi = d.fadeIn || 0, now = nowT();
  v.fadeG.gain.setValueAtTime(fi > 0 ? 0 : 1, now); if (fi > 0) v.fadeG.gain.linearRampToValueAtTime(1, now + fi);
  if (v.endsIn != null && d.fadeOut && !v.looping) { const e = now + v.endsIn; v.fadeG.gain.setValueAtTime(1, Math.max(now + fi, e - d.fadeOut)); v.fadeG.gain.linearRampToValueAtTime(0, e); }
  updateVoice(v, 0);
  v.fresh = false;
  return v;
}
function buildSources(v, offset) {
  const ctx = S.ctx, d = soundDef(v), src = d.source || {}; v.srcs.length = 0; v.pitchP.length = 0; v.pending = 0; v.endsIn = null;
  let s = src; let fileBuf = null;
  if (s.type === 'file') { fileBuf = S.assets[s.asset]; if (!fileBuf) { if (s.fallback) s = s.fallback; else return false; } }
  if (s.type === 'file' && fileBuf && fileBuf.isStream) {
    const r = streamSource(v, fileBuf, s, d, offset); if (!r) return false;
    if (r.loop) v.looping = true; else v.endsIn = Math.max(.01, r.dur - r.off);
    v.noRetrig = true; track(v, r.w, true); v.pitchP.push(r.w.detune); return true;
  }
  if (s.type === 'file') {
    const b = fileBuf, src0 = ctx.createBufferSource(); src0.buffer = b; const tS = clamp(s.start || 0, 0, b.duration), tE = clamp(s.end || b.duration, tS + .01, b.duration);
    const loop = d.loop === true, lS = s.loopStart != null ? s.loopStart : tS, lE = s.loopEnd != null ? s.loopEnd : tE;
    let off = tS + (v.startOff || 0) + offset; const len = tE - tS;
    if (loop) { src0.loop = true; src0.loopStart = clamp(lS, 0, b.duration); src0.loopEnd = clamp(lE, lS + .01, b.duration); if (off > src0.loopEnd) off = src0.loopStart + ((off - tS) % Math.max(.01, src0.loopEnd - src0.loopStart)); v.looping = true; }
    else { off = Math.min(off, tE - .005); v.endsIn = Math.max(.01, tE - off); }
    src0.connect(v.fadeG); src0.start(nowT(), off); if (!loop) { if (typeof d.loop === 'number' && d.loop > 1) { src0.loop = true; src0.loopStart = tS; src0.loopEnd = tE; src0.stop(nowT() + len * d.loop - offset); v.endsIn = len * d.loop; } else src0.stop(nowT() + v.endsIn); }
    v.noRetrig = true; track(v, src0, true); v.pitchP.push(src0.detune); return true;
  }
  if (s.type === 'tune') return startTune(v, s);
  if (s.type === 'synth' || s.recipe || s.layers) {
    const rec = s.recipe || s; const t0 = nowT(); let end = 0, loops = false; const pp = Object.assign({}, v.params); for (const k in rec.vars || {}) pp[k] = R(rec.vars[k], v.params);
    for (const L of rec.layers || []) { const e = buildLayer(L, t0, v.fadeG, v, pp); if (e === Infinity) loops = true; else end = Math.max(end, e - t0); }
    if (loops) v.looping = true; else v.endsIn = end;
    return true;
  }
  return false;
}
function track(v, node, main) { v.srcs.push(node); if (main) { v.pending++; node.onended = () => { if (--v.pending <= 0) voiceEnded(v); }; } }
function mkFilter(F, t, p, d, v) {
  const f = S.ctx.createBiquadFilter(); f.type = F.type || 'lowpass'; const f0 = R(F.f, p) || 1000; f.frequency.setValueAtTime(f0, t); f.Q.value = F.q != null ? R(F.q, p) : .7;
  if (F.f2 != null) { const f2 = R(F.f2, p), T = t + (F.T != null ? R(F.T, p) : d); if (F.sweep === 'exp') f.frequency.exponentialRampToValueAtTime(f2, T); else f.frequency.linearRampToValueAtTime(f2, T); }
  if (F.gain != null) f.gain.value = F.gain;
  if (F.lfo) { const o = S.ctx.createOscillator(), g = S.ctx.createGain(); o.frequency.value = F.lfo.f; g.gain.value = F.lfo.depth; o.connect(g); g.connect(f.frequency); o.start(t); track(v, o, false); }
  return f;
}
function buildLayer(L, t0, out, v, p) {
  const ctx = S.ctx, reps = L.rep ? rint(L.rep.n, p) : 1, every = L.rep ? R(L.rep.every, p) : 0, base = R(L.at || 0, p); let endMax = 0;
  for (let r = 0; r < reps; r++) {
    const t = t0 + base + r * every, noise = L.t !== 'osc', a = R(L.a != null ? L.a : (noise ? .003 : .005), p), dd = R(L.d != null ? L.d : .1, p), g = R(L.g != null ? L.g : 1, p), loop = !!L.loop;
    let node, chainOut; const stopT = t + a + dd + .05;
    if (!noise) {
      const o = ctx.createOscillator(); o.type = L.wave || 'sine'; const f = R(L.f, p) || 440; o.frequency.setValueAtTime(f, t);
      if (L.f2 != null || L.f2rel != null) { const f2 = L.f2 != null ? R(L.f2, p) : f * R(L.f2rel, p), T = t + (L.T != null ? R(L.T, p) : (L.fsweep === 'lin' ? dd : dd)); if (L.fsweep === 'lin') o.frequency.linearRampToValueAtTime(f2, T); else o.frequency.exponentialRampToValueAtTime(f2, T); }
      if (L.fm) { const lf = ctx.createOscillator(), lg = ctx.createGain(); lf.frequency.value = L.fm.f; lg.gain.value = L.fm.depth; lf.connect(lg); lg.connect(o.frequency); lf.start(t); if (!loop) lf.stop(stopT); track(v, lf, false); }
      node = o; v.pitchP.push(o.detune);
    } else {
      const s = ctx.createBufferSource(), buf = S.bufs[L.noise || 'white']; s.buffer = buf; s.loop = true; node = s; v.pitchP.push(s.detune);
    }
    chainOut = node;
    for (const F of L.filt || []) { const f = mkFilter(F, t, p, a + dd, v); chainOut.connect(f); chainOut = f; }
    for (const m of L.am || []) { const ag = ctx.createGain(); ag.gain.value = 1 - m.depth; const lo = ctx.createOscillator(), lg = ctx.createGain(); lo.type = m.wave || 'sine'; lo.frequency.value = R(m.f, p); lg.gain.value = m.depth; lo.connect(lg); lg.connect(ag.gain); lo.start(t); if (!loop) lo.stop(stopT); track(v, lo, false); chainOut.connect(ag); chainOut = ag; }
    const eg = ctx.createGain(); chainOut.connect(eg); chainOut = eg;
    if (loop) eg.gain.value = g; else { eg.gain.setValueAtTime(0, t); eg.gain.linearRampToValueAtTime(g, t + a); eg.gain.exponentialRampToValueAtTime(.0005, t + a + dd); }
    if (L.pan != null) { const pn = ctx.createStereoPanner(); pn.pan.value = R(L.pan, p); chainOut.connect(pn); chainOut = pn; }
    chainOut.connect(out);
    if (!noise) node.start(t); else node.start(t, Math.random() * (S.bufs[L.noise || 'white'].duration * .6));
    if (!loop) { node.stop(stopT); track(v, node, true); endMax = Math.max(endMax, stopT); } else { track(v, node, false); endMax = Infinity; }
  }
  return endMax;
}
function voiceEnded(v) {
  if (v.dying === 'done') return;
  const d = soundDef(v), inst = v.inst;
  // loop re-trigger for finite synths/files with loop count
  if (!v.stopping && !v.noRetrig && inst.state === 'run' && d.loop && !v.looping && v.virtual !== 1) {
    if (inst.loops === Infinity || inst.loops > 1) { if (inst.loops !== Infinity) inst.loops--; removeVoice(v); const nv = makeVoice(inst, d, inst.em); if (!nv) endLeafInst(inst); return; }
  }
  removeVoice(v); endLeafInst(inst);
}
function endLeafInst(inst) { if (!inst.voices.length) { if (inst.state === 'stopping') inst.state = 'run'; endInst(inst); } }
function removeVoice(v) {
  v.dying = 'done'; const i = S.voices.indexOf(v); if (i >= 0) S.voices.splice(i, 1); const j = v.inst.voices.indexOf(v); if (j >= 0) v.inst.voices.splice(j, 1);
  disposeVoice(v);
}
function disposeVoice(v) {
  if (v.tune) { try { v.tune.stop(); } catch (e) { } }
  for (const s of v.srcs) { try { s.onended = null; s.stop(); } catch (e) { } try { s.disconnect(); } catch (e) { } }
  for (const n of [v.fadeG, v.pre, v.lpC, v.lpD, v.dryG, v.panNode, v.wet]) if (n) try { n.disconnect(); } catch (e) { }
  for (const r in v.sendG) try { v.sendG[r].disconnect(); } catch (e) { }
}
function stopVoice(v, fade) {
  if (v.stopping) { if (!(fade > 0)) killVoice(v, 0); return; }
  v.stopping = true; const now = nowT(); fade = fade != null ? fade : (soundDef(v).fadeOut || 0);
  if (v.virtual) { removeVoice(v); endLeafInst(v.inst); return; }
  v.fadeG.gain.cancelScheduledValues(now); v.fadeG.gain.setValueAtTime(v.fadeG.gain.value, now);
  if (v.tune) v.tune.stop();
  if (fade > .003) { v.fadeG.gain.linearRampToValueAtTime(0, now + fade); v.killAt = S.time + fade + .08; for (const s of v.srcs) try { s.stop(now + fade + .02); } catch (e) { } }
  else { v.fadeG.gain.setValueAtTime(0, now); v.killAt = S.time; for (const s of v.srcs) try { s.stop(now + .005); } catch (e) { } }
}
function killVoice(v, fade) { v.dying = true; stopVoice(v, fade == null ? .03 : fade); }
function reviveSources(v) {
  const pos = (nowT() - v.ct0 + (v.startOff || 0)); v.virtual = 0; v.virtSince = 0;
  const d = soundDef(v); if (v.tune) return; buildSources(v, d.source && d.source.type === 'file' ? pos : 0);
  v.sig = JSON.stringify(d.source || null);
}
function dropSources(v) { for (const s of v.srcs) { try { s.onended = null; s.stop(); } catch (e) { } try { s.disconnect(); } catch (e) { } } v.srcs.length = 0; v.pitchP.length = 0; v.pending = 0; }
function getWet(v, rev) {
  let g = v.sendG[rev]; if (g) return g; const rb = S.buses[rev]; if (!rb) return null;
  if (!v.wet) { v.wet = S.ctx.createGain(); v.lpC.connect(v.wet); }
  g = v.sendG[rev] = S.ctx.createGain(); g.gain.value = 0; v.wet.connect(g); g.connect(rb.in); return g;
}
function setP(param, val, now, tc, fresh) { if (fresh) { param.cancelScheduledValues(now); param.value = val; } else param.setTargetAtTime(val, now, tc); }
function updateVoice(v, dt) {
  const ctx = S.ctx, now = nowT(), d = soundDef(v), em = v.em, L = S.listener, fresh = v.fresh, tc = .03;
  if (v.stopping) return;
  // RTPC mods
  let mdb = 0, mgain = 1, mpitch = 0, mlpf = 20000, msend = 1;
  for (const m of v.mods) { const y = evalPts(m.points, rtpcValue(m.rtpc, em)); switch (m.target) { case 'volume': mdb += y; break; case 'gain': mgain *= y; break; case 'pitch': mpitch += y; break; case 'lowpass': mlpf = Math.min(mlpf, y); break; case 'send': msend *= y; break; } }
  let att = 1, dist = 0, absCut = 20000, occ = 0, obs = 0, ux = 0, uy = 0, uz = 0, dop = 0;
  const A = d.att || DEF_ATT;
  if (v.spatial) {
    const dx = em.x - L.x, dy = em.y - L.y, dz = em.z - L.z; dist = Math.hypot(dx, dy, dz); att = attGain(A, dist); occ = em.occ; obs = em.obs;
    const ab = A.absorb != null ? A.absorb : .2; absCut = 20000 * Math.pow(800 / 20000, ab * clamp(dist / (A.max || 100), 0, 1));
    if (dist > 1e-4) { ux = dx / dist; uy = dy / dist; uz = dz / dist; }
    if (A.doppler) { const vr = (em.vx - L.vx) * ux + (em.vy - L.vy) * uy + (em.vz - L.vz) * uz; dop = 1200 * Math.log2(S.settings.speedOfSound / (S.settings.speedOfSound + clamp(vr, -200, 200))) * A.doppler; }
  }
  v.dist = dist; v.occ = occ;
  const vol = db2lin(v.rndDb + ((d.vol || 0) - v.vol0) + mdb) * mgain;   // sound-level vol is baked into acc.db at trigger; live edits add the delta
  const O = S.settings.occ, occVol = db2lin(O.volDb * occ), obsVol = db2lin(O.obsDb * obs);
  const dry = att * occVol * obsVol, aud = vol * dry * (v.bus.cur.g || 1);
  v.aud = aud; v.vdb = lin2db(vol * (v.bus.cur.g || 1)); if (v.dist != null) v.adb = lin2db(aud);
  // virtualisation of quiet loops
  if (v.looping && v.dying !== true && !v.paused) {
    if (!v.virtual) { if (aud < .0012) { v.virtSince = (v.virtSince || 0) + dt; if (v.virtSince > .4 || aud < .0001 && fresh) { dropSources(v); v.virtual = 1; } } else v.virtSince = 0; }
    else if (aud > .0025) { reviveSources(v); }
    if (v.virtual) return;
  }
  setP(v.pre.gain, vol, now, tc, fresh);
  let cut = Math.min(v.lpfBase || 20000, mlpf) * Math.pow(O.lpf / 20000, occ); v.cut = cut; setP(v.lpC.frequency, clamp(cut, 80, 20000), now, .05, fresh);
  const pc = v.rndPitch + mpitch + dop; if (v.pc == null || Math.abs(pc - v.pc) > .3 || fresh) { v.pc = pc; for (const p of v.pitchP) setP(p, pc, now, .04, fresh); }
  if (v.spatial) {
    setP(v.lpD.frequency, clamp(Math.min(absCut, 20000 * Math.pow(O.obsLpf / 20000, obs)), 100, 20000), now, .05, fresh);
    setP(v.dryG.gain, dry, now, tc, fresh);
    const sz = A.spread != null ? A.spread : (A.size || 0); const k = sz > 0 ? clamp(dist / sz, 0, 1) : 1;
    if (v.panModel === 'hrtf') {
      const pn = v.panNode, jit = v.panRnd * Math.max(dist, 1) * .8;
      let rx = lerp(L.x, em.x, k) - L.x + L.rx * jit, ry = lerp(L.y, em.y, k) - L.y + L.ry * jit, rz = lerp(L.z, em.z, k) - L.z + L.rz * jit;
      // close sources would otherwise sit hard in one ear: pull their sideways offset toward the centre, sliding it to the front instead
      { const NP = (P().settings && P().settings.nearPan != null) ? P().settings.nearPan : .2, w = NP + (1 - NP) * smooth01(.3, 7, dist), lat = rx * L.rx + ry * L.ry + rz * L.rz, cut = lat * (1 - w);
        rx -= L.rx * cut - L.fx * Math.abs(cut) * .8; ry -= L.ry * cut - L.fy * Math.abs(cut) * .8; rz -= L.rz * cut - L.fz * Math.abs(cut) * .8; }
      const px = L.x + rx, py = L.y + ry, pz = L.z + rz;
      if (pn.positionX) { pn.positionX.value = px; pn.positionY.value = py; pn.positionZ.value = pz; } else pn.setPosition(px, py, pz);
    } else { const az = (ux * L.rx + uy * L.ry + uz * L.rz) * (.2 + .8 * smooth01(.3, 7, dist)); setP(v.panNode.pan, clamp(az * k + v.panRnd, -1, 1), now, tc, fresh); }
  } else { setP(v.dryG.gain, 1, now, tc, fresh); setP(v.panNode.pan, clamp(v.panRnd, -1, 1), now, tc, fresh); }
  // reverb sends
  if (v.hasWet) {
    const sends = {}, wl = S.zoneW, we = (em && !em.twoD) ? em.zoneW : null, base = (d.send != null ? d.send : 1) * msend * (1 - O.sendCut * occ) * Math.pow(Math.max(att, 0), .6) * (v.bus.def.zoneSend ? 1 : 0);
    if (base > 0) {
      const keys = new Set(Object.keys(wl)); if (we) for (const k in we) keys.add(k);
      for (const r of keys) { const a = wl[r] || 0, b = we ? (we[r] || 0) : a, both = Math.min(a, b); sends[r] = base * (both + (a - both) * .55 + (b - both) * .45); }
    }
    if (d.sends) for (const r in d.sends) sends[r] = (sends[r] || 0) + d.sends[r] * Math.pow(Math.max(att, 0), .6);
    for (const r in sends) { if (sends[r] > .0005 || v.sendG[r]) { const g = getWet(v, r); if (g) setP(g.gain, sends[r], now, .08, fresh); } }
    for (const r in v.sendG) if (!(r in sends)) setP(v.sendG[r].gain, 0, now, .08, false);
  }
  v.prio = (d.priority != null ? d.priority : 50) - 15 * clamp(dist / ((d.att || DEF_ATT).max || 100), 0, 1);
}

/* ------------------------------------------------------------------ tunes (data-driven music) */
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
function startTune(v, s) {
  const ctx = S.ctx, tn = P().tunes[s.tune]; if (!tn) return false; const BEAT = 60 / (tn.bpm || 84), out = v.fadeG, tracks = tn.tracks || [];
  let T0 = nowT() + (tn.lead != null ? tn.lead : 1.5), pass = 0; const st = tracks.map(tr => ({ tr, i: 0, T: T0 })); let live = true;
  const nz = S.bufs.white;
  const inst = {
    lute(t, m, durB, vel, pan) { const f = mf(m), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .8; const bd = ctx.createBiquadFilter(); bd.type = 'peaking'; bd.frequency.value = 300; bd.Q.value = 1.1; bd.gain.value = 4;
      const pn = ctx.createStereoPanner(); pn.pan.value = pan; const os = [['sawtooth', 1, 0, .55], ['triangle', 1, 7, 1], ['sine', 2, -5, .22]].map(([ty, mul, dt, a]) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = ty; o.frequency.value = f * mul; o.detune.value = dt; og.gain.value = a; o.connect(og); og.connect(lp); return o; });
      lp.connect(bd); bd.connect(g); g.connect(pn); pn.connect(out); const end = t + Math.min(2.4, .9 + durB * BEAT * .5);
      lp.frequency.setValueAtTime(3600, t); lp.frequency.exponentialRampToValueAtTime(650, t + .35); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.26 * vel, t + .004); g.gain.exponentialRampToValueAtTime(.08 * vel, t + .25); g.gain.exponentialRampToValueAtTime(.0005, end);
      os.forEach(o => { o.start(t); o.stop(end + .05); }); },
    recorder(t, m, durB, vel, pan) { const dur = durB * BEAT, f = mf(m), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = f * 3; lp.Q.value = .5; const pn = ctx.createStereoPanner(); pn.pan.value = pan;
      const o = ctx.createOscillator(); o.frequency.value = f; const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f; const g2 = ctx.createGain(); g2.gain.value = .25; o2.connect(g2); g2.connect(lp); o.connect(lp);
      const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5.4; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .007, t + Math.min(.5, dur * .6)); vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
      const nb = ctx.createBufferSource(); nb.buffer = nz; const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = f * 2; nf.Q.value = 2; const ng = ctx.createGain(); ng.gain.value = .05; nb.connect(nf); nf.connect(ng); ng.connect(g);
      lp.connect(g); g.connect(pn); pn.connect(out); const end = t + dur; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.11 * vel, t + .06); g.gain.setValueAtTime(.095 * vel, Math.max(t + .07, end - .06)); g.gain.linearRampToValueAtTime(0, end + .08);
      [o, o2, vib].forEach(x => { x.start(t); x.stop(end + .12); }); nb.start(t, Math.random() * 2); nb.stop(end + .12); },
    cello(t, m, durB, vel, pan) { const dur = durB * BEAT, f = mf(m), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .6; const b1 = ctx.createBiquadFilter(); b1.type = 'peaking'; b1.frequency.value = 230; b1.Q.value = 1.2; b1.gain.value = 5; const b2 = ctx.createBiquadFilter(); b2.type = 'peaking'; b2.frequency.value = 520; b2.Q.value = 1.5; b2.gain.value = 3;
      const pn = ctx.createStereoPanner(); pn.pan.value = pan; const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5.1; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .006, t + Math.min(.6, dur * .5)); vib.connect(vg);
      const os = [-5, 5].map(dt => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; vg.connect(o.frequency); o.connect(lp); return o; });
      lp.connect(b1); b1.connect(b2); b2.connect(g); g.connect(pn); pn.connect(out); const a = Math.min(.35, dur * .3), end = t + dur; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16 * vel, t + a); g.gain.linearRampToValueAtTime(.12 * vel, end - .05); g.gain.exponentialRampToValueAtTime(.0005, end + .7);
      lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(650 + vel * 900, t + a); os.forEach(o => { o.start(t); o.stop(end + .8); }); vib.start(t); vib.stop(end + .8); },
    bourdon(t, m, durB) { const dur = durB * BEAT, g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = .4; lp.connect(g); g.connect(out);
      const os = [50, 57].map((mm, i) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mf(mm); o.detune.value = i ? 4 : -3; o.connect(lp); return o; });
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.03, t + 1.4); g.gain.setValueAtTime(.03, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 1.4); os.forEach(o => { o.start(t); o.stop(t + dur + 1.5); }); },
    tabor(t, m, durB, vel) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(118, t); o.frequency.exponentialRampToValueAtTime(58, t + .2); o.connect(g); g.connect(out); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.055 * vel, t + .005); g.gain.exponentialRampToValueAtTime(.0005, t + .205); o.start(t); o.stop(t + .26);
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g2 = ctx.createGain(); s.buffer = nz; f.type = 'lowpass'; f.frequency.value = 800; f.Q.value = .7; s.connect(f); f.connect(g2); g2.connect(out); g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(.035 * vel, t + .003); g2.gain.exponentialRampToValueAtTime(.0005, t + .073); s.start(t, Math.random() * 2); s.stop(t + .12); }
  };
  const when = (w) => !w || w === 'always' || (w === 'odd' && pass % 2 === 1) || (w === 'even' && pass % 2 === 0) || (w === 'afterFirst' && pass > 0);
  function sched() {
    if (!live || v.stopping) return; const ahead = nowT() + 1.2;
    for (const s of st) {
      const tr = s.tr; if (tr.every) { while (s.T < ahead) { const f = inst[tr.inst]; if (f && when(tr.when)) f(s.T, tr.m || 50, tr.every, 1, 0); s.T += tr.every * BEAT; } continue; }
      const notes = tr.notes || []; if (!notes.length) continue;
      while (s.T < ahead) {
        const [m, b] = notes[s.i];
        if (m) for (const pt of tr.pattern || [{ at: 0, inst: tr.inst, dur: 'note', semi: 0, vel: [.8, 1], pan: 0 }]) {
          if (!when(pt.when)) continue; const f = inst[pt.inst || tr.inst]; if (!f) continue; const vel = Array.isArray(pt.vel) ? rnd(pt.vel[0], pt.vel[1]) : (pt.vel != null ? pt.vel : 1);
          const dur = pt.dur === 'note' || pt.dur == null ? b : (typeof pt.dur === 'string' ? b * parseFloat(pt.dur) : pt.dur);
          f(s.T + (pt.at || 0) * BEAT, m + (pt.semi || 0), dur, pt.acc != null ? pt.acc : vel, pt.pan || 0);
        }
        s.T += b * BEAT; s.i++; if (s.i >= notes.length) { s.i = 0; if (tr.lead) pass++; }
      }
    }
  }
  const iv = setInterval(sched, 250); sched();
  v.tune = { stop() { live = false; clearInterval(iv); } }; v.looping = true; return true;
}

/* ------------------------------------------------------------------ events */
function resolveEmitter(target, params) {
  let base = null, pos = null; const hasP = !!(params && Object.keys(params).length);
  if (typeof target === 'string') base = S.emitters[target] || null;
  else if (target && target.id && S.emitters[target.id] === target) base = target;
  else if (target && target.x != null && target.z != null) pos = target;
  else if (target && target.position) pos = target.position;
  let em = null;
  if (base && !hasP) em = base;
  else if (base) { em = spawnEphemeral(base, base); em.parentEm = base; em.switches = Object.assign({}, base.switches); em.rtpc = Object.assign({}, base.rtpc); }
  else if (pos) em = spawnEphemeral(pos, null);
  else if (hasP) em = spawnEphemeral(null, null);
  if (em && em.temp && hasP) { const p = P(); for (const k in params) { if (p.switches[k]) em.switches[k] = params[k]; else if (typeof params[k] === 'number') em.rtpc[k] = params[k]; } }
  return em;
}
function stopByName(name, em, fade, evName) {
  for (const i of S.insts.slice()) { if ((!name || i.name === name) && (!em || i.em === em || (i.em && i.em.parentEm === em)) && (!evName || i.evName === evName)) stopInst(i, fade); }
}
function runAction(a, ev, em, params, evName, handle) {
  const p = P(); const fade = a.fade || 0;
  switch (a.type) {
    case 'play': {
      const acc = newAcc(null, null); if (a.vol) acc.db += a.vol; if (a.pitch) acc.pitch += a.pitch;
      if (ev.maxInstances) { const cur = S.insts.filter(i => i.evName === evName); if (cur.length >= ev.maxInstances) { const mode = ev.limit || 'oldest'; if (mode === 'drop') return; cur.sort((x, y) => x.t0 - y.t0); stopInst(cur[0], .05); } }
      const e = (a.emitter && S.emitters[a.emitter]) || em, inst = playNode(a.target, e, params, acc, null, { evName });
      if (inst) { inst.evId = handle.id; handle.insts.push(inst); }
      break; }
    case 'stop': stopByName(a.target, a.allEmitters === false ? em : (a.scope === 'emitter' ? em : null), fade); break;
    case 'stopAll': for (const i of S.insts.slice()) { if (!a.bus || instBus(i) === a.bus) stopInst(i, fade); } break;
    case 'pause': case 'resume': { const pa = a.type === 'pause'; for (const v of S.voices) if (!a.target || v.name === a.target || v.inst.name === a.target) { v.paused = pa; if (v.fadeG) { const n = nowT(); v.fadeG.gain.cancelScheduledValues(n); v.fadeG.gain.setValueAtTime(v.fadeG.gain.value, n); v.fadeG.gain.linearRampToValueAtTime(pa ? 0 : 1, n + (fade || .05)); } } break; }
    case 'setRTPC': DAU.setRTPC(a.rtpc, a.value, a.scope === 'emitter' ? em : null, a.time); break;
    case 'setSwitch': DAU.setSwitch(a.group, a.value, a.scope === 'emitter' ? em : null); break;
    case 'setState': DAU.setState(a.group, a.value); break;
    case 'setSnapshot': DAU.setSnapshot(a.value); break;
  }
}
function instBus(i) { const d = i.def; if (i.kind === 'sound') return d.bus; for (const c of i.children) { const b = instBus(c); if (b) return b; } return null; }
DAU.post = function (name, target, params) {
  const p = P(); let ev = p.events[name];
  if (!ev) { if (findNode(name)) ev = { actions: [{ type: 'play', target: name }] }; else return null; }
  const em = resolveEmitter(target, params), handle = { id: S.nextId++, event: name, insts: [], em, stop(f) { for (const i of this.insts) stopInst(i, f); } };
  for (const a of ev.actions || []) { if (a.delay > 0) S.timers.push({ due: S.time + a.delay, a, ev, em, params, name, handle }); else runAction(a, ev, em, params, name, handle); }
  return handle;
};
DAU.stop = function (what, fade) { if (what && what.stop) return what.stop(fade); stopByName(what, null, fade); };
DAU.stopAll = function (fade) { for (const i of S.insts.slice()) stopInst(i, fade || 0); };
DAU.play = (nodeName, target, params) => DAU.post(nodeName, target, params);

/* ------------------------------------------------------------------ tick */
function scatterTick(inst) {
  const d = inst.def, sc = d.scatter || {}; if (inst.state !== 'run' || S.time < inst.scatterDue) return;
  const iv = sc.interval || [1, 3]; inst.scatterDue = S.time + rnd(iv[0], iv[1]);
  for (const g of sc.gate || []) { const x = rtpcValue(g.rtpc, inst.em); if (g.min != null && x < g.min) return; if (g.max != null && x > g.max) return; }
  const ch = pickRandomChild(inst.name, d); if (!ch) return;
  if (sc.chance != null && Math.random() > sc.chance) return;
  const base = inst.em || { x: S.listener.x, y: S.listener.y, z: S.listener.z }; const rr = sc.radius || [4, 12], a = Math.random() * Math.PI * 2, r = rnd(rr[0], rr[1]), hh = sc.height || [0, 0];
  const pos = { x: base.x + Math.cos(a) * r, y: base.y + rnd(hh[0], hh[1]), z: base.z + Math.sin(a) * r };
  const e = spawnEphemeral(inst.em && inst.em.twoD ? null : pos, inst.em); if (!inst.em) { /* around listener */ }
  playNode(ch.ref, e, inst.params, inst.acc, inst, { evName: inst.evName });
}
DAU.tick = function (dt) {
  dt = clamp(dt || 1 / 60, 0, .25); S.lastDt = dt; S.time += dt;
  if (!S.ctx) return;
  const L = S.listener; if (L._px != null) { const k = 1 - Math.exp(-dt * 10); L.vx = lerp(L.vx, (L.x - L._px) / dt, k); L.vy = lerp(L.vy, (L.y - L._py) / dt, k); L.vz = lerp(L.vz, (L.z - L._pz) / dt, k); } L._px = L.x; L._py = L.y; L._pz = L.z;
  const lis = S.ctx.listener;
  if (lis.positionX) { lis.positionX.value = L.x; lis.positionY.value = L.y; lis.positionZ.value = L.z; lis.forwardX.value = L.fx; lis.forwardY.value = L.fy; lis.forwardZ.value = L.fz; lis.upX.value = L.ux; lis.upY.value = L.uy; lis.upZ.value = L.uz; }
  else { lis.setPosition(L.x, L.y, L.z); lis.setOrientation(L.fx, L.fy, L.fz, L.ux, L.uy, L.uz); }
  for (const k in S.rtpc) { if (S.rtpcCur[k] == null) S.rtpcCur[k] = S.rtpc[k]; const def = P().rtpcs[k], tc = (S.rtpcTc && S.rtpcTc[k]) || (def && def.smooth) || 0; S.rtpcCur[k] = tc > 0 ? lerp(S.rtpcCur[k], S.rtpc[k], 1 - Math.exp(-dt / tc)) : S.rtpc[k]; }
  // listener zones
  const top = computeZones(L.x, L.y, L.z, S.zoneTarget); S.listenerZone = top;
  for (const k in S.zoneTarget) if (S.zoneW[k] == null) S.zoneW[k] = 0;
  const kz = 1 - Math.exp(-dt / .35); for (const k in S.zoneW) { S.zoneW[k] = lerp(S.zoneW[k], S.zoneTarget[k] || 0, kz); if (S.zoneW[k] < 1e-4 && !S.zoneTarget[k]) delete S.zoneW[k]; }
  // timers
  for (let i = S.timers.length - 1; i >= 0; i--) { const t = S.timers[i]; if (S.time >= t.due) { S.timers.splice(i, 1); try { runAction(t.a, t.ev, t.em, t.params, t.name, t.handle); } catch (e) { console.warn('DAU action', e); } } }
  for (const inst of S.insts.slice()) tickInst(inst);
  updateOcclusion(dt);
  for (const v of S.voices.slice()) {
    if (v.killAt != null && S.time >= v.killAt) { removeVoice(v); endLeafInst(v.inst); continue; }
    if (v.rev !== S.rev) { v.rev = S.rev; if (v.looping && !v.virtual && !v.tune) { const sg = JSON.stringify(soundDef(v).source || null); if (sg !== v.sig) { dropSources(v); v.sig = sg; if (!buildSources(v, 0)) { stopVoice(v, 0); continue; } } } }
    updateVoice(v, dt);
  }
  for (const v of S.voices) if (v.em) v.em._fresh = false;
  if (S.settings.meters || S.role !== 'local' || hasDuck()) readMeters();
  applyBuses(dt); S.dirtyBus = false;
  linkTick(dt);
};
function hasDuck() { for (const n in S.buses) if (S.buses[n].def.duck) return true; return false; }
function tickInst(inst) {
  if (inst.state === 'delay') { if (S.time >= inst.due) startLeaf(inst); return; }
  if (inst.kind === 'scatter') scatterTick(inst);
  else if (inst.kind === 'switch' && inst.state === 'run' && (inst.loops === Infinity)) { const sw = inst.def.switch || {}, val = DAU.getSwitch(sw.group, inst.em); if (val !== inst.swVal) { for (const c of inst.children.slice()) stopInst(c, sw.fade != null ? sw.fade : .3); stepContainer(inst); } }
  for (const c of inst.children.slice()) tickInst(c);
}

/* ------------------------------------------------------------------ stats */
DAU.stats = function () {
  const vs = S.voices.map(v => ({ id: v.id, name: v.name, emitter: v.em ? v.em.id : null, bus: v.busName, db: +v.vdb.toFixed(1), adb: v.adb != null ? +v.adb.toFixed(1) : null, dist: +(v.dist || 0).toFixed(1), occ: +(v.occ || 0).toFixed(2), virtual: !!v.virtual, age: +(S.time - v.t).toFixed(1), prio: Math.round(v.prio), looping: v.looping, paused: !!v.paused }));
  const buses = {}; for (const n in S.buses) { const b = S.buses[n]; buses[n] = { peak: +b.peak.toFixed(4), rms: +b.rms.toFixed(4), hold: +(b.hold || 0).toFixed(4), db: +lin2db(b.hold || 0).toFixed(1), gain: +(b.cur.g || 0).toFixed(3), duck: +b.duckEnv.toFixed(2) }; }
  return { time: +S.time.toFixed(2), voices: vs.filter(v => !v.virtual).length, virtual: vs.filter(v => v.virtual).length, total: vs.length, maxVoices: S.settings.maxVoices, list: vs, buses, rtpc: Object.assign({}, S.rtpcCur), states: Object.assign({}, S.states), switches: Object.assign({}, S.switches),
    listenerZone: S.listenerZone ? Object.keys(P().zones).find(k => P().zones[k] === S.listenerZone) || null : null, zoneW: Object.assign({}, S.zoneW), instances: S.insts.length, contextTime: nowT(), emitters: Object.keys(S.emitters).length };
};

/* ------------------------------------------------------------------ project emitters (ambience / loops defined in data) */
DAU.spawnProjectEmitters = function (override) {
  const p = P(); override = override || {};
  for (const id in p.emitters) {
    const d = Object.assign({}, p.emitters[id], override[id] || {}); const em = DAU.registerEmitter(id, { x: d.x || 0, y: d.y || 0, z: d.z || 0, twoD: !!d.twoD, label: d.label, switches: Object.assign({}, d.switches), rtpc: Object.assign({}, d.rtpc) });
    if (em._playing) continue; em._playing = true; for (const ev of d.play || []) DAU.post(ev, d.twoD ? null : em, null);
  }
};

/* ------------------------------------------------------------------ live link (BroadcastChannel) */
const link = DAU.link = { ch: null, role: null, handlers: [], peer: false };
DAU.connect = function (opts) {
  opts = opts || {}; if (link.ch) return link; if (!root.BroadcastChannel) return null;
  link.role = opts.role || 'game'; S.role = link.role; link.ch = new BroadcastChannel('demesne-audio');
  link.ch.onmessage = e => { const m = e.data || {}; S.peerSeen = S.time; link.peer = true; try { onLink(m); } catch (err) { console.warn('DAU link', err); } link.handlers.forEach(h => h(m)); };
  link.send({ t: 'hello', role: link.role });
  return link;
};
link.send = m => { if (link.ch) try { link.ch.postMessage(m); } catch (e) { } };
link.on = h => { link.handlers.push(h); };
function onLink(m) {
  if (link.role === 'game') {
    switch (m.t) {
      case 'hello': if (!m.ack && m.role === 'studio') link.send({ t: 'hello', role: 'game', ack: true }); break;
      case 'getProject': link.send({ t: 'project', project: S.project, from: 'game' }); break;
      case 'project': if (m.project && m.from !== 'game') { DAU.loadProject(m.project); if (DAU.onProjectUpdate) DAU.onProjectUpdate(S.project); } break;
      case 'assets': for (const k in S.assetState) if (S.assetState[k] === 'missing') S.assetState[k] = null; DAU.loadAssets(); break;
      case 'reloadAsset': delete S.assets[m.name]; S.assetState[m.name] = null; DAU.loadAsset(m.name, true); break;
      case 'post': DAU.post(m.event, m.pos || (m.emitter ? m.emitter : null), m.params); break;
      case 'stopAll': DAU.stopAll(m.fade || .1); break;
      case 'rtpc': DAU.setRTPC(m.name, m.value, m.emitter); break;
      case 'switch': DAU.setSwitch(m.group, m.value, m.emitter); break;
      case 'state': DAU.setState(m.group, m.value); break;
      case 'bus': { const b = P().buses[m.name]; if (b) { Object.assign(b, m.patch); S.dirtyBus = true; syncBuses(); } break; }
    }
  }
}
function linkTick(dt) {
  if (!link.ch || link.role !== 'game') return; S.linkAcc += dt; if (S.linkAcc < .1) return; S.linkAcc = 0;
  if (S.time - S.peerSeen > 6) return;     // nobody listening
  const L = S.listener, st = DAU.stats(), ems = []; for (const k in S.emitters) { const e = S.emitters[k]; ems.push({ id: k, x: +e.x.toFixed(2), y: +e.y.toFixed(2), z: +e.z.toFixed(2), occ: +e.occ.toFixed(2) }); }
  link.send({ t: 'telemetry', listener: { x: L.x, y: L.y, z: L.z, fx: L.fx, fz: L.fz }, emitters: ems, stats: st });
}
DAU.disconnect = () => { if (link.ch) { link.ch.close(); link.ch = null; link.peer = false; S.role = 'local'; } };

/* ------------------------------------------------------------------ authoring helpers (used by studio) */
DAU.newSound = (o) => Object.assign({ bus: 'sfx', vol: 0, pitch: 0, priority: 50, loop: false, spatial: true, pan: 'hrtf', att: { curve: 'inverse', min: 2, max: 100, rolloff: 1, absorb: .2, doppler: 0, spread: 0 }, rand: {}, source: { type: 'synth', recipe: { layers: [{ t: 'osc', wave: 'sine', f: 440, d: .3, g: .3 }] } } }, o || {});
DAU.newContainer = (kind, o) => Object.assign({ kind, bus: 'sfx', vol: 0, pitch: 0, priority: 50, loop: false, children: [], rand: {} }, kind === 'scatter' ? { scatter: { interval: [1, 3], radius: [4, 12], height: [0, 3], gate: [] } } : {}, kind === 'switch' ? { switch: { group: '', default: '', map: {} } } : {}, kind === 'blend' ? { blend: { rtpc: '' } } : {}, kind === 'random' ? { random: { mode: 'random', avoid: 1 } } : {}, kind === 'sequence' ? { sequence: { mode: 'step' } } : {}, o || {});
DAU.nodeExists = n => !!findNode(n);
DAU.REVERB_PRESETS = REVERB_PRESETS;
DAU.db2lin = db2lin; DAU.lin2db = lin2db;
DAU.renameRefs = function (kind, from, to) {   // keep references valid when the studio renames something
  const p = P();
  if (kind === 'node') { for (const c of Object.values(p.containers)) { for (const ch of c.children || []) if (ch.ref === from) ch.ref = to; if (c.switch && c.switch.map) for (const k in c.switch.map) if (c.switch.map[k] === from) c.switch.map[k] = to; }
    for (const e of Object.values(p.events)) for (const a of e.actions || []) if (a.target === from) a.target = to; }
};
DAU.dispose = function () { for (const v of S.voices.slice()) removeVoice(v); S.insts.length = 0; };
})(typeof window !== 'undefined' ? window : globalThis);
