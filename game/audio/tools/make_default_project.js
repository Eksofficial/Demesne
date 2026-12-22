// Generates ../default_project.json and ../default_project.js: the game's original synthesised audio re-expressed as DAU data.
// Run: node make_default_project.js
const fs = require('fs'), path = require('path');
const WK = 2.1, CK = 1.2, RW = 2.3;
const riverX = z => WK * (6 + 2.6 * Math.sin(-z / WK * .16 + .6) + 1.2 * Math.sin(-z / WK * .37));
const HOUSE = { x: -3.2 * CK, z: -11.5 * CK }, FIRE = { x: -.6 * CK, z: -5.4 * CK };
const MINE = { x: 25.5 * WK - 12, z: 13 * WK - 10 }, MILLz = -19.5 * WK, MILL = { x: riverX(MILLz) - RW - 2.3, z: MILLz };
const r2 = x => Math.round(x * 100) / 100;

// layer helpers: B = noise burst, T = tone, LOOP = continuous noise
const B = (at, d, type, f, q, g, a = .003, extra = {}) => Object.assign({ t: 'noise', at, a, d, g, filt: [{ type, f, q }] }, extra);
const T = (at, f, d, g, wave = 'sine', f2, a = .005, extra = {}) => { const o = Object.assign({ t: 'osc', wave, at, f, d, g, a }, extra); if (f2 != null) o.f2 = f2; return o; };
const clean = o => JSON.parse(JSON.stringify(o, (k, v) => (k === 'at' && v === 0) ? undefined : v));
const LOOP = (noise, filt, g, extra = {}) => Object.assign({ t: 'noise', noise, loop: true, g, filt }, extra);
const ATT = (min, rolloff, max = 120, extra = {}) => Object.assign({ curve: 'inverse', min, max, rolloff, absorb: .25, doppler: 0, spread: 0 }, extra);

const sounds = {}, containers = {}, events = {};
function snd(name, layers, o = {}) {
  const s = Object.assign({ bus: 'sfx', vol: 0, pitch: 0, priority: 50, loop: false, spatial: true, pan: 'hrtf', att: ATT(2.2, 1.1), rand: {}, source: { type: 'synth', recipe: { layers: layers.map(clean) } } }, o);
  if (o.vars) { s.source.recipe.vars = o.vars; delete s.vars; }
  sounds[name] = s; return s;
}
const ev = (name, target) => { events[name] = { actions: [{ type: 'play', target: target || name }] }; };
const UI = { bus: 'ui', spatial: false, priority: 70 }, TW = { rand: { pitch: [-25, 25] } };

