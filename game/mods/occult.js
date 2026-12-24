// mod: occult. Gran was the valley's cunning-woman; you carry her blood, which is why the sickness passes you by.
// Moon, herb ecology, Second Sight, humoral alchemy at the cauldron, wards, a familiar, a disease simulation,
// and a two-axis reputation (trust / suspicion). Runs inside the game's closure (see DEMESNE_MODS).
DEMESNE_MODS.push(function occultMod() {
  const O = () => (S.occ = S.occ || { lore: 0, herbs: {}, pot: {}, known: {}, ill: {}, wards: [], fam: 0, trust: 1, susp: 0, sight: false, imm: false, moonSeen: 0, spots: [], spotDay: -1, nightsight: 0, log: [] });
  O();
  const RANKS = ['Herb-wife', 'Apothecary', 'Hedge-witch', 'Witch'], RTH = [0, 4, 10, 20];
  const rank = () => { let r = 0; RTH.forEach((t, i) => { if (O().lore >= t) r = i }); return r };
  const MOON = ['New', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
  const moon = (d = S.day) => Math.floor(d / 1.5) % 8; // ~12 day cycle across the 42 days: three full moons
  const full = () => moon() === 4;
  const g1 = () => window.__story && window.__story.ST();
  const note = t => { try { window.__diaryNote && window.__diaryNote(t) } catch (e) { } };

  // ---------- herbs: what grows depends on season, weather, hour, moon and place ----------
  // heat/moist run -2..2 (the four humours); tags are what the recipes ask for
  const HERBS = {
    yarrow:   { n: 'Yarrow', c: 0xE8E4C8, h: 0, m: -1, tags: ['staunch'], when: () => true },
    feverfew: { n: 'Feverfew', c: 0xF2F2F2, h: -1, m: 0, tags: ['cool'], when: () => S.day < 30 },
    mugwort:  { n: 'Mugwort', c: 0x8FB08A, h: 1, m: 0, tags: ['dream'], when: () => S.min > 1140 || S.min < 400 },
    rue:      { n: 'Rue', c: 0x7DB5A8, h: 1, m: -1, tags: ['ward', 'bitter'], when: () => true },
    willowbark:{ n: 'Willow bark', c: 0xB89868, h: -1, m: -1, tags: ['cool', 'bitter'], when: () => true },
    nightshade:{ n: 'Nightshade', c: 0x5B3C7A, h: -2, m: 1, tags: ['dream', 'poison'], when: () => S.weather === 'rain' || S.weather === 'fog' },
    wyrmwort: { n: 'Wyrmwort', c: 0xE8C25A, h: 2, m: 1, tags: ['ward', 'dream', 'cool'], hidden: true, when: () => full() }
  };
  const HK = Object.keys(HERBS);
  const RECIPES = [
    { id: 'theriac', n: 'Theriac', need: ['cool', 'ward', 'dream'], rank: 2, d: 'Gran’s old answer to the sickness. Cures one who is ill, and keeps it from them for a week.' },
    { id: 'febrifuge', n: 'Febrifuge', need: ['cool', 'bitter'], d: 'Brings a fever down. Not a cure, but it buys days.' },
    { id: 'nightsight', n: 'Draught of night-sight', need: ['dream', 'dream'], d: 'The dark thins until morning.' },
    { id: 'wardoil', n: 'Warding oil', need: ['ward', 'bitter'], d: 'Paint it on a doorpost or a field edge. Goblins dislike it. So do the priory’s men, if they see it.' },
    { id: 'salve', n: 'Salve', need: ['staunch'], d: 'Eases aches. Restores your strength.' }
  ];
  function recipeFor(list) {
    const tags = []; list.forEach(h => HERBS[h].tags.forEach(t => tags.push(t)));
    for (const r of RECIPES) {
      if (r.rank && rank() < r.rank) continue;
      const pool = tags.slice(); let ok = true;
      for (const t of r.need) { const i = pool.indexOf(t); if (i < 0) { ok = false; break } pool.splice(i, 1) }
      if (ok) return r;
    }
    return null;
  }

  // herb meshes
  const herbGroup = new THREE.Group(); scene.add(herbGroup);
  // geometries and materials are shared: herbs come and go every night
  const HG = [0, 1, 2, 3].map(i => new THREE.BoxGeometry(.07, .3 + i * .05, .07)), HF = new THREE.BoxGeometry(.14, .14, .14), HM = {};
  function herbMesh(k) {
    const gr = new THREE.Group(), c = HERBS[k].c;
    const mt = HM[c] || (HM[c] = [new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(.55) }), new THREE.MeshBasicMaterial({ color: new THREE.Color(c) })]);
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(HG[i], mt[i === 3 ? 1 : 0]);
      m.position.set((i - 1.5) * .09, .18, ((i * 7) % 3 - 1) * .07); m.rotation.z = (i - 1.5) * .15; gr.add(m);
    }
    const f = new THREE.Mesh(HF, mt[1]); f.position.y = .42; gr.add(f);
    return gr;
  }
  function validSpot(x, z) { return hgt(x, z) > .15 && Math.abs(x - riverX(z)) > RW + 1.2 && Math.hypot(x - FIRE.x, z - FIRE.z) > 4; }
  function spawnHerbs(n) {
    const o = O(), cap = 14;
    for (let tries = 0; tries < 60 && n > 0 && o.spots.length < cap; tries++) {
      const a = Math.random() * 6.28, r = 7 + Math.random() * 38, x = FIRE.x + Math.cos(a) * r, z = FIRE.z + Math.sin(a) * r;
      if (!validSpot(x, z)) continue;
      const pool = HK.filter(k => HERBS[k].when()); if (!pool.length) return;
      let k = pool[Math.floor(Math.random() * pool.length)];
      if (HERBS[k].hidden && Math.random() < .5) k = 'yarrow';
      if (k === 'nightshade' && !(Math.abs(x - riverX(z)) < RW + 9)) k = 'rue';
      o.spots.push({ k, x, z, id: Math.random() }); n--;
    }
  }
  const meshes = new Map();
  function syncHerbMeshes() {
    const o = O(), live = new Set();
    for (const s of o.spots) {
      live.add(s.id);
      if (!meshes.has(s.id)) { const m = herbMesh(s.k); m.position.set(s.x, hgt(s.x, s.z), s.z); m.scale.setScalar(HERBS[s.k].hidden ? 1.25 : 1); herbGroup.add(m); meshes.set(s.id, m) }
      meshes.get(s.id).visible = !HERBS[s.k].hidden || o.sight;
    }
    for (const [id, m] of meshes) if (!live.has(id)) { herbGroup.remove(m); meshes.delete(id) }
  }

  // ---------- Second Sight ----------
  // Second Sight drains the world to black and white; what it shows is drawn over the top in soft blue
  const BLUE = new THREE.MeshBasicMaterial({ color: 0x6FA6F2, depthTest: false, depthWrite: false, toneMapped: false, fog: false });
  const glowScene = new THREE.Scene(), glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(90,150,255,.5)'); r.addColorStop(.45, 'rgba(70,125,255,.22)'); r.addColorStop(1, 'rgba(70,125,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) })();
  const glowMat = new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, fog: false });
  const mark = o => o && o.traverse(m => m.layers.enable(7));
  function sightThings() {
    const o = O(), list = [];
    for (const s of o.spots) { const m = meshes.get(s.id); if (m) { mark(m); list.push([s.x, s.z, .4, 1.5]) } }
    for (const v of VILL) { const st = o.ill[v.id]; if (st && (st.s === 'sick' || st.s === 'exposed') && v.g) { mark(v.g); list.push([v.x, v.z, 1, 2.6]) } }
    for (const w of o.wards) list.push([w.x, w.z, .3, 2.8]);
    if (typeof POI !== 'undefined' && POI.dig && !(S.myst && S.myst.dug)) list.push([POI.dig.x, POI.dig.z, .3, 2.4]);
    return list;
  }
  window.__sightDraw = (dt, time) => {
    const u = crt.uniforms.sight, on = running && O().sight;
    u.value = Math.max(0, Math.min(1, u.value + (on ? 1 : -1) * dt * 2.5));
    if (!on) return;
    const list = sightThings(), pulse = 1 + Math.sin(time * 3) * .08;
    while (glowScene.children.length < list.length) glowScene.add(new THREE.Sprite(glowMat));
    glowScene.children.forEach((sp, i) => { const a = list[i]; sp.visible = !!a; if (a) { sp.position.set(a[0], hgt(a[0], a[1]) + a[2], a[1]); sp.scale.setScalar(a[3] * pulse) } });
    mark(ringG);
    const ac = renderer.autoClear, bg = scene.background, sh = renderer.shadowMap.autoUpdate, mask = camera.layers.mask;
    renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; scene.background = null; scene.overrideMaterial = BLUE; camera.layers.set(7);
    renderer.render(scene, camera);
    scene.overrideMaterial = null; camera.layers.mask = mask; renderer.render(glowScene, camera);
    scene.background = bg; renderer.shadowMap.autoUpdate = sh; renderer.autoClear = ac;
  };
  const ringG = new THREE.Group(); scene.add(ringG);
  const ringMats = {}, ringGeos = {};
  const ringMat = c => ringMats[c] || (ringMats[c] = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false }));
  function ring(x, z, c, r = .9) { const m = new THREE.Mesh(ringGeos[r] || (ringGeos[r] = new THREE.RingGeometry(r * .8, r, 24)), ringMat(c)); m.rotation.x = -Math.PI / 2; m.position.set(x, hgt(x, z) + .08, z); ringG.add(m); }
  function sightSetup(on) {
    O().sight = on;
    toast(on ? 'Second Sight: the colour drains. What matters glows blue' : 'Second Sight closes');
    if (on) { SND && SND('warm', player.position); if (!O().sightSeen) { O().sightSeen = 1; O().lore++; note('I looked, the way Gran said I would one day. It is not a thing one sees with the eyes.'); } }
  }
  function refreshRings() {
    while (ringG.children.length) ringG.remove(ringG.children[0]);
    const o = O(); if (!o.sight) return;
    for (const w of o.wards) ring(w.x, w.z, 0xA9CFFF, 1.6);
    for (const v of VILL) { const st = o.ill[v.id]; if (st && st.s === 'sick') ring(v.x, v.z, 0xA9CFFF, 1.1); else if (st && st.s === 'exposed') ring(v.x, v.z, 0xA9CFFF, 1.0) }
    for (const s of o.spots) ring(s.x, s.z, 0xA9CFFF, .6);
    // Gran's digging spot, if you've not found it
    if (typeof POI !== 'undefined' && POI.dig && !(S.myst && S.myst.dug)) ring(POI.dig.x, POI.dig.z, 0xA9CFFF, 1.2);
  }

  // ---------- the disease ----------
  // healthy -> exposed (contact, crowds, open bridge) -> sick (4 days) -> recovering | away. You are untouched.
  const ill = id => O().ill[id];
  function exposure(day) {
    const o = O(), pool = ['ada', 'bram'].filter(id => !o.ill[id]);
    if (S.day < 19 || !pool.length) return;
    let risk = .08 + (S.bridge ? .1 : 0) + (S.weather === 'rain' ? .05 : 0) + (S.day >= 24 ? .1 : 0);
    risk -= ((o.wards.length ? .05 : 0) + (S.fr && S.fr.ada > 6 ? .02 : 0));
    if (g1() && g1().beats.wake) risk += .1; // the wake gathered the whole village
    if (Math.random() < risk) { const id = pool[Math.floor(Math.random() * pool.length)]; o.ill[id] = { s: 'exposed', d: day, treated: 0 }; }
  }
  function nightlyDisease() {
    const o = O(), g = g1();
    for (const id in o.ill) {
      const st = o.ill[id];
      if (id === 'wren' && g) { // the story owns Wren's arc; mirror it
        if (g.wren === 'sick') { st.s = 'sick' } else if (g.wren === 'recovered') st.s = 'ok'; else if (g.wren === 'away') st.s = 'away';
        continue;
      }
      if (st.s === 'exposed' && S.day - st.d >= 2) { st.s = 'sick'; st.d = S.day; st.treated = 0; banner(({ ada: 'Ada', bram: 'Bram' }[id] || id) + ' is ill', 'Keep an eye on the village, and check Second Sight (' + btnName('V', 'Square') + ')'); }
      else if (st.s === 'sick') {
        if (st.immune) continue;
        if (st.treated >= 2 || (st.treated >= 1 && Math.random() < .6)) { st.s = 'ok'; st.immune = S.day + 7; o.trust += 2; o.lore++; mem(id, 'nursed', 'was brought back from the fever'); }
        else if (S.day - st.d >= 4) { st.s = 'away'; }
        else st.treated = Math.max(0, st.treated - 0); // untreated: the days run
      }
    }
    exposure(S.day);
  }
  function applyAway() { // villagers who are 'away' leave the valley (offscreen losses, never shown)
    const o = O();
    for (const v of VILL) { const st = o.ill[v.id]; if (st && st.s === 'away') { v.x = v.tx = 9999; v.z = v.tz = 9999; v.home = { x: 9999, z: 9999 }; if (v.g) v.g.visible = false } }
  }
  function mem(id, k, t) { try { window.__mem && window.__mem(id, k, t) } catch (e) { } }

  // ---------- reputation ----------
  const sus = (n, why) => { const o = O(); o.susp = Math.max(0, o.susp + n); if (why) o.log.push(why) };
  const trust = n => { const o = O(); o.trust = Math.max(0, o.trust + n) };
  function inspection() { // market day with high suspicion
    const o = O();
    if (o.susp < 6 || o.inspected === S.day || S.day % 7 !== 0) return;
    o.inspected = S.day;
    const fine = Math.min(S.coins, 40 + Math.floor(o.susp * 6));
    const warded = o.wards.length;
    S.coins -= fine; o.susp = Math.max(0, o.susp - 3);
    banner('The reeve’s man came by', warded ? `He found the oil on the doorpost. It cost you ${fine} coins to keep it quiet.` : `He asked about your lights at night. ${fine} coins smoothed it over.`);
    note('The reeve’s man asked me about Gran’s “herb-work”. I smiled and paid. I should be more careful about being seen.');
  }

  // ---------- potions ----------
  function nearestSick() {
    let b = null, bd = 49; const o = O();
    for (const v of VILL) { const st = o.ill[v.id]; if (!st || st.s !== 'sick') continue; const d = (v.x - player.position.x) ** 2 + (v.z - player.position.z) ** 2; if (d < bd) { bd = d; b = v } }
    return b;
  }
  function usePotion(id) {
    const o = O(); if (!(o.pot[id] > 0)) return false;
    if (id === 'salve') { S.energy = Math.min(100, S.energy + 35); toast('The salve soothes you'); }
    else if (id === 'nightsight') { o.nightsight = S.day; toast('The dark thins'); sus(.4, 'night-sight'); }
    else if (id === 'wardoil') {
      o.wards.push({ x: player.position.x, z: player.position.z, day: S.day });
      toast('You mark a ward in oil. Goblins will keep off.'); sus(.5, 'ward');
    } else { // febrifuge / theriac
      const v = nearestSick(); if (!v) { toast('No one nearby needs it'); return false }
      const st = o.ill[v.id];
      if (id === 'theriac') { st.s = 'ok'; st.immune = S.day + 7; trust(3); o.lore += 2; }
      else { st.treated = (st.treated || 0) + 1; trust(1.5); }
      if (v.id === 'wren' && g1()) { g1().care += id === 'theriac' ? 3 : 2; }
      if (!o.imm) { o.imm = true; banner('You are not ill', 'You have sat beside the sick all day. “It’s in the blood,” Gran’s note says. “Do not boast of it.”'); note('I have been in the room with the sickness and it does not want me. Gran knew. I understand why she left me the farm.'); }
      sus(.5, 'cure'); mem(v.id, 'cured', id === 'theriac' ? 'was cured by something that smelled of rue' : 'had a fever brought down by your remedy');
      popText({ x: v.x, y: 2, z: v.z }, id === 'theriac' ? 'Cured' : 'Fever eased', '#E8F0C8', true);
    }
    o.pot[id]--; o.lore += 0; return true;
  }

  // ---------- the grimoire ----------
  const dlg = document.createElement('div');
  dlg.id = 'grim'; dlg.className = 'p dlg'; dlg.setAttribute('role', 'dialog'); dlg.style.cssText = 'display:none;max-width:560px;max-height:84vh;overflow:auto';
  document.body.appendChild(dlg);
  let sel = [], atCauldron = false;
  function renderGrim() {
    const o = O(), have = HK.filter(k => o.herbs[k] > 0);
    let h = `<h2>Gran’s grimoire</h2><div style="opacity:.8;margin-bottom:8px">${MOON[moon()]} moon · ${RANKS[rank()]} · lore ${o.lore} · trust ${o.trust.toFixed(0)} · suspicion ${o.susp.toFixed(0)}</div>`;
    h += '<h3>Pouch</h3><div>' + (have.length ? have.map(k => `<button class="gh" data-h="${k}" style="margin:2px;${sel.includes(k) ? 'outline:2px solid #E8C25A' : ''}">${HERBS[k].n} ×${o.herbs[k]} <small>(${['cold','cool','·','warm','hot'][HERBS[k].h+2]}, ${['dry','dryish','·','moist','wet'][HERBS[k].m+2]})</small></button>`).join('') : '<i>Nothing gathered yet. Herbs grow in the wood edges and by the water. Press ' + btnName('V', 'Square') + ' for Second Sight.</i>') + '</div>';
    if (atCauldron) {
      const r = sel.length ? recipeFor(sel) : null;
      const sum = sel.reduce((a, k) => [a[0] + HERBS[k].h, a[1] + HERBS[k].m], [0, 0]);
      h += `<h3>Cauldron</h3><div>${sel.length ? sel.map(k => HERBS[k].n).join(' + ') : '<i>Choose up to three herbs.</i>'}</div>`;
      if (sel.length) h += `<div style="opacity:.8">Balance: ${sum[0] > 0 ? 'warm' : sum[0] < 0 ? 'cold' : 'even'}, ${sum[1] > 0 ? 'moist' : sum[1] < 0 ? 'dry' : 'even'}${r && o.known[r.id] ? ' · makes ' + r.n : ' · (unknown result)'}</div>`;
      h += `<button id="gBrew" ${sel.length ? '' : 'disabled'}>Brew (an hour or so)</button>`;
    } else h += '<div style="opacity:.7;margin-top:6px">Brew at the cauldron by the fire.</div>';
    h += '<h3>Remedies</h3><div>' + (Object.keys(o.pot).filter(k => o.pot[k] > 0).map(k => { const r = RECIPES.find(x => x.id === k); return `<div><b>${r.n}</b> ×${o.pot[k]} <button class="gu" data-u="${k}">Use</button><br><small>${r.d}</small></div>` }).join('') || '<i>None yet.</i>') + '</div>';
    h += '<h3>Known recipes</h3><div>' + (RECIPES.filter(r => o.known[r.id]).map(r => `<div><b>${r.n}</b>: ${r.need.join(' + ')}</div>`).join('') || '<i>Experiment. Write down what works.</i>') + '</div>';
    h += '<button class="close" id="gClose" style="margin-top:10px">Close</button>';
    dlg.innerHTML = h;
    dlg.querySelectorAll('.gh').forEach(b => b.onclick = () => { const k = b.dataset.h; const i = sel.indexOf(k); if (i >= 0) sel.splice(i, 1); else if (sel.length < 3 && sel.filter(x => x === k).length < o.herbs[k]) sel.push(k); renderGrim() });
    dlg.querySelectorAll('.gu').forEach(b => b.onclick = () => { usePotion(b.dataset.u); renderGrim() });
    $('gClose').onclick = closeDlg;
    const bb = $('gBrew'); if (bb) bb.onclick = brew;
  }
  const _od = openDlg;
  openDlg = function (id) { if (id === 'grim') { if (S.dlg) closeDlg(); S.dlg = 'grim'; renderGrim(); dlg.style.display = 'block'; return } return _od(id) };
  function openGrim(at) { atCauldron = !!at; sel = []; openDlg('grim'); }

  function brew() {
    const o = O(); if (!sel.length) return;
    const list = sel.slice(); list.forEach(k => o.herbs[k]--);
    S.min += 60; S.energy = Math.max(0, S.energy - 2);
    const r = recipeFor(list); sel = [];
    if (!r || (list.includes('nightshade') && !r)) {
      toast('It curdles into a grey sludge'); popText(FIRE, 'Spoiled', '#9A9A8A', true);
    } else {
      const bonus = full() ? 2 : 1; // the moon doubles the batch
      o.pot[r.id] = (o.pot[r.id] || 0) + bonus;
      if (!o.known[r.id]) { o.known[r.id] = 1; o.lore += 2; banner('A new recipe: ' + r.n, r.d); note('Wrote down ' + r.n + ' in Gran’s book.'); }
      else { o.lore += .2; toast(r.n + ' ×' + bonus + (full() ? ' (the full moon helped)' : '')); }
      if (S.min > 1260 || S.min < 360) sus(.3, 'night brewing'); if (list.includes('nightshade')) sus(.3, 'poison herb');
      if (o.fam >= 1) o.fam += .1;
    }
    renderGrim();
  }

  // ---------- the familiar: a black cat that finds herbs ----------
  let cat = null;
  function makeCat() {
    const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: 0x1B1822 }), inner = new THREE.MeshLambertMaterial({ color: 0x3A2E3C });
    const B = (w, h, d, x, y, z, m, par) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m || mat); o.position.set(x, y, z); o.castShadow = true; (par || g).add(o); return o };
    const body = new THREE.Group(); body.position.y = .27; g.add(body);
    B(.24, .2, .38, 0, 0, -.02, mat, body); B(.2, .18, .2, 0, .02, .17, mat, body);           // chest, hips
    const head = new THREE.Group(); head.position.set(0, .1, .27); body.add(head);
    B(.2, .17, .17, 0, 0, 0, mat, head); B(.1, .06, .05, 0, -.03, .09, inner, head);
    for (const s of [-1, 1]) { B(.06, .09, .04, s * .07, .12, -.02, mat, head); B(.035, .035, .02, s * .05, .02, .09, new THREE.MeshBasicMaterial({ color: 0xE8E060 }), head) }
    const tail = new THREE.Group(); tail.position.set(0, .06, -.2); body.add(tail); B(.05, .05, .16, 0, .03, -.07, mat, tail); const tip = new THREE.Group(); tip.position.set(0, .06, -.15); tail.add(tip); B(.045, .12, .045, 0, .05, 0, mat, tip);
    const legs = [[-.08, .14], [.08, .14], [-.08, -.17], [.08, -.17]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, .27, z); g.add(l); B(.07, .26, .07, 0, -.13, 0, mat, l); return l });
    g.userData = { body, head, tail, tip, legs, ph: 0, still: 0, px: 0, pz: 0 }; scene.add(g); return g;
  }
  let catT = 0, catNote = 0;
  function catTick(dt) {
    const o = O(); if (rank() < 1 || !o.pages1) { }
    if (!(o.fam >= 1)) return;
    if (!cat) { cat = makeCat(); cat.position.set(player.position.x + 2, 0, player.position.z + 2) }
    const tx = player.position.x - Math.sin(player.rotation.y) * 1.6 + Math.cos(catT * .5) * .8, tz = player.position.z - Math.cos(player.rotation.y) * 1.6;
    let target = { x: tx, z: tz }; catT += dt;
    // goes to sit by the nearest herb it knows of
    if (!S.dlg) { let b = null, bd = 900; for (const s of o.spots) { const d = (s.x - player.position.x) ** 2 + (s.z - player.position.z) ** 2; if (d < bd && d > 25) { bd = d; b = s } } if (b && bd < 400 && (catT % 60) < 25) target = { x: b.x + .5, z: b.z + .5 } }
    const dx = target.x - cat.position.x, dz = target.z - cat.position.z, d = Math.hypot(dx, dz);
    const U = cat.userData; let moved = 0;
    if (d > .3) { const sp = Math.min(d * 2.2, 5) * dt; cat.position.x += dx / d * sp; cat.position.z += dz / d * sp; moved = sp; let da = Math.atan2(dx, dz) - cat.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); cat.rotation.y += da * Math.min(1, dt * 9) }
    cat.position.y = hgt(cat.position.x, cat.position.z);
    // gait follows the distance actually travelled, so the paws stay planted instead of skating
    const spd = moved / Math.max(dt, 1e-4), run = Math.min(1, spd / 1.2); U.ph += moved * 7.5; U.still = moved > 0 ? 0 : U.still + dt;
    const sit = U.still > 1.2 ? Math.min(1, (U.still - 1.2) * 2) : 0, sw = Math.sin(U.ph);
    U.legs.forEach((l, i) => { const ph = U.ph + (i === 0 || i === 3 ? 0 : Math.PI); l.rotation.x = Math.sin(ph) * .7 * run; if (sit && i > 1) l.rotation.x = -1.2 * sit; });
    U.body.position.y = .27 - sit * .1 + Math.abs(sw) * .025 * run; U.body.rotation.x = sit * -.45; U.body.rotation.z = sw * .04 * run;
    U.head.rotation.x = sit * .45 + Math.sin(catT * .8) * .04; U.head.rotation.y = Math.sin(catT * .6) * .25 * sit;
    U.mT = (U.mT === undefined ? 8 : U.mT) - dt; if (U.mT < 0) { U.mT = 28 + Math.random() * 40; if (!S.dlg && Math.hypot(cat.position.x - player.position.x, cat.position.z - player.position.z) < 14) SND('cat', { x: cat.position.x, y: .5, z: cat.position.z }) }   // an occasional meow
    U.tail.rotation.x = -.5 + sit * .5 + Math.sin(catT * 2) * .08; U.tip.rotation.x = -.2 + Math.sin(catT * 3.2 + 1) * .5; U.tail.rotation.y = Math.sin(catT * 1.7 + sw * run) * (.25 + .15 * run);
  }

  // ---------- interaction: herb picking, cauldron, grimoire ----------
  EXTRA_T.push((R_, d2, p) => {
    const o = O();
    for (const s of o.spots) { if (HERBS[s.k].hidden && !o.sight) continue; if (d2(s) < 1.7) { R_({ kind: 'occ', occ: 'herb', s, at: s, label: o.sight || o.known.seen ? 'Gather ' + HERBS[s.k].n : 'Gather a plant', tool: 4 }); break } }
    if (o.pages && d2(FIRE) < 3.2 && S.pot) R_({ kind: 'occ', occ: 'brew', at: FIRE, label: 'Brew at the cauldron' + (PAD.con ? '' : ' (G)'), tool: 4 });
  });
  const _act = act;
  act = function (quiet) {
    if (!S.act && !fading && !S.dlg && !S.boardOpen) {
      const T = targetInfo();
      if (T && T.kind === 'occ') {
        if (T.occ === 'brew') { openGrim(true); return }
        const o = O(), s = T.s; o.spots = o.spots.filter(x => x !== s);
        let n = 1 + (full() ? 1 : 0) + (Math.random() < .25 ? 1 : 0);
        o.herbs[s.k] = (o.herbs[s.k] || 0) + n; o.lore += .3;
        popText({ x: s.x, y: hgt(s.x, s.z) + .8, z: s.z }, `+${n} ${HERBS[s.k].n}`, '#CFE8B0', true);
        SND('pickup', { x: s.x, y: 0, z: s.z }); emit({ x: s.x, y: hgt(s.x, s.z) + .3, z: s.z }, 8, ['#B9A4F0', '#CFE8B0'], { size: .06, up: 1, spread: .3, life: .8 });
        if (S.min > 1200 || S.min < 360) sus(.15); if (!o.firstHerb) { o.firstHerb = 1; note('Gathered my first herb for the book. My hands knew which.') }
        syncHerbMeshes(); return;
      }
    }
    return _act(quiet);
  };
  addEventListener('keydown', e => {
    if (e.repeat || !running || S.boardOpen) return; const k = e.key.toLowerCase();
    if (k === 'g' && S.dlg !== 'talk' && (!S.dlg || S.dlg === 'grim')) { e.preventDefault(); e.stopImmediatePropagation(); S.dlg === 'grim' ? closeDlg() : openGrim(Math.hypot(player.position.x - FIRE.x, player.position.z - FIRE.z) < 3.2) }
    if (k === 'v' && !S.dlg && O().pages) { e.preventDefault(); e.stopImmediatePropagation(); sightSetup(!O().sight); }
  }, true);

  // ---------- moon HUD ----------
  const mh = document.createElement('div'); mh.id = 'moonHud';
  mh.style.cssText = 'font:12px/1.3 serif;padding-left:4px;color:#ECE3C8;opacity:.75;pointer-events:none;text-shadow:0 1px 2px #000';
  ($('side') || document.body).appendChild(mh);
  const glyph = ['●', '☽', '◐', '◗', '○', '◖', '◑', '☾'];
  function hudMoon() { const o = O(); mh.style.display = o.pages ? '' : 'none'; mh.textContent = glyph[moon()] + ' ' + MOON[moon()] + ' moon' + (o.sight ? '  ·  Sight' : '') + (o.ill && Object.values(o.ill).some(s => s.s === 'sick') ? '  ·  ☠ sickness in the village' : ''); }

  // ---------- ticks ----------
  let last = performance.now(), acc = 0, sightDrain = 0;
  function tick() {
    const now = performance.now(), dt = Math.min(.2, (now - last) / 1000); last = now; acc += dt;
    if (!running) return; const o = O();
    // Gran's pages unlock the book
    const pg = S.story && S.story.pages; if (pg && Object.keys(pg).length && !o.pages && !S.day0) { o.pages = 1; o.fam = Math.max(o.fam, 0); toast('Gran’s book is yours now. ' + btnName('G', 'L3') + ' opens it.', 4); o.lore += 1 }
    if (pg && pg[2] && !o.fam) { o.fam = 1; toast('A black cat has taken to following you') }
    if (acc < .5) { catTick(dt); return }
    const step = acc; acc = 0; catTick(0);
    if (o.spotDay !== S.day) { o.spotDay = S.day; o.spots = o.spots.slice(-6); spawnHerbs(8 + Math.floor(rank() * 1.5)); inspection(); }
    if (o.sight) { sightDrain += step; if (sightDrain > 15) { sightDrain = 0; S.energy = Math.max(0, S.energy - 1); if (S.energy < 5) sightSetup(false) } }
    // wards drive goblins off and fade
    o.wards = o.wards.filter(w => S.day - w.day < 6);
    for (const gb of (typeof GOBS !== 'undefined' ? GOBS : [])) { if (!gb.alive) continue; for (const w of o.wards) { const dx = gb.x - w.x, dz = gb.z - w.z, d = Math.hypot(dx, dz); if (d < 7 && d > .01) { gb.x += dx / d * 3 * step; gb.z += dz / d * 3 * step; if (gb.g) gb.g.position.set(gb.x, hgt(gb.x, gb.z), gb.z) } } }
    syncHerbMeshes(); refreshRings(); hudMoon();
    if (o.nightsight === S.day && (S.min > 1140 || S.min < 400)) { if (!tick.l) { tick.l = new THREE.PointLight(0xB8C8FF, .9, 28); tick.l.visible = false; scene.add(tick.l) } tick.l.position.set(player.position.x, player.position.y + 2, player.position.z) } else if (tick.l) { scene.remove(tick.l); tick.l = null }
    // being seen: familiar, night work, lit window on market day
    if (S.min === 0) { }
  }
  setInterval(tick, 120);

  // nightly: weather of the soul, disease, trust decay, herbs wither
  const _ov = overnight;
  overnight = function (f) {
    const r = _ov(f), o = O();
    nightlyDisease(); applyAway();
    if (o.fam >= 1) sus(.1);
    o.susp = Math.max(0, o.susp - .35); // the village forgets, slowly
    if (o.trust >= 6 && !o.gifted) { o.gifted = 1; o.herbs.yarrow = (o.herbs.yarrow || 0) + 2; o.herbs.rue = (o.herbs.rue || 0) + 1; r && (r.msg = (r.msg || '') + ' Someone left a bundle of herbs at the door.') }
    if (S.day >= 34) { const rk = rank(); if (rk >= 3 && !o.crowned) { o.crowned = 1; note('I am what Gran was. I do not know whether to be proud.') } }
    if (full()) toast && setTimeout(() => toast('A full moon tonight'), 500);
    return r;
  };

  window.__occult = { O, HERBS, RECIPES, rank, moon, openGrim, spawnHerbs, usePotion, sightSetup, brew, nightlyDisease, sus, trust, inspection };
});
