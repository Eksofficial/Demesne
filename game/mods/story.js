// mod: story. The plague undercurrent, Gran's note, scenes in place of checklists, the diary.
// Runs inside the game's scope (see DEMESNE_MODS in index.html): S, VILL, playCine, V3, hgt, banner... are all in reach.
DEMESNE_MODS.push(function storyMod() {
  const ST = () => (S.story = S.story || { beats: {}, pages: {}, diary: [], care: 0, absent: {}, flags: {}, dread: 0, wren: 'well' });
  ST();
  window.__story = { ST };

  // ---------- the year: the sickness reached England in the summer of 1348 ----------
  { const p = document.querySelector('#start p'); if (p) p.innerHTML = p.innerHTML.replace('1340', '1348'); }
  { const _is = introShots; introShots = function () { const r = _is(); r[0].cap = 'Autumn, in the year 1348. Hollins End Farm came to you, along with a note in Gran’s hand. News of a sickness on the south coast came with it.'; return r; }; }

  // ---------- scene helpers ----------
  const orbit = (tx, tz, o = {}) => {
    const r = o.r || 9, h = o.h || 4.5, a0 = o.a0 === undefined ? .6 : o.a0, a1 = o.a1 === undefined ? 1.05 : o.a1, y = hgt(tx, tz), ly = o.ly === undefined ? 1.4 : o.ly;
    const L = V3(tx, y + ly, tz);
    return { d: o.d || 5, a: V3(tx + Math.cos(a0) * r, y + h, tz + Math.sin(a0) * r), b: V3(tx + Math.cos(a1) * r, y + h * .92, tz + Math.sin(a1) * r), la: L, lb: L.clone(), cap: o.cap || '', on: o.on };
  };
  function playScene(shots, done) {
    if (CINE.on || !running) return false;
    running = false;
    playCine(shots, () => { running = true; if (done) done(); });
    return true;
  }
  window.__playScene = playScene; window.__orbit = orbit;
  const vill = id => VILL.find(v => v.id === id);
  const teleportV = (id, x, z, face) => { const v = vill(id); if (!v) return; v.x = x; v.z = z; v.tx = x; v.tz = z; v.g.position.set(x, hgt(x, z), z); if (face !== undefined) v.g.rotation.y = face; };
  const mem = (id, key, text) => { S.mem = S.mem || {}; (S.mem[id] = S.mem[id] || []).push({ day: S.day, key, text }); };
  window.__mem = mem;
  const diaryNote = t => { ST().notes = ST().notes || {}; (ST().notes[S.day] = ST().notes[S.day] || []).push(t); };
  window.__diaryNote = diaryNote;

  // ---------- the croft across the river: the Fenners ----------
  const CROFT = { x: BX1 + 10, z: BZ + 7 };
  let croftG = null, croftLight = null, chalk = null;
  try {
    croftG = model('mv_House_1', 3.3, { center: true }); croftG.position.set(CROFT.x, hgt(CROFT.x, CROFT.z) - .04, CROFT.z); croftG.rotation.y = -Math.PI / 2; scene.add(croftG);
    solids.push({ x: CROFT.x, z: CROFT.z, r: 2.4 });
    croftLight = new THREE.PointLight(0xFFB060, .9, 7, 2); croftLight.position.set(CROFT.x - 2.2, hgt(CROFT.x, CROFT.z) + 1.4, CROFT.z); scene.add(croftLight);
    const cm = new THREE.MeshBasicMaterial({ color: 0xEDE8D8 });
    chalk = new THREE.Group(); const a = new THREE.Mesh(new THREE.BoxGeometry(.05, .5, .05), cm), b = new THREE.Mesh(new THREE.BoxGeometry(.05, .5, .05), cm); a.rotation.z = Math.PI / 4; b.rotation.z = -Math.PI / 4; chalk.add(a, b);
    chalk.rotation.y = -Math.PI / 2; chalk.position.set(CROFT.x - 1.75, hgt(CROFT.x, CROFT.z) + 1.0, CROFT.z); chalk.visible = false; scene.add(chalk);
  } catch (e) { console.warn('croft', e); }
  const setCroft = () => { const dn = ST().beats.chalk; if (croftLight) croftLight.intensity = dn ? 0 : .9; if (chalk) chalk.visible = !!dn; };
  window.__croft = CROFT;

  // ---------- Gran's note: found a page at a time ----------
  const PAGES = [
    { id: 1, t: 'Gran’s note', x: 'If you are reading this, the farm is yours and I am past minding. Keep the hearth. Mind the animals. The soil here remembers whoever is kind to it.\n\nThe valley called me a herb-wife. It was kinder than the other word. The book under the floorboard by the fire is yours now. Boil nothing in it you have not named.' },
    { id: 2, t: 'Found at the standing stone', x: 'The old stone watches the valley the way I watched my children. The moon is a clock, child. Gather by it, brew by it. A cat will come to you. Feed it, and do not say whose it was.\n\nI have put something by. Not coin. Better.' },
    { id: 3, t: 'Found at the shrine', x: 'Wren knows, though she will not say it first. She was my apprentice and was frightened off. We buried the seed chest the year the corn failed, behind the door in the hill.\n\nThere is a sickness on the coast. It will come. It will not take you. It never took any of us, in our blood, and that is a thing to hide. Cool, ward, dream: that is the old theriac. Do not boast of it.' },
    { id: 4, t: 'Found behind the door', x: 'You came. Good. Plant what is in the chest, share the first harvest with the whole village, and keep the mill turning. A village that eats together is hard to break.\n\nThe reeve will call it witchcraft if he is frightened enough. Be useful before you are feared. I am proud of you already. Put the kettle on.' }];
  function pageCheck() {
    const g = ST(); let n = 0;
    const want = { 1: true, 2: MYST.stone >= 1 || S.day >= 12, 3: MYST.shrine >= 1 || S.day >= 22, 4: MYST.door >= 2 };
    for (const p of PAGES) if (want[p.id] && !g.pages[p.id]) { g.pages[p.id] = S.day; if (p.id > 1 && !S.day0) { banner('A page of Gran’s note', p.t, '#E8D6AE'); S.jNew = true; try { $('bJour').classList.add('new') } catch (e) { } diaryNote(p.t + ': “' + p.x.split('.')[0] + '.”') } n++; }
    return n;
  }
  window.__PAGES = PAGES;

  // ---------- the beats ----------
  const hr = () => S.min / 60;
  const BEATS = [
    { id: 'rumour', day: 3, at: 'dawn', run() {
      playScene([orbit(BX0, BZ, { r: 10, h: 5, a0: 2.5, a1: 2.9, d: 5.5, cap: 'A pedlar came over the downs at first light. A ship put in at Melcombe, he says, with fever aboard.' }),
      orbit(HOUSE.x, HOUSE.z + 4, { r: 12, h: 6, a0: 1.2, a1: .8, d: 5, cap: 'Nobody here says the word out loud. Everyone just watches the road.' })],
        () => { ST().dread = 1; diaryNote('A pedlar spoke of fever at Melcombe. I stacked wood and told myself it was nothing.'); });
    } },
    { id: 'carter', day: 6, at: 'dawn', run() {
      ST().absent.tobias = true; const g = ST();
      playScene([orbit(BOARD.x, BOARD.z, { r: 7, h: 3.6, a0: 1.8, a1: 2.2, d: 5, cap: 'Tobias the cooper has not come for his barrels this week. The carter from the coast did not come either.' })],
        () => { g.dread = 1; S.orders = (S.orders || []).filter(o => !/Tobias/.test(o.who)); diaryNote('The carter did not come. Tobias’s barrels sit unfetched.'); });
    } },
    { id: 'frost', day: 8, at: 'dawn', run() {
      playScene([orbit(PX0 + COLS / 2, PZ0 + ROWS / 2, { r: 7, h: 3.2, a0: 4.2, a1: 4.6, d: 5.5, ly: .4, cap: 'The first frost. Every blade of the field has a white edge, and the whole valley is holding its breath.' })],
        () => { diaryNote('First frost. The cabbages bent but held.'); });
    } },
    { id: 'chalk', day: 11, at: 'dawn', run() {
      playScene([orbit(CROFT.x, CROFT.z, { r: 11, h: 4.4, a0: 3.4, a1: 3.0, d: 6, ly: 1.5, cap: 'There was no smoke from the Fenners’ chimney this morning.' }),
      orbit(CROFT.x, CROFT.z, { r: 5, h: 2.2, a0: 3.2, a1: 3.15, d: 4.5, ly: 1.2, cap: 'Someone has marked a cross on the door in chalk. Nobody in Hollins End is willing to be the one to go and look.', on: () => { ST().beats.chalk = S.day; setCroft(); } })],
        () => { ST().dread = 2; diaryNote('A chalk cross on the Fenners’ door. Ada has not spoken all day.'); });
    } },
    { id: 'harvest', day: 14, at: 'dusk', run() {
      const F = FIRE, ids = ['wren', 'ada', 'bram'];
      playScene([orbit(F.x, F.z, { r: 6.5, h: 3.4, a0: 1.0, a1: 1.5, d: 5.5, ly: 1.2, cap: 'The last night of autumn. Everyone came to the fire, even Ada, even Bram, with whatever they had.', on: () => { ids.forEach((id, i) => teleportV(id, F.x + Math.cos(i * 2.1) * 2.1, F.z + Math.sin(i * 2.1) * 2.1, Math.PI + i * 2.1)); VILL.forEach(v => v.cheer = true); } }),
      orbit(F.x, F.z, { r: 4.5, h: 2.1, a0: 3.3, a1: 3.8, d: 5, ly: 1.3, cap: 'Bram brought ale. Ada brought a loaf, ' + (S.mill >= 2 ? 'baked from the first flour of the new wheel' : 'hard as a paving stone') + '. Wren brought a story about your gran. Winter starts tomorrow.' })],
        () => { VILL.forEach(v => { v.cheer = false; vAnim(v, 'Idle', { force: 1 }); }); ids.forEach(id => { S.fr[id] = Math.min(10, (S.fr[id] || 0) + 1); mem(id, 'feast', 'came to the harvest fire'); }); ST().dread = Math.max(ST().dread, 1); diaryNote('The harvest fire. We were all there. It felt like something we would remember.'); });
    } },
    { id: 'wrensick', day: 18, at: 'dawn', run() {
      const g = ST(); g.wren = 'sick'; g.care = 0; g.careDay = 0;
      playScene([orbit(vill('wren') ? vill('wren').home.x : 0, vill('wren') ? vill('wren').home.z : 0, { r: 8, h: 4, a0: 2.2, a1: 2.6, d: 5.5, ly: 1.2, cap: 'Wren was not at the shrine this morning. Her door is shut and the hearth is dark.' }),
      orbit(vill('wren') ? vill('wren').home.x : 0, vill('wren') ? vill('wren').home.z : 0, { r: 4, h: 2, a0: 2.4, a1: 2.45, d: 4, ly: 1.1, cap: 'She is wrapped in every blanket she owns. “A chill,” she says. “Only a chill.” Bring her logs for the fire.' })],
        () => { g.dread = 2; diaryNote('Wren is ill. She says it is only a chill. I do not like how she says it.'); });
    } },
    { id: 'wrenfate', day: 23, at: 'dawn', run() {
      const g = ST(), good = g.care >= 3;
      g.wren = good ? 'recovered' : 'away';
      const w = vill('wren');
      playScene([orbit(good ? POI.shrine.x : (w ? w.home.x : 0), good ? POI.shrine.z : (w ? w.home.z : 0), { r: 8, h: 4, a0: 3.0, a1: 3.4, d: 5.5, ly: 1.4, cap: good ? 'Wren was at the shrine at dawn. Thin, and leaning on her stick, but upright and lighting her candle.' : 'Wren’s door was open and the room swept. A neighbour says she went to her sister’s at Dorchester, before the roads close.' })],
        () => { if (good) { mem('wren', 'nursed', 'kept her fire lit through the sickness'); S.fr.wren = Math.min(10, (S.fr.wren || 0) + 3); } else { mem('wren', 'neglect', 'left her to the cold'); } diaryNote(good ? 'Wren is on her feet again. I will not forget how little it took.' : 'Wren has gone to Dorchester. The valley is quieter without her.'); });
    } },
    { id: 'wake', day: 25, at: 'dusk', run() {
      const F = FIRE, ids = ['ada', 'bram'].concat(ST().wren === 'recovered' ? ['wren'] : []);
      playScene([orbit(F.x, F.z, { r: 7, h: 3.2, a0: 1.3, a1: 1.7, d: 5.5, ly: 1.2, cap: 'Goodwife Fenner is dead. They carried her out at first light and told no one until it was done.', on: () => { ids.forEach((id, i) => teleportV(id, F.x + Math.cos(.8 + i * 1.7) * 2.4, F.z + Math.sin(.8 + i * 1.7) * 2.4, Math.PI + .8 + i * 1.7)); } }),
      orbit(F.x, F.z, { r: 4.2, h: 2.0, a0: 3.2, a1: 3.6, d: 5.5, ly: 1.2, cap: S.bridge ? 'Ada went across the new bridge to say goodbye. She came back and has not said what she saw.' : 'Ada stood at the broken bridge for an hour. There was nothing to cross on, and nothing to be done.' })],
        () => { ST().beats.wakeDone = S.day; ids.forEach(id => mem(id, 'wake', 'sat with you at the wake')); S.fr.ada = Math.min(10, (S.fr.ada || 0) + 1); ST().dread = 3; diaryNote('The wake for Goodwife Fenner. We kept the fire until it was low.'); });
    } },
    { id: 'thaw', day: 30, at: 'dawn', run() {
      const w = ST().wren;
      playScene([orbit(BX1 + 3, BZ + 1, { r: 11, h: 5.5, a0: 2.2, a1: 2.7, d: 6, ly: 1.2, cap: S.bridge ? 'The first cart in months came over the bridge this morning. Behind it, the village exhaled.' : 'No cart came. Spring is here and the bridge is still broken, and no one comes or goes.' }),
      orbit(HOUSE.x, HOUSE.z + 4, { r: 12, h: 6, a0: .7, a1: 1.2, d: 5, cap: w === 'away' ? 'Wren’s door is still shut. Maybe she will come back with the swallows.' : 'The winter is over. Whatever came to the valley has moved on, leaving a quiet that feels like manners.' })],
        () => { ST().dread = 1; if (w === 'away') ST().wren = 'returning'; diaryNote('Spring. We counted ourselves, quietly, and then stopped counting.'); });
    } },
  ];
  window.__BEATS = BEATS;

  function storyTick() {
    if (!running || CINE.on || S.dlg || fading) return;
    pageCheck(); setCroft();
    const g = ST();
    for (const b of BEATS) {
      if (g.beats[b.id] || S.day < b.day) continue;
      const m = S.min, dawn = m >= 365 && m < 640, dusk = m >= 1080 && m < 1260;
      if ((b.at === 'dawn' && dawn) || (b.at === 'dusk' && dusk)) {
        if (b.at === 'dawn' && S.day > b.day + 2) { g.beats[b.id] = -1; continue; } // slept through it: it simply happened offscreen
        if (b.at === 'dusk' && S.day > b.day + (b.id === 'harvest' ? 0 : 1)) { g.beats[b.id] = -1; continue; } // an evening scene missed by a night (the harvest feast is autumn's last night only)
        saveGame(true); // saving is refused during a scene, and a reload before this flag is set replays it
        g.beats[b.id] = S.day; b.run(); break;
      }
    }
    // a sick Wren: the day's care is done by talking to her with logs in the bag (see villagers.js)
  }
  window.__storyTick = storyTick;

  // ---------- the diary: a few handwritten lines each night ----------
  const _ov = overnight;
  overnight = function (f) {
    const g = ST(), d = S.day, notes = (g.notes && g.notes[d]) || [], L = [];
    const wx = { rain: 'Rain most of the day; the roof held.', fog: 'Fog in the valley. Everything sounded nearer than it was.', snow: 'Snow came down thick and quiet.', clear: pickDay(['A clear day.', 'Cold and bright by evening.', 'Pale sky, no wind to speak of.']) }[S.weather || 'clear'] || '';
    function pickDay(a) { return a[d % a.length] }
    L.push(wx);
    const talked = FRIENDS.filter(k => S.talkDay[k] === d).map(k => ({ wren: 'Wren', ada: 'Ada', bram: 'Bram' }[k]));
    if (talked.length) L.push('Spoke with ' + talked.join(' and ') + '.');
    const sw = S.wood - (g.wood0 || 0); if (sw > 0) L.push(`Stacked ${sw} log${sw > 1 ? 's' : ''}; the pile stands at ${S.wood}.`);
    const dc = S.coins - (g.coins0 || S.coins); if (dc > 60) L.push(`Took in ${dc} pennies.`);
    const r = _ov(f);
    L.push(...notes);
    if (/cold night/i.test(r.msg)) L.push('A cold night. I should have cut more.');
    g.diary.push({ day: d, text: L.filter(Boolean).join(' ') });
    g.wood0 = S.wood; g.coins0 = S.coins;
    if (S.story.absent.tobias) { S.orders = (S.orders || []).filter(o => !/Tobias/.test(o.who)); }
    setCroft(); pageCheck();
    return r;
  };
  { const _no = newOrders; newOrders = function () { _no(); if (ST().absent.tobias) S.orders = (S.orders || []).filter(o => !/Tobias/.test(o.who)); }; }
  ST().wood0 = ST().wood0 === undefined ? S.wood : ST().wood0; ST().coins0 = ST().coins0 === undefined ? S.coins : ST().coins0;

  // the engine of it all: tick on the villager update
  { const _tv = tickVill; let acc = 0; tickVill = function (dt, time) { _tv(dt, time); acc += dt; if (acc < .6) return; acc = 0; try { storyTick(); } catch (e) { console.error('story', e); } }; }
  setCroft();
});