// ---- one-shots (ported 1:1 from the old S table) ----
snd('chop', [B(0, .12, 'bandpass', 1800, 1.5, .9), T(0, 170, .22, .8, 'sine', 70), B(.01, .25, 'lowpass', 500, .7, .4)], TW);
snd('fall', [Object.assign(T(0, [90, 150], .25, .15, 'sawtooth', 60), { rep: { n: 6, every: .09 } }), B(.9, 1.1, 'lowpass', 260, .8, 1.2, .02), B(.95, .6, 'bandpass', 1400, .8, .4, .01)], { att: ATT(4, 1, 140) });
snd('dig', [B(0, .18, 'bandpass', 900, .9, .9), B(.05, .3, 'lowpass', 300, .7, .7)], TW);
snd('plant', [B(0, .1, 'lowpass', 700, .7, .5), B(.18, .1, 'lowpass', 600, .7, .4), T(.25, 880, .18, .08)]);
snd('water', [B(0, '$dur', 'bandpass', 1600, 2, .55, .15, { filt: [{ type: 'bandpass', f: 1600, f2: 2600, q: 2, T: '$dur' }] })]);
snd('harvest', [B(0, .15, 'bandpass', 600, 1, .6), T(.08, 320, .2, .5, 'sine', 180)]);
snd('coin', [T(0, 1320, .25, .18, 'triangle'), T(.09, 1760, .45, .18, 'triangle')], UI);
snd('buy', [T(0, 660, .2, .15, 'triangle'), T(.1, 990, .35, .15, 'triangle')], UI);
snd('combo', [T(0, 440, .16, .32, 'triangle', 660), T(.05, 660, .2, .18, 'sine', 880)], { rtpc: [{ target: 'pitch', rtpc: 'comboLevel', points: [[0, 0], [12, 3631]] }] });
snd('thunder', [B(0, 2.6, 'lowpass', 160, .7, .5, .2)], { spatial: false, priority: 80 });
snd('warm', [B(0, 1.1, 'lowpass', 500, .6, .5, .3)]);
snd('deny', [T(0, 220, .18, .12, 'triangle', 180)], UI);
snd('door', [T(0, 180, .4, .2, 'sawtooth', 120), B(.35, .2, 'lowpass', 400, .7, .6)]);
for (const [id, f] of [['wren', 660], ['ada', 440], ['bram', 520], ['default', 560]]) snd('blip_' + id, [T(0, [f * .92, f * 1.08], .06, .05, 'triangle')], { bus: 'voice', spatial: false, priority: 60 });
containers.blip = { kind: 'switch', bus: 'voice', vol: 0, pitch: 0, priority: 60, loop: false, rand: {}, children: ['wren', 'ada', 'bram', 'default'].map(i => ({ ref: 'blip_' + i })), switch: { group: 'Speaker', default: 'default', map: { wren: 'blip_wren', ada: 'blip_ada', bram: 'blip_bram', default: 'blip_default' } } };
snd('pop', [T(0, [700, 900], .08, .12, 'sine', 1400)], UI);
snd('tick', [T(0, 988, .12, .14, 'triangle'), T(.08, 1318, .3, .14, 'triangle')], UI);
snd('level', [...[587, 740, 880, 1175].map((f, i) => T(i * .09, f, .5, .12, 'triangle')), T(.36, 1480, .9, .08, 'sine')], UI);
snd('find', [...[1318, 1568, 1976, 2637].map((f, i) => T(i * .06, f, .6, .07, 'sine')), B(0, .5, 'highpass', 6000, .7, .08, .01)], UI);
snd('mine', [T(0, [1900, 2200], .18, .35, 'triangle', 1500), T(0, 2900, .08, .15, 'square', 2400), B(0, .1, 'bandpass', 3200, 2, .6), B(.01, .22, 'lowpass', 420, .7, .5)], TW);
snd('crack', [B(0, .45, 'lowpass', 700, .7, 1.1, .004), Object.assign(T(.03, [1200, 2600], .1, .12, 'triangle', 900), { rep: { n: 5, every: .05 } }), T(0, 80, .35, .7, 'sine', 45)]);
snd('slash', [B(0, .22, 'bandpass', 900, 1.6, .7, .02, { filt: [{ type: 'bandpass', f: 900, f2: 4200, q: 1.6, sweep: 'exp', T: .2 }] })]);
snd('snip', [B(0, .12, 'highpass', 2600, .8, .45), B(.04, .1, 'bandpass', 1400, 1.2, .3)]);
snd('thud', [T(0, 70, .5, .9, 'sine', 38), B(0, .5, 'lowpass', 240, .8, 1.1, .004), B(.03, .35, 'bandpass', 900, .7, .35)], TW);
snd('pet', [T(0, 660, .16, .09, 'sine', 760), T(.12, 880, .22, .09, 'sine', 990), T(.26, 1175, .4, .07), B(0, .5, 'lowpass', 300, .7, .25, .1)]);
snd('moo', [{ t: 'osc', wave: 'sawtooth', f: 150, f2: 110, fsweep: 'lin', T: .9, a: .15, d: 1, g: .35, filt: [{ type: 'lowpass', f: 420, q: 2 }] }], { att: ATT(3, 1, 140) });
snd('splash', [B(0, .35, 'bandpass', 1500, .7, .5, .005), B(.02, .25, 'highpass', 3500, .7, .2)]);
snd('cat', [{ t: 'osc', wave: 'triangle', f: 520, f2: 900, fsweep: 'lin', T: .5, a: .08, d: .45, g: .16, filt: [{ type: 'bandpass', f: 1400, q: 2 }] }], { att: ATT(2, 1, 60) });
snd('quack', [{ t: 'osc', wave: 'sawtooth', f: 520, f2: 380, T: .1, a: .01, d: .12, g: .3, rep: { n: 2, every: .16 }, filt: [{ type: 'bandpass', f: 1100, q: 3 }] }]);
snd('whoosh', [B(0, .2, 'bandpass', 500, 1.2, .35, .04, { filt: [{ type: 'bandpass', f: 500, f2: 1800, q: 1.2, sweep: 'exp', T: .18 }] })]);
snd('clang', [T(0, [620, 638.6], .35, .16, 'triangle'), T(0, [1711, 1762], .27, .08, 'triangle'), T(0, [3348, 3448], .19, .0533, 'triangle'), B(0, .06, 'bandpass', 4200, 1.5, .5, .002), T(0, 110, .18, .5, 'sine', 60)]);
snd('gob', [{ t: 'osc', wave: 'square', f: [380, 640], f2rel: { choice: [1.5, .7] }, T: .09, a: .01, d: .09, g: .22, rep: { n: [2, 4], every: .11 }, filt: [{ type: 'bandpass', f: [1500, 2400], q: 4 }] }]);
snd('gobhit', [{ t: 'osc', wave: 'sawtooth', f: 900, f2: 520, T: .18, a: .01, d: .2, g: .4, filt: [{ type: 'bandpass', f: 1700, q: 3 }] }, B(0, .12, 'lowpass', 400, .7, .6)]);
snd('gobdie', [{ t: 'osc', wave: 'sawtooth', f: 1000, f2: 180, T: .6, a: .01, d: .6, g: .4, filt: [{ type: 'bandpass', f: 1400, q: 2.5 }] }, T(.45, 70, .4, .8, 'sine', 40), B(.45, .4, 'lowpass', 260, .8, .9, .004), ...[1568, 2093, 2637].map((f, i) => T(.6 + i * .07, f, .3, .05, 'triangle'))]);
snd('hurt', [T(0, 95, .25, .6, 'sine', 55), B(0, .15, 'lowpass', 600, .7, .5, .003), { t: 'osc', wave: 'sawtooth', at: .02, f: 240, f2: 150, T: .2, a: .02, d: .2, g: .12, filt: [{ type: 'bandpass', f: 700, q: 2 }] }], { spatial: false, priority: 75 });
snd('stack', [Object.assign(T(0, [240, 360], .08, .3, 'sine', 180), { rep: { n: 4, every: .09 } }), Object.assign(B(0, .05, 'bandpass', [1200, 1800], 2, .25, .002), { rep: { n: 4, every: .09 } })]);
snd('owl', [[0, .35], [.5, .18], [.75, .5]].map(([o, L]) => ({ t: 'osc', wave: 'sine', at: o, f: 420, f2: 380, fsweep: 'lin', T: L, a: .06, d: L, g: .16 })), { att: ATT(3, .9, 160) });
snd('rooster', [[0, .14, 600, 760], [.18, .14, 700, 820], [.36, .6, 820, 560]].map(([o, L, f1, f2]) => ({ t: 'osc', wave: 'sawtooth', at: o, f: f1, f2, fsweep: 'lin', T: L, a: .02, d: L, g: .25, filt: [{ type: 'bandpass', f: 1300, q: 3 }] })), { att: ATT(4, .8, 200) });
snd('drip', [T(0, [1400, 2800], .12, .12, 'sine', 2800, .005, { f2rel: 1.6 })].map(l => { delete l.f2; return l; }), { att: ATT(2, 1.3, 40) });
snd('creak', [{ t: 'osc', wave: 'sawtooth', f: [90, 120], f2: 70, fsweep: 'lin', T: .5, a: .1, d: .5, g: .12, filt: [{ type: 'bandpass', f: 900, q: 6 }] }], { att: ATT(2, 1.2, 45) });
snd('bird', [{ t: 'osc', wave: 'sine', f: { base: '$b', mul: [1, 1.2] }, f2rel: [.7, 1.3], T: .08, a: .005, d: .08, g: .07, rep: { n: [2, 5], every: .13 } }], { vars: { b: [2400, 4000] }, att: ATT(2.2, 1.1, 90) });
snd('bleat', [{ t: 'osc', wave: 'sawtooth', f: 118, f2: 96, fsweep: 'lin', T: 1.1, a: .18, d: 1.2, g: .4, fm: { f: 5, depth: 3 }, filt: [{ type: 'lowpass', f: 520, q: 1.2 }] }], { att: ATT(3, 1, 140) });
// footsteps: one sound per surface, a Switch container picks by the emitter's / global Surface switch
const ST = { priority: 30, maxInstances: 4, limit: 'oldest', rand: { pitch: [-35, 35] } };
snd('step_wood', [T(0, [150, 190], .09, .16, 'sine', 110), B(0, .05, 'bandpass', [700, 900], 1.4, .16), B(.02, .08, 'bandpass', 2400, 2, .04)], Object.assign({ spatial: false }, ST));
snd('step_stone', [B(0, .045, 'bandpass', [2600, 3500], 2.2, .13, .002), B(.01, .09, 'lowpass', 500, .7, .1)], Object.assign({ spatial: false }, ST));
snd('step_dirt', [B(0, .09, 'bandpass', [900, 1300], .9, .15, .004), B(.03, .06, 'highpass', 3000, .8, .04)], Object.assign({ spatial: false }, ST));
snd('step_grass', [B(0, .11, 'lowpass', [650, 900], .7, .16, .01), B(.02, .08, 'bandpass', [2200, 3000], 1.2, .05, .01)], Object.assign({ spatial: false }, ST));
containers.step = { kind: 'switch', bus: 'sfx', vol: 0, pitch: 0, priority: 30, loop: false, rand: {}, children: ['wood', 'stone', 'dirt', 'grass'].map(s => ({ ref: 'step_' + s })), switch: { group: 'Surface', default: 'grass', map: { wood: 'step_wood', stone: 'step_stone', dirt: 'step_dirt', grass: 'step_grass' } } };

