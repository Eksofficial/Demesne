// mod: fishing. Twenty-seven fish that live in particular waters, seasons, weathers and hours, two of them legends;
// a bite you have to answer, then a reeling game where every kind of fish fights its own way; a fish log;
// junk and small treasures; fishing spots in the marsh, on the Frostpeak ice and in cave pools.
DEMESNE_MODS.push(function fishingMod() {
  // ---------- the fish ----------
  // p price, s seasons (0 autumn, 1 winter, 2 spring), w weight, beh how it fights, cm size range, tier 1 common .. 4 legend
  const F = (k, place, one, many, p, c, c2, s, w, beh, cm, tier, hint, o) => ({ k, place, one, many, p, c, c2, s, w, beh, cm, tier, hint, ...o });
  const A = [0, 1, 2];
  const LIST = [
    F('perch', 'river', 'perch', 'perch', 30, '#9AB86A', '#D87A3A', [0, 1, 2], 4, 'calm', [15, 40], 1, 'In the river most of the year'),
    F('roach', 'river', 'roach', 'roach', 18, '#B8C4CC', '#C85A4A', A, 4, 'flit', [10, 30], 1, 'Common in the river'),
    F('ruffe', 'river', 'ruffe', 'ruffe', 16, '#A89A6A', '#7A6A4A', A, 2, 'flit', [8, 18], 1, 'Little and spiny, in the river'),
    F('dace', 'river', 'dace', 'dace', 24, '#C8D0D4', '#8A9AA0', [0, 2], 3, 'flit', [10, 28], 1, 'River, autumn and spring, by daylight', { day: 1 }),
    F('chub', 'river', 'chub', 'chub', 36, '#8A8A72', '#5A5A4A', A, 2, 'calm', [20, 50], 1, 'River, much keener in the rain', { rain: 3 }),
    F('trout', 'river', 'brown trout', 'brown trout', 42, '#B89A6A', '#8A6A3A', [0, 2], 3, 'dart', [20, 60], 2, 'River, autumn and spring'),
    F('grayling', 'river', 'grayling', 'grayling', 55, '#9AA8C0', '#6A5A9A', [0, 1], 2, 'dart', [22, 45], 2, 'River, cold months, by daylight', { day: 1 }),
    F('bream', 'river', 'bream', 'bream', 48, '#C0A868', '#8A743A', [2], 3, 'heavy', [25, 60], 2, 'River in spring, best at dusk', { dusk: 1 }),
    F('eel', 'river', 'eel', 'eels', 60, '#5A5A4A', '#3A3A30', [0, 1], 2, 'wriggle', [40, 100], 2, 'River, autumn and winter, stirs at night', { night: 1 }),
    F('pike', 'river', 'pike', 'pike', 75, '#6E8A5A', '#4E6A3E', [1, 2], 2, 'charge', [45, 110], 3, 'River, winter and spring'),
    F('salmon', 'river', 'salmon', 'salmon', 110, '#E0907A', '#A85A4A', [0], .5, 'charge', [55, 110], 3, 'Runs up the river in autumn, above all in the rain', { rain: 5 }),
    F('lamprey', 'river', 'lamprey', 'lampreys', 90, '#8A6A72', '#5A3A4A', [1, 2], .7, 'wriggle', [25, 50], 3, 'River at night, from midwinter; loves rain', { onlyNight: 1, rain: 2.5 }),
    F('carp', 'river', 'golden carp', 'golden carp', 240, '#F2B84A', '#E0902A', A, .3, 'sulk', [30, 80], 3, 'The rarest of the common river fish'),
    F('stickleback', 'marsh', 'stickleback', 'sticklebacks', 14, '#8A9A6A', '#C85A4A', A, 3, 'flit', [4, 9], 1, 'Marsh water, any time'),
    F('rudd', 'marsh', 'rudd', 'rudd', 40, '#C8A860', '#D8503A', [0, 2], 3, 'flit', [12, 35], 1, 'Marsh, autumn and spring'),
    F('tench', 'marsh', 'tench', 'tench', 55, '#6A7A3A', '#4A5A2A', A, 3, 'sulk', [25, 60], 2, 'Marsh mud, any season'),
    F('mudfish', 'marsh', 'mudfish', 'mudfish', 65, '#8A6A4A', '#5A4A3A', A, 2, 'wriggle', [12, 30], 2, 'Marsh, lively when it rains', { rain: 3 }),
    F('crucian', 'marsh', 'crucian carp', 'crucian carp', 95, '#D0A040', '#8A6A2A', A, 1, 'heavy', [20, 45], 3, 'Marsh, rises after dark', { night: 1 }),
    F('smelt', 'frost', 'ice smelt', 'ice smelt', 30, '#C8E4EC', '#8AB0C0', A, 3, 'flit', [8, 20], 1, 'Through the Frostpeak ice, by day', { day: 1 }),
    F('whitefish', 'frost', 'whitefish', 'whitefish', 55, '#E4ECF0', '#A8B8C4', A, 4, 'calm', [20, 55], 2, 'Through the Frostpeak ice'),
    F('char', 'frost', 'red char', 'red char', 90, '#D86A5A', '#8A3A4A', A, 3, 'dart', [20, 60], 2, 'Frostpeak ice, any season'),
    F('burbot', 'frost', 'burbot', 'burbot', 120, '#7A6A4A', '#4A3A2A', A, 2, 'sulk', [30, 90], 3, 'Frostpeak ice, only after dark', { onlyNight: 1 }),
    F('crayfish', 'cave', 'white crayfish', 'white crayfish', 35, '#E8D8C8', '#C8A898', A, 3, 'sulk', [6, 15], 1, 'Pools deep in the old mine'),
    F('cavefish', 'cave', 'blind cavefish', 'blind cavefish', 60, '#E8C8C8', '#C89898', A, 4, 'calm', [6, 14], 2, 'Pools deep in the old mine'),
    F('glowfin', 'cave', 'glowfin', 'glowfins', 120, '#7CF0D8', '#3AA8B8', A, 1, 'dart', [15, 35], 3, 'A light in the deepest pools'),
    F('whiskers', 'river', 'Old Whiskers', 'Old Whiskers', 0, '#4A4A3A', '#2A2A20', A, 1, 'legend', [150, 220], 4, 'A great shape under the weir: rainy or foggy nights', { onlyNight: 1, need: ['rain', 'fog'], coins: 600, from: 6 }),
    F('winterking', 'frost', 'the Winter King', 'the Winter King', 0, '#BFE8FF', '#5A8AC8', A, 1, 'legend', [120, 190], 4, 'Something crowned under the ice: on snowy days or in the dead of night', { snowOrNight: 1, coins: 800 })
  ];
  const byK = {}; for (const f of LIST) byK[f.k] = f;
  const old = ['perch', 'trout', 'eel', 'pike', 'carp'];
  const fishSvg2 = (b, d, extra) => `<path d="M2 10 Q8 3 14 10 Q8 17 2 10z" fill="${b}"/><path d="M13 10 L19 5 L18 10 L19 15z" fill="${d}"/><path d="M6 6 L11 4 L11 7z" fill="${d}"/><circle cx="5.2" cy="9.3" r="1.1" fill="#222"/>${extra || ''}`;
  const special = {
    crayfish: c => `<path d="M6 9 h8 v5 h-8z M14 11 l4 3 -4 1z" fill="${c}"/><path d="M6 10 L2 5 L5 4 L7 8 M6 13 L1 13 L3 16 L7 14" stroke="${c}" stroke-width="2" fill="none"/><circle cx="12" cy="10.5" r="1" fill="#222"/>`,
    eel: null, lamprey: (c) => `<path d="M2 12 Q6 6 10 11 T18 9" stroke="${c}" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="16.5" cy="8.6" r=".8" fill="#eee"/><circle cx="12" cy="11" r=".6" fill="#eee"/>`
  };
  for (const f of LIST) {
    if (old.includes(f.k) || f.tier === 4) continue;
    ITEMS[f.k] = { n: [f.one, f.many], p: f.p, c: f.c };
    FISHK.push(f.k); if (S[f.k] === undefined) S[f.k] = 0;
  }
  for (const f of LIST) {
    if (f.k === 'eel' || (old.includes(f.k) && NEWICON[f.k])) continue;
    NEWICON[f.k] = special[f.k] ? special[f.k](f.c) : fishSvg2(f.c, f.c2, f.tier === 4 ? '<path d="M5 7 l1 -4 2 3 1 -3 2 4z" fill="#F6D24A"/><path d="M3 11 q-3 3 -1 6 M4 12 q-1 3 1 5" stroke="#ddd" stroke-width=".8" fill="none"/>' : '');
    pixelate(iconSvg(f.k) || NEWICON[f.k], 20).then(u => { if (u) PXI[f.k] = u }).catch(() => { });
  }
  const _ra = reqAvail; reqAvail = function (k) { return byK[k] && !old.includes(k) ? false : _ra(k) };

  // ---------- what the save keeps ----------
  const fill = () => {
    if (!S.fishlog || typeof S.fishlog !== 'object') S.fishlog = {};
    if (!S.fishx || typeof S.fishx !== 'object') S.fishx = { miss: 0, bottle: 0, told: 0 };
    for (const k of old) if (S.seen && S.seen[k] && !S.fishlog[k]) S.fishlog[k] = { n: 1, best: 0 };
  };
  S.fishlog = {}; S.fishx = { miss: 0, bottle: 0, told: 0 };
  SAVEX.push({ save() { }, load() { fill() } });

  // ---------- where can you fish ----------
  const PLACES = { river: 'The river', marsh: 'The marsh', frost: 'The Frostpeak ice', cave: 'Cave pools' };
  const spotsW = [];
  {
    const rr = mulberry(9917), pickAt = (R_, test) => { for (let i = 0; i < 1500; i++) { const x = R_.x0 + 6 + rr() * (R_.x1 - R_.x0 - 12), z = R_.z0 + 6 + rr() * (R_.z1 - R_.z0 - 12); const r = test(x, z); if (r) return r } return null };
    const dryFree = (x, z) => hgt(x, z) > -.1 && !collide(x, z);
    const wood = mat('#8A6A44'), dark = mat('#23404A', { roughness: .2, metalness: .1 }), ice = mat('#DCEEF6', { roughness: .4 });
    const boxG = G.box, box = (g, m, x, y, z, sx, sy, sz, ry) => { const o = mesh(boxG, m, x, y, z, false); o.scale.set(sx, sy, sz); if (ry) o.rotation.y = ry; g.add(o); return o };
    const marsh = BIO.find(b => b.id === 'marsh'), frost = BIO.find(b => b.id === 'frost');
    // only offer a spot that can be walked to: flood the valley from the foot of its pass
    const flood = (R_, x0, z0) => { const st = .6, seen = new Set(), q = [[x0, z0]], key = (x, z) => Math.round((x - x0) / st) + ',' + Math.round((z - z0) / st); seen.add('0,0');
      while (q.length) { const [x, z] = q.pop(); for (const [dx, dz] of [[st, 0], [-st, 0], [0, st], [0, -st]]) { const nx = x + dx, nz = z + dz, k = key(nx, nz); if (seen.has(k) || nx < R_.x0 || nx > R_.x1 || nz < R_.z0 || nz > R_.z1 + 2 || collide(nx, nz)) continue; seen.add(k); q.push([nx, nz]) } }
      return (x, z) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => seen.has(key(x + a * st, z + b * st))) };
    const inMarsh = marsh && flood(marsh, -8.5, marsh.z1 + 1), inFrost = frost && flood(frost, frost.x0 + 1, -18);
    const made = [];
    for (let n = 0; n < 2 && marsh; n++) {
      const s = pickAt(marsh, (x, z) => {
        if (hgt(x, z) > -.6 || made.some(m => Math.hypot(m.x - x, m.z - z) < 20)) return null;
        for (let a = 0; a < 8; a++) { const dx = Math.cos(a * .785), dz = Math.sin(a * .785), sx = x - dx * 2.4, sz = z - dz * 2.4; if (dryFree(sx, sz) && dryFree(sx - dx * .8, sz - dz * .8) && inMarsh(sx, sz) && Math.hypot(sx - 14, sz + 84) > 13) return { x, z, sx, sz, a: Math.atan2(dx, dz) } }
        return null;
      });
      if (!s) continue; made.push(s);
      const g = new THREE.Group(), y = Math.max(hgt(s.sx, s.sz), -.35) + .06;
      for (let i = 0; i < 4; i++) box(g, wood, s.sx + Math.sin(s.a) * i * .42, y, s.sz + Math.cos(s.a) * i * .42, 1.2, .1, .36, s.a);
      box(g, wood, s.sx + Math.cos(s.a) * .7, y + .2, s.sz - Math.sin(s.a) * .7, .14, .8, .14); box(g, wood, s.sx - Math.cos(s.a) * .7, y + .2, s.sz + Math.sin(s.a) * .7, .14, .8, .14);
      scene.add(g); spotsW.push({ place: 'marsh', x: s.sx, z: s.sz, bx: s.x, bz: s.z, by: -.52, g, r: 2.6 });
    }
    if (frost) {
      const s = pickAt(frost, (x, z) => [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].every(([a, b]) => dryFree(x + a, z + b)) && inFrost(x, z) && { x, z });
      if (s) {
        const g = new THREE.Group(), y = hgt(s.x, s.z);
        const d = mesh(new THREE.CircleGeometry(1, 12), dark, s.x, y + .07, s.z, false); d.rotation.x = -Math.PI / 2; g.add(d);
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; box(g, ice, s.x + Math.cos(a) * 1.1, y + .08, s.z + Math.sin(a) * 1.1, .34 + (i % 3) * .08, .2, .34, -a) }
        box(g, wood, s.x + 1.5, y + .28, s.z + .3, .5, .12, .4); box(g, wood, s.x + 1.5, y + .12, s.z + .3, .12, .24, .12);
        scene.add(g); spotsW.push({ place: 'frost', x: s.x, z: s.z, bx: s.x, bz: s.z, by: y + .1, g, r: 2.5 });
      }
    }
  }
  // reeds, spikes and tufts scattered by the valleys must not bury the spots
  for (const px of INSTS) {
    let hit = false;
    for (let i = 0; i < px.mats.length / 16; i++) {
      const x = px.mats[i * 16 + 12], z = px.mats[i * 16 + 14];
      if (!spotsW.some(s => Math.hypot(x - s.x, z - s.z) < (s.place === 'frost' ? 2.6 : 2))) continue;
      hit = true; px.mats.fill(0, i * 16, i * 16 + 16); px.mats[i * 16 + 15] = 1;
    }
    if (hit) fillInst(px);
  }
  const nearSpot = p => {
    const cp = window.__cavePool;
    if (cp && Math.hypot(p.x - cp.x, p.z - cp.z) < 2.7) return { place: 'cave', x: cp.x, z: cp.z, y: hgt(cp.x, cp.z) + .1 };
    for (const s of spotsW) if (Math.hypot(p.x - s.x, p.z - s.z) < s.r) return { place: s.place, x: s.bx, z: s.bz, y: s.by };
    return null;
  };
  const where = () => {
    const s = nearSpot(player.position); if (s) return s;
    const b = bankSpot(player.position); if (b) return { place: 'river', x: b.x, z: b.z, y: -.82 };
    return null;
  };
  const SPOTLABEL = { marsh: 'Fish from the old jetty', frost: 'Drop a line through the ice', cave: 'Fish in the dark pool' };
  EXTRA_T.push((R_, d2, p) => {
    const s = nearSpot(p); if (!s) return;
    if (!S.rod) R_({ label: 'Something stirs in there. A rod from the seed stall would catch it', none: true }); else R_({ kind: 'fish', at: { x: s.x, z: s.z }, label: SPOTLABEL[s.place], tool: 4, cost: 0 });
  });

  // ---------- what bites ----------
  const hr = () => S.min / 60;
  const isNight = () => hr() >= 19 || hr() < 6;
  const season = () => seasonIdx(Math.min(S.day, END_DAY));
  const buff = k => !!(window.__buff && __buff(k));
  const weightOf = f => {
    if (!f.s.includes(season())) return 0;
    const w = S.weather;
    if (f.onlyNight && !isNight()) return 0;
    if (f.need && !f.need.includes(w)) return 0;
    if (f.snowOrNight && !(w === 'snow' || hr() >= 21 || hr() < 6)) return 0;
    if (f.from && S.day < f.from) return 0;
    if (f.tier === 4 && S.fishlog[f.k]) return 0;
    let k = f.w;
    if (f.night && isNight()) k *= 2.5;
    if (f.day && isNight()) k *= .25;
    if (f.dusk && hr() >= 17 && hr() < 20.5) k *= 2.5;
    if (f.rain && w === 'rain') k *= f.rain;
    if (f.tier === 3 && buff('angler')) k *= 1.6;
    return k;
  };
  const JUNK = [
    { k: 'boot', one: 'old boot', w: 3, say: 'Somebody is walking home with one wet foot.' },
    { k: 'weed', one: 'clump of weed', w: 3, say: 'You throw it back, weed by weed.' },
    { k: 'wood', one: 'piece of driftwood', w: 3, say: '2 logs for the pile.' },
    { k: 'purse', one: 'sodden purse', w: 2, say: '' },
    { k: 'bottle', one: 'corked bottle', w: 1.4, say: '' },
    { k: 'ring', one: 'silver ring', w: .6, say: '' }
  ];
  const choose = list => { let t = 0; for (const [, w] of list) t += w; let r = Math.random() * t; for (const [x, w] of list) { r -= w; if (r <= 0) return x } return list[0][0] };
  pickFish = function (place) {
    place = place || 'river';
    const here = LIST.filter(f => f.place === place);
    // a legend rises by itself, now and then, when everything is right
    for (const f of here) if (f.tier === 4 && weightOf(f) > 0 && Math.random() < (buff('angler') ? .2 : .12)) return f;
    const l = here.filter(f => f.tier < 4).map(f => [f, weightOf(f)]).filter(e => e[1] > 0);
    return l.length ? choose(l) : byK.perch;
  };
  const pickCatch = place => {
    if (Math.random() < .09) {
      const l = JUNK.filter(j => j.k !== 'bottle' || S.day - (S.fishx.bottle || -9) >= 2).map(j => [j, j.w]);
      const j = choose(l); return { junk: j, f: { k: j.k, one: j.one, beh: 'junk', tier: 1, place } };
    }
    return { f: pickFish(place) };
  };

  // ---------- the dialog ----------
  const css = document.createElement('style');
  css.textContent = `#fiBar{height:40px}#fiBar.on #fiZone{border-width:3px;border-style:solid;border-color:#8FD18A;border-radius:10px;box-sizing:border-box}
#fiMark{width:30px!important;margin-left:-15px!important;background:none!important;box-shadow:none!important;display:flex;align-items:center;justify-content:center;font-size:24px}
#fiProg{height:10px;border-radius:5px;background:rgba(0,0,0,.35);overflow:hidden;margin:-6px 0 10px;visibility:hidden}#fiProg.on{visibility:visible}#fiProg i{display:block;height:100%;width:35%;background:linear-gradient(90deg,#E0902A,#F6D24A)}
#fish{touch-action:none}#fiGo{touch-action:none}#fiBite{font-size:40px;text-align:center;height:0;overflow:visible;color:#FFE07A;text-shadow:0 2px 6px #000}
.fl .jt{min-height:96px}.fl .jt small{display:block;line-height:1.25}.fl .jt.q small{font-size:11px;opacity:.85}.fl .jt.leg{border-color:#F6D24A!important;box-shadow:0 0 10px #F6D24A55}`;
  document.head.appendChild(css);
  const prog = document.createElement('div'); prog.id = 'fiProg'; prog.innerHTML = '<i></i>'; $('fiBar').after(prog);
  const progI = prog.firstChild, zone = $('fiZone'), mark = $('fiMark');
  const useBtn = () => PAD.con ? 'Cross' : matchMedia('(pointer:coarse)').matches ? 'the button' : 'Space';
  const holdTxt = () => PAD.con ? 'Hold Cross (or R2)' : matchMedia('(pointer:coarse)').matches ? 'Hold the button' : 'Hold Space (or the button)';
  const BEH = {
    calm: 'It swims lazily.', flit: 'It flits about!', dart: 'It darts!', wriggle: 'It wriggles and twists!', charge: 'It is gathering itself to run…',
    sulk: 'It hangs deep and sulks.', heavy: 'Heavy. It drags for the bottom.', junk: 'Heavy… and not moving much.', legend: 'THE line sings. Something enormous!'
  };
  const hold = { key: false, ptr: false };
  const isUseKey = k => k === ' ' || k === 'enter' || k === BIND.use;
  addEventListener('keydown', e => { if (S.dlg === 'fish' && isUseKey(e.key.toLowerCase())) hold.key = true }, true);
  addEventListener('keyup', e => { if (isUseKey(e.key.toLowerCase())) hold.key = false }, true);
  addEventListener('blur', () => { hold.key = hold.ptr = false });
  $('fish').addEventListener('pointerdown', e => { if (e.target.closest('#fiDone')) return; hold.ptr = true; if (FI && FI.ph === 'bite') { e.preventDefault(); fishPress() } });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { hold.ptr = false });
  const padHeld = () => { if (!PAD.con || !navigator.getGamepads) return false; for (const g of navigator.getGamepads()) if (g && g.connected) return !!((g.buttons[0] && g.buttons[0].pressed) || (g.buttons[7] && g.buttons[7].pressed)); return false };
  const holding = () => hold.key || hold.ptr || padHeld() || !!(window.__fishHold);

  const show = (title, txt, go) => { $('fiTitle').textContent = title; $('fiTxt').innerHTML = txt; $('fiGo').textContent = go };
  const bars = on => { $('fiBar').classList.toggle('on', on); prog.classList.toggle('on', on && FI && FI.ph === 'reel') };

  fishCast = function () {
    const w = where() || (FI && FI.at);
    if (!w) { toast('No water here'); fishEnd(); return }
    if (S.energy < 3) { toast('Too tired to fish. Sleep in the cottage'); fishEnd(); return }
    S.energy -= 3; S.min += 10;
    bobber.position.set(w.x, w.y, w.z); bobber.visible = true; player.rotation.y = Math.atan2(w.x - player.position.x, w.z - player.position.z);
    FI = { ph: 'wait', t: 1 + Math.random() * 2, at: w, b: { x: w.x, z: w.z }, y: w.y, early: 0 };
    bars(false); show(PLACES[w.place].replace('Cave pools', 'A dark pool'), `The line drifts. When the float dips, press ${useBtn()}.`, 'Wait…'); SND('pop'); hud();
  };
  fishStart = function () { if (!where()) { toast('No water here'); return } openDlg('fish'); fishCast() };
  const bite = () => {
    const c = pickCatch(FI.at.place); FI.f = c.f; FI.junk = c.junk; FI.ph = 'bite'; FI.t = 2.4;
    show(c.f.tier === 4 ? 'Something huge!' : 'A bite!', `<span style="font-size:20px;color:#FFE07A">❗ Press ${useBtn()} now!</span>`, 'Strike!'); SND('bite'); camShake = Math.max(camShake, c.f.tier === 4 ? .3 : .05);
    emit({ x: FI.b.x, y: FI.y + .12, z: FI.b.z }, 12, ['#BFE6F2', '#FFFFFF'], { size: .06, up: 1.8, spread: .2, life: .5 });
  };
  const hook = () => {
    const f = FI.f, x = S.fishx;
    let zw = .3 + (S.lure ? .08 : 0) + (buff('angler') ? .08 : 0) + Math.min(.12, (x.miss || 0) * .04) - (f.tier === 3 ? .03 : f.tier === 4 ? .04 : 0) + (f.tier === 1 ? .02 : 0);
    Object.assign(FI, { ph: 'reel', zw, bar: .4, v: 0, pos: .5, to: .5, sp: .2, think: .8, beh: f.beh === 'legend' ? 'calm' : f.beh, phase: 3.5, prog: .38, age: 0, grace: 1 });
    bars(true); zone.style.width = zw * 100 + '%'; mark.innerHTML = icon(FI.junk ? 'boot' : f.k, 28) || '●';
    show(f.tier === 4 ? 'A legend!' : 'On the hook!', `${BEH[f.beh]} <b>${holdTxt()}</b> to pull the green net right, let go to drift left. Keep the fish inside it.`, 'Hold to reel'); SND('reel'); paintReel();
  };
  if (!NEWICON.boot) NEWICON.boot = '<path d="M6 2 h6 v9 q6 1 6 6 h-12z" fill="#7A5A3A"/><path d="M6 17 h12 v2 h-12z" fill="#3A2A1A"/>';
  const rnd2 = (a, b) => a + Math.random() * (b - a);
  const think = () => {
    const q = FI, b = q.beh;
    if (b === 'calm') { q.to = rnd2(.12, .88); q.sp = .2; q.think = rnd2(1.6, 2.6) }
    else if (b === 'flit') { q.to = Math.max(.08, Math.min(.92, q.pos + rnd2(-.22, .22))); q.sp = .42; q.think = rnd2(.4, .8) }
    else if (b === 'dart') { q.to = rnd2(.08, .92); q.sp = .72; q.think = rnd2(1, 1.7) }
    else if (b === 'wriggle') { q.to = rnd2(.15, .85); q.sp = .26; q.think = rnd2(1.2, 2.2) }
    else if (b === 'charge') { if (q.sp > .3) { q.to = q.pos; q.sp = .05; q.think = rnd2(1, 1.6) } else { q.to = q.pos < .5 ? rnd2(.72, .92) : rnd2(.08, .28); q.sp = .58; q.think = rnd2(1.3, 1.8); SND('splash', { x: q.b.x, y: q.y, z: q.b.z }) } }
    else if (b === 'sulk') { if (q.sp > .3) { q.sp = .06; q.to = q.pos + rnd2(-.08, .08); q.think = rnd2(1.6, 2.6) } else { q.to = rnd2(.1, .9); q.sp = .8; q.think = .9 } }
    else if (b === 'heavy') { q.to = Math.random() < .65 ? rnd2(.08, .4) : rnd2(.4, .8); q.sp = .17; q.think = rnd2(1.6, 2.4) }
    else { q.to = rnd2(.4, .6); q.sp = .04; q.think = 2 }
    q.to = Math.max(.05, Math.min(.95, q.to));
  };
  const reelStep = (dt, held) => {
    const q = FI; q.age += dt; q.grace -= dt; q.think -= dt; if (q.think <= 0) think();
    if (q.f.beh === 'legend') { q.phase -= dt; if (q.phase <= 0) { q.phase = 3.5; q.beh = ['calm', 'dart', 'charge', 'flit'][(Math.random() * 4) | 0]; q.think = 0; $('fiTxt').innerHTML = `${BEH[q.beh]} <b>${holdTxt()}</b>.`; SND('reel') } }
    const d = q.to - q.pos; q.pos += Math.max(-q.sp * dt, Math.min(q.sp * dt, d));
    q.v += (held ? 2.8 : -2.4) * dt; q.v *= Math.exp(-3 * dt); q.bar += q.v * dt;
    const h = q.zw / 2; if (q.bar < h) { q.bar = h; q.v = Math.max(0, q.v) } if (q.bar > 1 - h) { q.bar = 1 - h; q.v = Math.min(0, q.v) }
    q.shown = q.pos + (q.beh === 'wriggle' ? Math.sin(q.age * 9) * .055 : 0);
    q.in = Math.abs(q.shown - q.bar) <= h + .02;
    const slow = q.f.tier === 4 ? .6 : q.f.tier === 3 ? .85 : 1;
    q.prog += dt * (q.in ? .19 * slow : q.grace > 0 ? 0 : -(q.f.tier === 4 ? .08 : .12));
    if (q.prog >= 1) return land();
    if (q.prog <= 0) return lose();
    paintReel();
  };
  const paintReel = () => {
    const q = FI; if (!q || q.ph !== 'reel') return;
    zone.style.left = (q.bar - q.zw / 2) * 100 + '%'; zone.style.background = q.in ? 'rgba(143,209,138,.75)' : 'rgba(143,209,138,.35)';
    mark.style.left = (q.shown === undefined ? q.pos : q.shown) * 100 + '%'; progI.style.width = q.prog * 100 + '%';
  };
  const finish = () => { FI.ph = 'done'; FI.lock = .6; bars(false); hold.ptr = hold.key = false; $('fiGo').textContent = 'Cast again'; hud() };
  const lose = () => {
    finish(); S.fishx.miss = (S.fishx.miss || 0) + 1; SND('escape');
    $('fiTitle').textContent = 'It got away'; $('fiTxt').textContent = FI.f.tier === 4 ? 'The line goes slack. It will be back, another night.' : 'The line goes slack. Your next try will be a little easier.';
  };
  const splashUp = () => { const p = { x: FI.b.x, y: FI.y + .2, z: FI.b.z }; emit(p, 18, ['#BFE6F2', '#FFFFFF', '#8CC8DA'], { size: .07, up: 3, spread: .3, life: .8 }); return { x: FI.b.x, y: hgt(FI.b.x, FI.b.z), z: FI.b.z } };
  const landJunk = () => {
    const j = FI.junk, at = splashUp(); let say = j.say;
    if (j.k === 'wood') { S.logs += 2; fly('logs', at, 2) }
    else if (j.k === 'purse') { const c = 15 + Math.floor(Math.random() * 31); S.coins += c; flyCoins(at, c); say = `${c} pennies inside.` }
    else if (j.k === 'ring') { S.coins += 80; flyCoins(at, 80); say = 'The reeve’s clerk gives you 80 pennies for it.' }
    else if (j.k === 'bottle') { S.fishx.bottle = S.day; const r = window.__recipePage && __recipePage('A recipe in a bottle'); if (r) say = 'A recipe is rolled up inside!'; else { S.coins += 30; say = 'A note and 30 pennies. Someone’s wish, long ago.' } }
    $('fiTitle').textContent = `You fished up ${/^[aeiou]/.test(j.one) ? 'an' : 'a'} ${j.one}`; $('fiTxt').textContent = say; SND(j.k === 'boot' || j.k === 'weed' ? 'pop' : 'find');
  };
  const land = () => {
    finish(); S.fishx.miss = 0;
    if (FI.junk) return landJunk();
    const f = FI.f, cm = Math.round(f.cm[0] + Math.pow(Math.random(), 1.6) * (f.cm[1] - f.cm[0]));
    const L = S.fishlog[f.k] || (S.fishlog[f.k] = { n: 0, best: 0 }), first = !L.n, record = !first && cm > L.best;
    L.n++; L.best = Math.max(L.best, cm);
    S.fished = (S.fished || 0) + 1; ev('fish', 1); gainXP('forage', [0, 5, 7, 14, 60][f.tier]);
    const at = splashUp();
    if (f.tier === 4) {
      S.coins += f.coins; flyCoins(at, 60); SND('legend'); camShake = .3;
      $('fiTitle').textContent = `You landed ${f.one}!`; $('fiTxt').innerHTML = `${icon(f.k, 40)} ${cm} cm of river legend. You let it go, and the whole valley will buy your story: ${f.coins} pennies.`;
      banner('A legend!', `${f.one[0].toUpperCase() + f.one.slice(1)} is in your fish log`, '#F6D24A', icon(f.k, 40)); window.__recipePage && __recipePage('Folded into an old lure');
      return;
    }
    S[f.k]++; SND(f.tier === 3 ? 'find' : 'catch'); fly(f.k, at);
    $('fiTitle').textContent = `You caught ${/^[aeiou]/i.test(f.one) ? 'an' : 'a'} ${f.one}!`;
    $('fiTxt').innerHTML = `${icon(f.k, 32)} ${cm} cm${record ? ' — your biggest yet!' : first ? ' — new in your fish log!' : ''} Sells for ${PRICE(f.k)} pennies.`;
    if (old.includes(f.k)) { if (discover(f.k)) banner(`New fish: ${dName(f.k)}`, 'Added to your journal', ITEMS[f.k].c, icon(f.k, 34)) }
    else if (first) banner(`New fish: ${dName(f.k)}`, 'Added to your fish log', f.c, icon(f.k, 34));
    if (f.k === 'carp') banner('A golden carp!', 'The rarest of the river’s common fish', '#F2B84A', icon('carp', 34));
    const caught = Object.keys(S.fishlog).length;
    for (const [n, c] of [[8, 80], [16, 200], [25, 500]]) if (caught >= n && (S.fishx.told || 0) < n) { S.fishx.told = n; S.coins += c; setTimeout(() => banner('Fish log', `${n} kinds caught: ${c} pennies from the angling guild`, '#8CC8DA'), 900) }
  };
  fishPress = function () {
    if (!FI) return;
    if (FI.ph === 'done') { if (FI.lock <= 0) fishCast(); return }
    if (FI.ph === 'wait') { // too soon costs nothing but a moment
      if (++FI.early <= 3) { FI.t += .8; $('fiTxt').textContent = 'Not yet. Wait for the float to dip.'; SND('deny') } return;
    }
    if (FI.ph === 'bite') hook();
  };
  fishEnd = function () { FI = null; bobber.visible = false; bars(false); hold.key = hold.ptr = false; if (S.dlg === 'fish') closeDlg() };
  $('fiGo').onclick = e => { if (FI && FI.ph === 'bite') return fishPress(); if (FI && FI.ph === 'reel') return; fishPress() };
  $('fiDone').onclick = fishEnd;
  fishTick = function (dt, time) {
    if (!FI) { if (bobber.visible && S.dlg !== 'fish') bobber.visible = false; return }
    if (S.dlg !== 'fish') { fishEnd(); return }
    const bob = bobber.position; bob.y = FI.y + Math.sin(time * 3) * .025;
    if (FI.ph === 'wait') { FI.t -= dt; if (FI.t <= 0) bite() }
    else if (FI.ph === 'bite') { bob.y = FI.y - .09 + Math.sin(time * 18) * .05; FI.t -= dt; if (FI.t <= 0) lose() }
    else if (FI.ph === 'reel') { bob.x = FI.b.x + Math.sin(time * 7) * .12; bob.y = FI.y - .04 + Math.sin(time * 13) * .04; reelStep(dt, holding()) }
    else if (FI.lock > 0) FI.lock -= dt;
  };

  // ---------- the fish log ----------
  const log = document.createElement('div'); log.id = 'fishlog'; log.className = 'p dlg fl'; log.setAttribute('role', 'dialog'); log.setAttribute('aria-label', 'Fish log');
  log.innerHTML = '<h2>Fish log</h2><div id="flBody"></div><button class="close" id="flClose">Close</button>';
  $('journal').after(log); $('flClose').onclick = () => closeDlg();
  const openLog = () => {
    openDlg('fishlog');
    const n = Object.keys(S.fishlog).length;
    $('flBody').innerHTML = `<p>${n} of ${LIST.length} kinds caught.</p>` + Object.keys(PLACES).map(pl => `<h3>${PLACES[pl]}</h3><div class="jgrid">` + LIST.filter(f => f.place === pl).map(f => {
      const L = S.fishlog[f.k], leg = f.tier === 4 ? ' leg' : '';
      return L ? `<div class="jt${leg}">${icon(f.k, 30)}<small>${f.one[0].toUpperCase() + f.one.slice(1)}</small><small>×${L.n}${L.best ? ` · best ${L.best} cm` : ''}</small></div>` : `<div class="jt q${leg}"><b>?</b><small>${f.hint}</small></div>`;
    }).join('') + '</div>').join('');
  };
  const bar = $('jrBooks');
  if (bar) { const b = document.createElement('button'); b.id = 'jrFish'; b.textContent = 'Fish log'; b.onclick = openLog; bar.insertBefore(b, $('jrClose')) }

  // ---------- the far-off spots are not drawn ----------
  let ct = 0; const _fh = window.__fh;
  window.__fh = function (dt, time) { if (_fh) _fh(dt, time); ct -= dt; if (ct > 0) return; ct = .8; const p = player.position; for (const s of spotsW) s.g.visible = Math.hypot(p.x - s.x, p.z - s.z) < 70 };

  window.__fishing = { LIST, byK, spots: spotsW, where, pick: pickFish, weightOf, openLog, reel: reelStep, hook, bite, fi: () => FI, force: (k) => { FI.f = byK[k]; FI.junk = null; FI.ph = 'bite' }, forceJunk: k => { const j = JUNK.find(j => j.k === k); FI.junk = j; FI.f = { k, one: j.one, beh: 'junk', tier: 1 }; FI.ph = 'bite' } };
});
