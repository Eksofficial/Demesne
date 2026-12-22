// mod: day0. A gentle first day. You start with empty hands on an empty-feeling farm, each tool arrives with its
// own small lesson, the day never gets dark, and the villagers only turn up over the next three mornings.
DEMESNE_MODS.push(function day0Mod() {
  const ARRIVE = { bram: 1, wren: 2, ada: 3 };
  const on = () => !!S.day0;
  const unl = () => S.unl || [4];
  const locked = i => on() && !unl().includes(i);
  const touch = () => matchMedia('(pointer:coarse)').matches;
  const NAMES = ['axe', 'hoe', 'seeds', 'watering can', 'hands', 'pickaxe', 'sword'];
  const num = i => { const b = hot.querySelector(`button[data-i="${i}"] small`); return b ? b.textContent : i + 1 };
  const pickTool = i => PAD.con ? `Press L1 or R1 until you hold the ${NAMES[i]}` : touch() ? `Tap the ${NAMES[i]} below` : `Pick the ${NAMES[i]} (${num(i)})`;
  const mark = (x, z, h) => ({ x, y: hgt(x, z) + (h || 1.7), z });
  const nearest = (list, f) => { const p = player.position; let b = null, bd = 1e9; for (const t of list) if (f(t)) { const d = (t.x - p.x) ** 2 + (t.z - p.z) ** 2; if (d < bd) { bd = d; b = t } } return b };
  const count = f => tiles.reduce((n, t) => n + (f(t) ? 1 : 0), 0);

  // ----- showing only the tools you have -----
  const paintHot = () => {
    for (const b of hot.children) { const i = +b.dataset.i; b.style.display = locked(i) ? 'none' : '' }
  };
  const _rh = renderHot; renderHot = function () { const r = _rh(); paintHot(); return r };
  const _st = setTool;
  setTool = function (i) {
    if (locked(i)) {
      // cycling lands on a locked tool: carry on in the same direction to the next one you own
      const n = S.sword ? 7 : 6, d = i === (S.tool + 1) % n ? 1 : -1;
      if (i !== (S.tool + d + n) % n) return;
      for (let k = 0; k < n && locked(i); k++) i = (i + d + n) % n;
    }
    return _st(i);
  };
  const unlock = (i, why) => {
    if (!on() || unl().includes(i)) return;
    S.unl = unl().concat(i); paintHot(); setTool(i); SND('find');
    banner('New tool: the ' + NAMES[i], why, '#F3B85A', toolIcon(TOOLS[i].id));
  };

  // ----- the lessons -----
  const step = t => TSTEPS.find(s => s.t === t);
  const walk = step('Take a walk'), chop = step('Chop down a tree'), harv = step('Harvest a ripe cabbage'), stack = step('Stack your logs');
  const later = TSTEPS.filter(s => s !== walk && s !== chop && s !== harv && s !== stack);
  // nothing ripe left to pick (already harvested, or reloaded afterwards): the lesson is over
  const harvDone = harv.done; harv.done = () => harvDone() || !tiles.some(t => t.crop >= 0 && ripe(t));
  harv.h = () => `Those are ripe cabbages. Walk up to the marked one and press ${useName()} to pick it with your hands.`;
  const chopH = chop.h; chop.h = () => on() ? `${pickTool(0)}, walk up to the marked tree and hold ${useName()}. It takes a few chops.` : chopH();
  const chopS = chop.start; chop.start = () => { unlock(0, 'Wood keeps the house warm'); chopS() };
  const hoe = { t: 'Till a patch of soil', h: () => `${pickTool(1)}, stand on bare field and press ${useName()}.`,
    start() { unlock(1, 'It turns bare ground into soil'); TUT.n0 = count(t => t.tilled) },
    at: () => { const t = nearest(tiles, t => !t.tilled); return t && mark(t.x, t.z) }, done: () => count(t => t.tilled) > TUT.n0 || !tiles.some(t => !t.tilled) };
  const sow = { t: 'Sow some seeds', h: () => `${pickTool(2)} and press ${useName()} on your tilled soil.`,
    start() { unlock(2, 'A small bag from Gran’s shed'); if (!((S.seeds.turnip || 0) > 0)) S.seeds.turnip = 4; setSeed('turnip'); TUT.n0 = count(t => t.crop >= 0) },
    at: () => { const t = nearest(tiles, t => t.tilled && t.crop < 0); return t && mark(t.x, t.z) }, done: () => count(t => t.crop >= 0) > TUT.n0 };
  const water = { t: 'Water them', h: () => `${pickTool(3)} and press ${useName()} on a young plant. Watered plants grow overnight.`,
    start() { unlock(3, 'Thirsty plants do not grow'); TUT.n0 = S.today.water || 0 },
    at: () => { const t = nearest(tiles, t => t.crop >= 0 && !t.wet && !ripe(t)); return t && mark(t.x, t.z) },
    done: () => (S.today.water || 0) > TUT.n0 || !tiles.some(t => t.crop >= 0 && !t.wet && !ripe(t)) };
  const mine = { t: 'Break a rock', h: () => `${pickTool(5)}, walk up to the marked rock and hold ${useName()}. Stone is for building.`,
    start() { unlock(5, 'For rocks, and later for ore'); TUT.n0 = S.today.mine || 0 },
    at: () => { const r = nearest(ROCKS, r => r.alive && r.kind === 'stone'); return r && mark(r.x, r.z, 2.2) }, done: () => (S.today.mine || 0) > TUT.n0 };
  // the door leads inside; sleeping is done at the bed
  const indoors = () => !!(window.__interior && __interior.isIn(player.position.x, player.position.z));
  const bed = { t: 'Call it a day', h: () => indoors() ? `That is every tool. Walk to your bed, press ${useName()} and sleep.` : `That is every tool. Walk to the cottage door, press ${useName()} to go in, then sleep in your bed.`,
    at: () => indoors() ? { x: __interior.INT.x - 2.35, y: 1.6, z: __interior.INT.z - 1.9 } : mark(DOOR.x, DOOR.z, 3.2), done: () => !S.day0 };
  const day0Steps = [walk, harv, hoe, sow, water, chop, stack, mine, bed];
  const day1Steps = later;

  const setSteps = list => { TSTEPS.length = 0; TSTEPS.push(...list) };
  const begin = i => { delete S.tutNext; TUT.on = true; TUT.i = i; TUT.wait = false; const s = TSTEPS[i]; s.start && s.start(); $('tut').style.display = 'block'; showTut() };

  // skipping the lessons still hands you every tool
  const unlockAll = () => { if (on()) { S.unl = [0, 1, 2, 3, 4, 5, 6]; paintHot() } };
  $('tutSkip').addEventListener('click', () => { if (S.day0 && !TUT.on) { unlockAll(); toast('All your tools are in hand. Sleep in your bed in the cottage when you are ready.', 5) } });

  // ----- start and end of day 0 -----
  const body = () => document.body.classList.toggle('day0', on());
  const css = document.createElement('style');
  css.textContent = 'body.day0 #side,body.day0 #bDay,body.day0 #goalPill,body.day0 #keyhints,body.day0 #moonHud{display:none!important}';
  document.head.appendChild(css);

  const _bg = beginGame;
  beginGame = function () {
    S.day0 = 1; S.unl = [4]; S.tutDay = 0;
    setSteps(day0Steps); body();
    const r = _bg();
    S.weather = 'clear'; setTool(4); renderHot(); setTool(4);
    return r;
  };
  const _sl = sleep;
  sleep = function (forced) {
    if (on()) {
      S.day = 0; S.day0 = 0; delete S.unl; S.tutDay = 1; paintHot(); body();
      const redo = TUT.on; TUT.on = false; $('tut').style.display = 'none'; tmk.visible = false;
      setSteps(day1Steps); if (redo) S.tutNext = day1Steps[0].t;
      const r = _sl(forced);
      // the second half of the lessons waits for morning
      const wait = setInterval(() => {
        if (!running || fading || S.dlg || CINE.on) return;
        clearInterval(wait); if (redo && TSTEPS.length) begin(0); else S.tutDay = 0;
      }, 600);
      return r;
    }
    return _sl(forced);
  };

  // picking a saved day 0 back up
  const restore = () => {
    body(); paintHot();
    if (on()) { setSteps(day0Steps); if (!unl().includes(S.tool)) setTool(4) }
    else if (S.tutDay === 1) setSteps(day1Steps);
  };
  const _cg = continueGame;
  continueGame = function () {
    const r = _cg();
    if (!running) return r;
    restore();
    // the saved lesson title ('' once finished or skipped); older saves have none, so guess day 0 from the tools
    let at = window.__tutSaved;
    if (at === undefined && S.day0) {
      const have = unl();
      at = day0Steps[!have.includes(1) ? 1 : !have.includes(2) ? 2 : !have.includes(3) ? 3 : !have.includes(0) ? 5 : !have.includes(5) ? 7 : 8].t;
    }
    const i = at ? TSTEPS.findIndex(s => s.t === at) : -1;
    if (i >= 0) { S.tutNext = at; setTimeout(() => begin(i), 800) }
    return r;
  };

  // ----- the villagers turn up over the next few mornings -----
  const away = v => on() || (ARRIVE[v.id] !== undefined && S.day < ARRIVE[v.id] && !S.met[v.id]);
  window.__away = away;
  const ARRIVAL = {
    bram: ['Someone is at the old mill', 'Follow the river north and say hello'],
    wren: ['A neighbour has come by', 'Wren keeps a herb garden down the lane'],
    ada: ['You hear a chisel ringing', 'Ada the mason has come to the quarry']
  };

  const _hud = hud;
  hud = function () {
    const r = _hud.apply(this, arguments);
    if (on()) { const c = document.querySelector('#clock b'); if (c && c.firstChild) c.firstChild.textContent = 'Day 0 ' }
    return r;
  };

  // ----- every frame -----
  const _fh = window.__fh;
  window.__fh = function (dt, time) {
    if (_fh) _fh(dt, time);
    if (on()) {
      if (S.min > 900) S.min = 900;          // the first afternoon never ends by itself
      if (S.energy < 60) S.energy = 60;
      if (S.weather !== 'clear') S.weather = 'clear';
      return;
    }
    if (!running || fading || CINE.on || S.dlg || S.min < 6.5 * 60) return;
    for (const id in ARRIVE) {
      S.arrived = S.arrived || {};
      if (S.day === ARRIVE[id] && !S.arrived[id] && !S.met[id]) { S.arrived[id] = 1; setTimeout(() => banner(ARRIVAL[id][0], ARRIVAL[id][1], '#F3B85A'), id === 'bram' ? 400 : 1800) }
    }
  };
  window.__day0 = { day0Steps, day1Steps, unlockAll, ARRIVE };
});