// the village bell (dawn and dusk, struck by mods/finish.js): four inharmonic partials of 196 Hz
snd('bell', [[1, 1], [2.76, .45], [5.4, .25], [8.93, .12]].map(([r, a]) => ({ t: 'osc', wave: 'sine', f: r2(196 * r), g: r2(.15 * a), a: .01, d: 4.5, filt: [{ type: 'lowpass', f: 2200 }] })), { spatial: false, priority: 80 });

// ---- ambience loops ----
const AMB = { bus: 'ambience', loop: true, priority: 40 };
snd('fire_loop', [LOOP('crackle', [{ type: 'highpass', f: 700 }], .9), LOOP('brown', [{ type: 'lowpass', f: 380 }], .5)], Object.assign({ att: ATT(1.6, 1.4) }, AMB));
snd('mill_loop', [LOOP('brown', [{ type: 'bandpass', f: 650, q: .8 }], 1)], Object.assign({ att: ATT(2, 1.3), rtpc: [{ target: 'gain', rtpc: 'millRunning', points: [[0, 0], [1, 1.1]] }] }, AMB));
snd('river_loop', [LOOP('brown', [{ type: 'highpass', f: 250 }, { type: 'bandpass', f: 800, q: .6, lfo: { f: .3, depth: 160 } }], 1.6), LOOP('white', [{ type: 'bandpass', f: 2600, q: 1.2 }], .05)], Object.assign({ att: ATT(3, 1.0) }, AMB));
snd('mine_loop', [LOOP('brown', [{ type: 'lowpass', f: 120 }], .6), LOOP('crackle', [{ type: 'highpass', f: 1200 }], .35)], Object.assign({ att: ATT(2.5, 1.4) }, AMB));
snd('house_loop', [LOOP('brown', [{ type: 'lowpass', f: 160 }], .25)], Object.assign({ att: ATT(1.5, 1.6) }, AMB));
snd('wind_loop', [LOOP('white', [{ type: 'bandpass', f: 520, q: .5 }, { type: 'lowpass', f: 1400 }], .12)], Object.assign({ spatial: false, rtpc: [{ target: 'gain', rtpc: 'wind', points: [[0, 0], [1, 1]] }] }, AMB));
snd('rain_loop', [LOOP('white', [{ type: 'highpass', f: 1200 }, { type: 'lowpass', f: 6000 }], .5), LOOP('crackle', [{ type: 'highpass', f: 2500 }], .25)], Object.assign({ spatial: false, rtpc: [{ target: 'gain', rtpc: 'rain', points: [[0, 0], [1, .55]] }] }, AMB));
snd('crickets_loop', [0, 1, 2].map(i => ({ t: 'osc', wave: 'sine', loop: true, f: 4200 + i * 380, g: .022, pan: [-.6, .1, .7][i], am: [{ f: 13 + i * 3.7, depth: .5, wave: 'square' }, { f: .7 + i * .31, depth: .5, wave: 'sine' }] })), Object.assign({ spatial: false, rtpc: [{ target: 'gain', rtpc: 'crickets', points: [[0, 0], [1, 1]] }] }, AMB));
snd('music_dance', [], { bus: 'music', loop: true, spatial: false, priority: 95, fadeIn: 1.2, fadeOut: 2, source: { type: 'tune', tune: 'dance' } });
// scatter containers: continuous random one-shots around an emitter
const SC = (children, scatter, o = {}) => Object.assign({ kind: 'scatter', bus: 'ambience', vol: 0, pitch: 0, priority: 30, loop: true, rand: {}, children: children.map(r => ({ ref: r, weight: 1 })), scatter }, o);
containers.birds_scatter = SC(['bird'], { interval: [1.5, 6.5], radius: [8, 20], height: [4, 4.01], gate: [{ rtpc: 'night', max: .5 }, { rtpc: 'cave', max: .5 }] });
containers.owls_scatter = SC(['owl'], { interval: [6, 30], radius: [12, 30], height: [6, 6.01], gate: [{ rtpc: 'night', min: .5 }, { rtpc: 'cave', max: .5 }] });
containers.bleats_scatter = SC(['bleat'], { interval: [9, 23], radius: [0, 4], height: [0, .01], gate: [{ rtpc: 'night', max: .5 }] }, { bus: 'sfx' });
containers.mine_drips = SC(['drip'], { interval: [.8, 3], radius: [0, 6], height: [0, .01], gate: [{ rtpc: 'cave', min: .2 }] }, { bus: 'sfx' });
containers.mill_creaks = SC(['creak'], { interval: [2.5, 5.5], radius: [0, .01], height: [0, .01], gate: [{ rtpc: 'millRunning', min: .5 }] }, { bus: 'sfx' });

