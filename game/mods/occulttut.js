// mod: occulttut. Gran's craft, taught as five short steps once the basic tutorial is done: gather, read, see, brew, keep quiet.
DEMESNE_MODS.push(function occultTutMod() {
  const O = () => (S.occ = S.occ || { herbs: {}, pot: {}, known: {}, spots: [], lore: 0 });
  const herbCount = () => Object.values(O().herbs || {}).reduce((a, b) => a + (b || 0), 0);
  const marker = new THREE.Mesh(new THREE.ConeGeometry(.3, .62, 4), new THREE.MeshBasicMaterial({ color: 0xC9A8F2 }));
  marker.rotation.x = Math.PI; marker.visible = false; scene.add(marker);
  const nearestHerb = () => { const p = player.position; let b = null, bd = 1e9; for (const s of (O().spots || [])) { if (typeof HERBS !== 'undefined') { } const d = (s.x - p.x) ** 2 + (s.z - p.z) ** 2; if (d < bd) { bd = d; b = s } } return b };
  const STEPS = [
    { t: 'Find a herb', h: () => 'Herbs grow wild in the fields and along the river. Walk up to a marked plant and gather it with ' + useName() + '.',
      start() { S.otutH = herbCount(); try { if (!(O().spots || []).length) __occult.spawnHerbs(6) } catch (e) { } },
      at: () => { const s = nearestHerb(); return s ? { x: s.x, y: hgt(s.x, s.z) + 1.5, z: s.z } : null }, done: () => herbCount() > (S.otutH || 0) },
    { t: 'Open Gran’s grimoire', h: () => 'Press ' + btnName('G', 'L3') + '. Each herb is warm or cold, wet or dry, and has a nature: cool, ward, dream or staunch. Gran’s margins will tell you more.',
      done: () => S.dlg === 'grim' },
    { t: 'Second Sight', h: () => 'Press ' + btnName('V', 'Square (with any tool but the seed bag)') + '. The world turns black and white, and what is hidden glows blue: rare herbs, the sick, old wards. It drains your energy while it lasts, and ' + btnName('V', 'Square') + ' again stops it.',
      done: () => !!O().sight || !!O().sightSeen },
    { t: 'Brew at the cauldron', h: () => 'Take your herbs to the cauldron by the fire, press ' + btnName('G', 'L3') + ' there, pick up to three herbs and brew. Cool for fever, ward for the door, dream for sleep.',
      start() { const o = O(); if (!S.pot) { S.pot = 1; toast('Gran’s old pot still hangs over the fire.', 4) } if (!o.pages) o.pages = 1; S.otutK = Object.keys(o.known || {}).length + Object.values(o.pot || {}).reduce((a, b) => a + b, 0) },
      at: () => ({ x: FIRE.x, y: hgt(FIRE.x, FIRE.z) + 2.4, z: FIRE.z }), done: () => Object.keys(O().known || {}).length + Object.values(O().pot || {}).reduce((a, b) => a + b, 0) > (S.otutK || 0) },
    { t: 'Keep it quiet', h: () => 'Hollins End fears what it does not understand. Brew out of sight, do not boast, and watch the moon under your tasks on the left: some herbs only show when it is full.',
      start() { S.otutT = performance.now() }, done: () => performance.now() - S.otutT > 9000 }
  ];
  const card = () => $('tut');
  let on = false, wait = false, i = 0;
  function show() { const s = STEPS[i]; $('tutN').textContent = `Gran’s craft · step ${i + 1} of ${STEPS.length}`; $('tutT').textContent = s.t; $('tutH').textContent = s.h(); card().classList.remove('ok'); card().style.display = 'block' }
  function begin() { on = true; wait = false; i = S.otutI || 0; STEPS[i].start && STEPS[i].start(); show() }
  function end(skip) { on = false; marker.visible = false; S.otutDone = 1; card().style.display = 'none'; if (!skip) banner('Gran’s craft', 'Herbs, the book, the Sight, the cauldron. The rest you will have to learn the way she did', '#C9A8F2') }
  $('tutSkip').addEventListener('click', () => { if (on) end(true) });
  let tick = 0, t0 = performance.now();
  setInterval(() => {
    const now = performance.now(), t = now / 1000; tick++;
    if (!on) {
      if (!S.otutDone && running && !TUT.on && !CINE.on && !S.dlg && S.day >= 4 && !S.day0 && (S.otutWait = (S.otutWait || 0) + 1) > 6) begin();
      marker.visible = false; return;
    }
    if (!running) { marker.visible = false; return }
    const s = STEPS[i], a = s.at && s.at();
    if (a && !wait) { marker.visible = true; marker.position.set(a.x, a.y + Math.sin(t * 4) * .18, a.z); marker.rotation.y = t * 1.5 } else marker.visible = false;
    if (!wait && s.done()) {
      wait = true; card().classList.add('ok'); $('tutH').textContent = 'Good.'; try { SND('tick') } catch (e) { }
      setTimeout(() => { wait = false; i++; S.otutI = i; if (i >= STEPS.length) { end(false); return } STEPS[i].start && STEPS[i].start(); show() }, 1100);
    } else if (!wait && tick % 15 === 0) $('tutH').textContent = s.h();
  }, 100);
  window.__occulttut = { STEPS, begin, end, state: () => ({ on, i }) };
});