// ---- the two valleys ----
const V = (min, rtpc, extra = {}) => Object.assign({ spatial: false, rtpc: [{ target: 'gain', rtpc, points: [[0, 0], [min, 1], [1, 1]] }] }, AMB, extra);
// marsh: slow black water, gas bubbling up, reeds whispering
snd('marsh_loop', [LOOP('brown', [{ type: 'lowpass', f: 260, lfo: { f: .11, depth: 90 } }], .55), LOOP('crackle', [{ type: 'bandpass', f: 420, q: 6 }], .5), LOOP('white', [{ type: 'bandpass', f: 3100, q: 2.5, lfo: { f: .23, depth: 600 } }], .018)], V(.8, 'marsh'));
// Frostpeak: a thin whistling wind that swells and drops
snd('frost_loop', [LOOP('white', [{ type: 'bandpass', f: 900, q: 9, lfo: { f: .09, depth: 260 } }], .5), LOOP('white', [{ type: 'bandpass', f: 1750, q: 14, lfo: { f: .061, depth: 420 } }], .24), LOOP('white', [{ type: 'highpass', f: 4200 }], .025)], V(.8, 'frost'));
// aurora: a soft high chord that breathes
snd('aurora_loop', [523.25, 783.99, 987.77, 1318.5].map((f, i) => ({ t: 'osc', wave: 'sine', loop: true, f: f + i * .4, g: .03 - i * .004, pan: [-.5, .4, -.2, .6][i], am: [{ f: .13 + i * .07, depth: .8, wave: 'sine' }] })), V(1, 'aurora'));
snd('frog', [Object.assign(T(0, 190, .09, .35, 'square', 130), { rep: { n: 3, every: .11 }, filt: [{ type: 'lowpass', f: 900 }] })], { bus: 'ambience', rand: { pitch: [-500, 400], vol: [-6, 0] }, att: ATT(3, 1) });
snd('bubble', [T(0, 260, .09, .3, 'sine', 620), T(.14, 340, .07, .2, 'sine', 760)], { bus: 'ambience', rand: { pitch: [-400, 400], vol: [-6, 0] } });
snd('icecrack', [B(0, .05, 'highpass', 3000, .8, .5), B(.07, .25, 'bandpass', 1100, 6, .5), T(.02, 2100, .18, .08, 'triangle', 700)], { bus: 'ambience', rand: { pitch: [-500, 300], vol: [-8, 0] }, att: ATT(3, 1) });
snd('chime', [T(0, 1568, 1.2, .14), T(.16, 2093, 1.4, .1), T(.34, 2637, 1.6, .06)], { bus: 'ambience', rand: { pitch: [-200, 200], vol: [-6, 0] }, att: ATT(4, 1) });
snd('wisp', [T(0, 880, .5, .22), T(.08, 1318.5, .6, .18), T(.18, 1760, .9, .16), T(.3, 2637, 1.1, .08), B(0, .4, 'highpass', 5000, .7, .08)]);
snd('gate', [B(0, .9, 'lowpass', 220, .9, 1.2, .05), Object.assign(T(0, 90, .14, .5, 'sawtooth', 60), { rep: { n: 5, every: .13 } }), B(.7, .35, 'bandpass', 700, 1.2, .8), T(.95, 392, .7, .16, 'triangle'), T(1.1, 587, .9, .14, 'triangle')]);
containers.marsh_life = SC(['frog', 'frog', 'bubble'], { interval: [.9, 4], radius: [3, 12], height: [0, .01], gate: [{ rtpc: 'marsh', min: .4 }] });
containers.marsh_lights = SC(['chime'], { interval: [5, 12], radius: [4, 14], height: [1, 1.01], gate: [{ rtpc: 'marsh', min: .4 }, { rtpc: 'night', min: .5 }] });
containers.frost_life = SC(['icecrack'], { interval: [4, 11], radius: [5, 18], height: [0, .01], gate: [{ rtpc: 'frost', min: .4 }] });

// ---- the pot, the water and the caves ----
snd('bite', [T(0, 880, .1, .2, 'sine', 1500), B(.03, .2, 'bandpass', 1800, .9, .5), T(.14, 1320, .18, .16, 'triangle')], UI);
snd('reel', [Object.assign(T(0, [520, 600], .03, .12, 'square', 420), { rep: { n: 6, every: .05 }, filt: [{ type: 'bandpass', f: 1800, q: 3 }] })], UI);
snd('catch', [B(0, .3, 'bandpass', 1500, .7, .45), T(.08, 784, .2, .14, 'triangle'), T(.18, 1175, .4, .14, 'triangle')], UI);
snd('escape', [T(0, 520, .35, .14, 'triangle', 240), B(.05, .25, 'bandpass', 900, .8, .3)], UI);
snd('legend', [...[392, 523, 659, 784, 1047].map((f, i) => T(i * .13, f, .8, .13, 'triangle')), ...[1047, 1319, 1568].map(f => T(.7, f, 1.6, .06, 'sine'))], UI);
snd('chopk', [B(0, .05, 'bandpass', 1300, 1.6, .7, .002), T(0, 210, .07, .4, 'sine', 120)], TW);
snd('perfect', [T(0, 1175, .14, .15, 'triangle'), T(.06, 1568, .3, .12, 'sine')], UI);
snd('sizzle', [B(0, .9, 'highpass', 3800, .7, .22, .06), Object.assign(B(.05, .03, 'bandpass', [1500, 3000], 3, .35, .002), { rep: { n: 7, every: .11 } })]);
snd('squish', [T(0, [160, 220], .22, .5, 'sine', 80), B(0, .14, 'lowpass', 500, 1.5, .5, .01)], TW);
snd('swell', [{ t: 'osc', wave: 'sine', f: 120, f2: 380, T: .9, a: .2, d: .9, g: .28 }, B(.1, .8, 'bandpass', 600, 2, .2, .3)]);
snd('puff', [B(0, .7, 'bandpass', 900, .5, .8, .01), B(.05, .5, 'lowpass', 300, .7, .6, .01)]);
snd('rumble', [B(0, .8, 'lowpass', 140, .9, 1, .25), Object.assign(T(.1, 70, .08, .25, 'sawtooth', 50), { rep: { n: 7, every: .09 } })]);
snd('roll', [B(0, .7, 'lowpass', 300, .8, .9, .02), Object.assign(B(0, .04, 'bandpass', [700, 1400], 2, .4, .002), { rep: { n: 9, every: .075 } })]);
snd('orb', [T(0, 740, .35, .16, 'sine', 1480), T(.02, 370, .4, .1, 'triangle', 740)]);
snd('roar', [{ t: 'osc', wave: 'sawtooth', f: 130, f2: 70, T: .9, a: .08, d: .9, g: .4, filt: [{ type: 'lowpass', f: 600, q: 3 }] }, B(0, .7, 'lowpass', 250, .8, .7, .1)], { att: ATT(4, 1) });
snd('chest', [T(0, 150, .2, .3, 'sawtooth', 210), B(.12, .2, 'lowpass', 600, .7, .5), T(.28, 1047, .4, .12, 'triangle'), T(.4, 1568, .6, .1, 'triangle')]);
snd('shrine', [...[523, 784, 1047, 1319].map((f, i) => T(i * .11, f, 1.5, .09, 'sine')), B(0, 1.2, 'highpass', 5000, .7, .04, .3)]);
[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => snd('chime' + (i + 1), [T(0, f, 1, .22, 'sine'), T(0, f * 2.76, .35, .05, 'sine')]));

// ---- events: one per old S entry, named after it ----
const names = ['chop', 'fall', 'dig', 'plant', 'water', 'harvest', 'coin', 'buy', 'combo', 'thunder', 'warm', 'deny', 'door', 'pop', 'tick', 'level', 'find', 'mine', 'crack', 'slash', 'snip', 'thud', 'pet', 'moo', 'splash', 'quack', 'whoosh', 'clang', 'gob', 'gobhit', 'gobdie', 'hurt', 'stack', 'owl', 'rooster', 'drip', 'creak', 'bird', 'bleat', 'wisp', 'gate', 'bell', 'bite', 'reel', 'catch', 'escape', 'legend', 'chopk', 'perfect', 'sizzle', 'squish', 'swell', 'puff', 'rumble', 'roll', 'orb', 'roar', 'chest', 'shrine', 'chime1', 'chime2', 'chime3', 'chime4'];
names.forEach(n => ev(n));
ev('step'); ev('blip');
for (const [e, t] of [['fire_loop', 'fire_loop'], ['mill_loop', 'mill_loop'], ['river_loop', 'river_loop'], ['mine_loop', 'mine_loop'], ['house_loop', 'house_loop'], ['wind_loop', 'wind_loop'], ['rain_loop', 'rain_loop'], ['crickets_loop', 'crickets_loop'], ['birds', 'birds_scatter'], ['owls', 'owls_scatter'], ['bleats', 'bleats_scatter'], ['mine_drips', 'mine_drips'], ['mill_creaks', 'mill_creaks'], ['marsh_loop', 'marsh_loop'], ['frost_loop', 'frost_loop'], ['aurora_loop', 'aurora_loop'], ['marsh_life', 'marsh_life'], ['marsh_lights', 'marsh_lights'], ['frost_life', 'frost_life']]) ev(e, t);
// day and dusk/night music: two looping tracks cross-faded by the hour (the synthesised dance tune is their fallback and plays at the fair)
const _tune = { type: 'tune', tune: 'dance' };
snd('music_main', [], { bus: 'music', loop: true, spatial: false, priority: 95, fadeIn: 2.5, fadeOut: 3, source: _tune, rtpc: [{ target: 'gain', rtpc: 'timeOfDay', points: [[0, 0], [5, 0], [7, 1], [17, 1], [19.5, 0], [24, 0]] }] });
snd('music_dusk', [], { bus: 'music', loop: true, spatial: false, priority: 95, fadeIn: 2.5, fadeOut: 3, source: _tune, rtpc: [{ target: 'gain', rtpc: 'timeOfDay', points: [[0, 1], [5, 1], [7, 0], [17, 0], [19.5, 1], [24, 1]] }] });
// the second, calmer wind: the strong loop fades in with the gust level, this one fades out
snd('wind_soft_loop', [LOOP('white', [{ type: 'bandpass', f: 380, q: .5 }, { type: 'lowpass', f: 900 }], .08)], Object.assign({ spatial: false, rtpc: [{ target: 'gain', rtpc: 'wind', points: [[0, 1], [.7, .25], [1, 0]] }] }, AMB));
ev('cat');
ev('pickup', 'harvest');   // gathering a witch's herb
// weather is not heard inside the mine
for (const n of ['wind_loop', 'wind_soft_loop', 'rain_loop']) sounds[n].rtpc.push({ target: 'gain', rtpc: 'cave', points: [[0, 1], [1, 0]] });
sounds.fire_loop.vol = (sounds.fire_loop.vol || 0) - 7;
sounds.wind_loop.vol = (sounds.wind_loop.vol || 0) - 6; sounds.wind_soft_loop.vol = (sounds.wind_soft_loop.vol || 0) - 6;   // both winds sit 6 dB lower   // the campfire sits 7 dB under the other ambiences
events.wind_loop = { actions: [{ type: 'play', target: 'wind_loop' }, { type: 'play', target: 'wind_soft_loop' }] };
events.music_start = { actions: [{ type: 'play', target: 'music_main' }, { type: 'play', target: 'music_dusk' }], maxInstances: 2, limit: 'drop' };
events.music_stop = { actions: [{ type: 'stop', target: 'music_main', fade: 2 }, { type: 'stop', target: 'music_dusk', fade: 2 }, { type: 'stop', target: 'music_dance', fade: 2 }] };
events.stop_all = { actions: [{ type: 'stopAll', fade: .3 }] };
events.enter_mine = { actions: [{ type: 'setState', group: 'Place', value: 'Mine' }] };
events.leave_mine = { actions: [{ type: 'setState', group: 'Place', value: 'Outdoors' }] };

const MEL = [[62, 2], [65, 1], [67, 1.5], [69, .5], [67, 1], [65, 1], [64, 1], [62, 1], [64, 2], [60, 1], [62, 2], [65, 1], [69, 1.5], [71, .5], [72, 1], [69, 1], [67, 1], [64, 1], [62, 3], [69, 2], [72, 1], [74, 1.5], [72, .5], [69, 1], [72, 1], [69, 1], [67, 1], [69, 3], [65, 2], [67, 1], [69, 1], [67, 1], [65, 1], [64, 1], [60, 1], [64, 1], [62, 3], [0, 3]];
const BASS = [50, 43, 50, 48, 50, 45, 48, 50, 45, 50, 48, 45, 41, 50, 48, 50, 0].map(m => [m, 3]);
const tunes = { dance: { bpm: 84, lead: 1.5, desc: 'An old dance tune in D dorian: plucked lute, recorder on every other pass, soft drone and tabor.', tracks: [
  { name: 'melody', lead: true, notes: MEL, pattern: [{ at: 0, inst: 'lute', dur: 'note', vel: [.8, 1], pan: .2 }, { at: 0, inst: 'recorder', semi: 12, dur: '0.96', vel: .85, pan: -.2, when: 'odd' }] },
  { name: 'bass', notes: BASS, pattern: [{ at: 0, inst: 'lute', dur: 1.5, vel: .55, pan: -.25 }, { at: 1, inst: 'lute', semi: 7, dur: 1, vel: .35, pan: -.25 }, { at: 2, inst: 'lute', semi: 12, dur: 1, vel: .3, pan: -.25 }, { at: 0, inst: 'tabor', acc: 1, when: 'afterFirst' }, { at: 2, inst: 'tabor', acc: .45, when: 'afterFirst' }] },
  { name: 'drone', inst: 'bourdon', every: 12 }] } };

const dbl = x => 20 * Math.log10(x);
const buses = {
  master: { type: 'bus', volume: +dbl(.45).toFixed(2), parent: null },
  sfx: { type: 'bus', volume: 0, parent: 'master', zoneSend: true }, ambience: { type: 'bus', volume: -8, parent: 'master' },
  music: { type: 'bus', volume: +dbl(.34).toFixed(2), parent: 'master', sends: { rv_hall: .55 }, duck: { by: ['voice'], amount: -2.5, attack: .04, release: .8, threshold: -60 } },
  voice: { type: 'bus', volume: 0, parent: 'master', zoneSend: true }, ui: { type: 'bus', volume: 0, parent: 'master' },
  rv_room: { type: 'reverb', preset: 'room', volume: 0, parent: 'master', predelay: .008, decay: .7, damping: .5, wet: 1 },
  rv_hall: { type: 'reverb', preset: 'hall', volume: 0, parent: 'master', predelay: .02, decay: 2.6, damping: .35, wet: 1 },
  rv_cave: { type: 'reverb', preset: 'cave', volume: 0, parent: 'master', predelay: .035, decay: 2.8, damping: .5, wet: 1 },
  rv_forest: { type: 'reverb', preset: 'forest', volume: 0, parent: 'master', predelay: .045, decay: 1.3, damping: .8, wet: 1 }
};
const rtpcs = {
  rain: { min: 0, max: 1, default: 0, desc: 'rain intensity 0..1' }, wind: { min: 0, max: 1, default: .5, desc: 'wind gust level (slow LFO driven by the game)' },
  night: { min: 0, max: 1, default: 0, desc: '1 at night' }, crickets: { min: 0, max: 1, default: 0, desc: 'dusk/night x outside the mine' },
  cave: { min: 0, max: 1, default: 0, desc: 'how far inside the mine the player is' }, millRunning: { min: 0, max: 1, default: 0 },
  comboLevel: { min: 0, max: 12, default: 0, desc: 'combo level (pitch steps of 1.19x)' }, playerSpeed: { min: 0, max: 8, default: 0 },
  marsh: { min: 0, max: 1, default: 0, desc: 'how far into the Sunken Marsh' }, frost: { min: 0, max: 1, default: 0, desc: 'how far into Frostpeak' }, aurora: { min: 0, max: 1, default: 0, desc: 'northern lights overhead' },
  timeOfDay: { min: 0, max: 24, default: 12 }, distanceToFire: { min: 0, max: 100, default: 50 }
};
const states = {
  Weather: { values: { Clear: {}, Rain: {}, Fog: {}, Snow: {} }, default: 'Clear', transition: 2 },
  Place: { values: { Outdoors: {}, House: { buses: { ambience: { vol: -2, lpf: 8000 } } }, Mine: { buses: { music: { vol: -3, lpf: 5000 } } } }, default: 'Outdoors', transition: 1 },
  TimeOfDay: { values: { Day: {}, Night: {} }, default: 'Day', transition: 4 }
};
const switches = { Surface: { values: ['grass', 'dirt', 'wood', 'stone'], default: 'grass' }, Speaker: { values: ['wren', 'ada', 'bram', 'default'], default: 'default' } };
const zones = {
  mine: { shape: 'box', x: r2(MINE.x), y: 0, z: r2(MINE.z), w: 9, d: 7.2, reverb: 'rv_cave', send: .75, priority: 10, fade: 3, label: 'Mine (cave)' },
  cottage: { shape: 'box', x: r2(HOUSE.x), y: 0, z: r2(HOUSE.z), w: 2.7, d: 3.1, h: 6, reverb: 'rv_room', send: .6, priority: 20, fade: .6, label: 'Cottage interior' }
};
const E = (x, y, z, play, extra = {}) => Object.assign({ x: r2(x), y, z: r2(z), play }, extra);
const emitters = {
  fire: E(FIRE.x, .6, FIRE.z, ['fire_loop']), mill: E(MILL.x + 2, 1, MILL.z, ['mill_loop', 'mill_creaks']), river: E(riverX(0), 0, 0, ['river_loop']),
  mine: E(MINE.x, 1, MINE.z - 3, ['mine_loop']), mine_drips: E(MINE.x, 2.5, MINE.z - 2, ['mine_drips']), house: E(HOUSE.x, 2, HOUSE.z, ['house_loop']),
  wind: E(0, 0, 0, ['wind_loop'], { twoD: true }), rain: E(0, 0, 0, ['rain_loop'], { twoD: true }), crickets: E(0, 0, 0, ['crickets_loop'], { twoD: true }), music: E(0, 0, 0, ['music_start'], { twoD: true }),
  birds: E(0, 0, 0, ['birds', 'owls'], { follow: 'listener', note: 'scatter centre follows the listener' }), paddock: E(-17, 0, -4, ['bleats']),
  marsh: E(0, 0, 0, ['marsh_loop'], { twoD: true }), frost: E(0, 0, 0, ['frost_loop'], { twoD: true }), aurora: E(0, 0, 0, ['aurora_loop'], { twoD: true }),
  valleys: E(0, 0, 0, ['marsh_life', 'marsh_lights', 'frost_life'], { follow: 'listener', note: 'valley wildlife around the listener' })
};
const project = {
  format: 'demesne-audio', version: 1, name: 'Demesne default (synth)', notes: 'The original synthesised game audio expressed as DAU content. Replace any sound source with an imported sample in the studio.',
  assets: {}, settings: { maxVoices: 64, occlusionRate: 10, defaultZone: { reverb: 'rv_forest', send: .05 } },
  buses, rtpcs, states, switches, sounds, containers, events, emitters, zones, tunes, snapshots: { Paused: { time: .5, buses: { music: { vol: -9, lpf: 900 }, sfx: { vol: -12 }, ambience: { vol: -9, lpf: 1200 } } } },
  studio: { walls: [{ x1: r2(HOUSE.x - 2.7), z1: r2(HOUSE.z - 3.2), x2: r2(HOUSE.x + 2.7), z2: r2(HOUSE.z + 3), occlusion: .85, obstruction: 0, label: 'Cottage' }], listener: { x: r2(HOUSE.x + 6), z: r2(HOUSE.z + 8), yaw: 0 } }
};
const out = path.join(__dirname, '..');
// recorded samples: audio/samples/<soundName>.(ogg|wav|mp3) replaces that sound's synth recipe (the recipe stays as the fallback).
// Several takes, <soundName>_1.ogg, <soundName>_2.ogg ..., turn the sound into a random "bag" container that never repeats the last take.
{
  // file name stem -> sound name, for recordings named after what they are rather than after the game's sound
  const ALIAS = { axe_chop: 'chop', bird_chirp: 'bird', buy_item: 'buy', cow: 'moo', duck: 'quack', goblin_attack: 'gob', goblin_death: 'gobdie', pickaxe_hit: 'mine', rock_crack: 'crack', sell_item: 'coin', sheep: 'bleat', shovel_dig: 'dig', sword_whoosh: ['slash', 'whoosh'], watering_can: 'water' };
  const sd = path.join(out, 'samples'), found = {};
  if (fs.existsSync(sd)) for (const f of fs.readdirSync(sd).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))) {
    const m = /^(.+?)(?:[-_](\d+))?\.(ogg|wav|mp3)$/i.exec(f); if (!m) continue;
    let stem = m[1]; if (!sounds[stem] && !ALIAS[stem] && sounds[stem + '_' + m[2]]) stem = stem + '_' + m[2];   // a name that itself ends in a number
    const targets = [].concat(ALIAS[stem] || stem).filter(t => sounds[t]);
    if (!targets.length) { if (f !== 'test') console.log('unmatched sample (no sound called ' + stem + '):', f); continue; }
    for (const t of targets) (found[t] = found[t] || []).push(f);
  }
  for (const name in found) {
    const files = found[name], old = sounds[name];
    const fileSrc = (f, id) => { project.assets[id] = { url: 'samples/' + f }; return { type: 'file', asset: id, start: 0, loopStart: 0, fallback: old.source }; };
    if (files.length === 1 || old.loop === true) { old.source = fileSrc(files[0], name); console.log('sample ->', name, files[0]); continue; }
    const kids = files.map((f, k) => { const id = name + '~' + (k + 1); sounds[id] = Object.assign({}, old, { source: fileSrc(f, id) }); return { ref: id }; });
    containers[name] = { kind: 'random', bus: old.bus, vol: 0, pitch: 0, priority: old.priority, loop: false, rand: {}, maxInstances: old.maxInstances, children: kids, random: { mode: 'bag', avoid: 1 } };
    delete sounds[name]; console.log('samples ->', name, files.length + ' takes');
  }
}
fs.writeFileSync(path.join(out, 'default_project.json'), JSON.stringify(project));
fs.writeFileSync(path.join(out, 'default_project.js'), 'window.DAU_DEFAULT_PROJECT=' + JSON.stringify(project) + ';');
console.log('sounds', Object.keys(sounds).length, 'containers', Object.keys(containers).length, 'events', Object.keys(events).length, 'bytes', JSON.stringify(project).length, 'mine', MINE, 'mill', MILL, 'fire', FIRE, 'house', HOUSE);
