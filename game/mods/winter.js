// mod: winter. Farming goes quiet from day 15, so winter gets its own things to do: tracks in the snow that lead somewhere,
// work by the lamp (whittling and spinning, no energy needed), and the Midwinter night at the fire.
DEMESNE_MODS.push(function winterMod() {
  const W = () => (S.win = S.win || { clues: 0, mid: 0, made: 0, last: 0 });
  const isWinter = () => S.day >= 15 && S.day <= 28;
  const ensure = () => { for (const k of ['toys', 'cloth']) if (!(S[k] > 0)) S[k] = 0; };
  ITEMS.toys = { n: ['carved toy', 'carved toys'], p: 30, c: '#C8A070' };
  ITEMS.cloth = { n: ['length of cloth', 'lengths of cloth'], p: 90, c: '#CFC3A6' };
  try {
    NEWICON.toys = '<rect x="5" y="9" width="10" height="7" rx="1" fill="#C8A070"/><rect x="7" y="4" width="6" height="6" rx="1" fill="#E0BE8A"/><rect x="8" y="6" width="1.6" height="1.6" fill="#4A3220"/><rect x="10.8" y="6" width="1.6" height="1.6" fill="#4A3220"/>';
    NEWICON.cloth = '<path d="M3 5 L17 4 L16 16 L4 17z" fill="#CFC3A6"/><path d="M3 9 L17 8 M4 13 L16 12" stroke="#A89A7A" stroke-width="1.2"/>';
  } catch (e) { }
  ensure();

  // ---------- tracks in the snow ----------
  const CLUES = [
    ['Small bare prints, going one way in the night, deep at the toes. Whoever it was carried something heavy.', 1],
    ['The prints stop at a ring of flat stones. Under the snow there is a chalk mark, and it is Gran’s.', 1],
    ['A cat’s prints join the walker’s here. They walk side by side, close, like old company.', 1],
    ['The trail goes up to the stone door in the hill, and does not come back down.', 2],
    ['Scratched in the ice by the door is a name that is not Gran’s. It is older than hers.', 2],
    ['Tucked in a root: a clay jar sealed with wax. Inside, a dried bitter paste. On the lid, in her hand: “The winter I should have died.”', 3]
  ];
  let trk = null;
  const clearTrk = () => { if (trk) { scene.remove(trk.g); trk = null } };
  function spawnTrk() {
    clearTrk(); if (!isWinter() || W().clues >= CLUES.length) return;
    for (let n = 0; n < 120; n++) {
      const a = Math.random() * 6.283, r = 11 + Math.random() * (13 + n * .15), x = FIRE.x + Math.cos(a) * r, z = FIRE.z + Math.sin(a) * r;
      if (collide(x, z) || hgt(x, z) < .2) continue;
      const g = new THREE.Group(), dark = new THREE.MeshBasicMaterial({ color: 0x4A3F3A }), dir = Math.random() * 6.283;
      for (let i = 0; i < 7; i++) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(.16, .03, .26), dark), t = i * .8, side = i % 2 ? .22 : -.22;
        const px = x + Math.cos(dir) * t - Math.sin(dir) * side, pz = z + Math.sin(dir) * t + Math.cos(dir) * side;
        p.position.set(px - x, hgt(px, pz) - hgt(x, z) + .05, pz - z); p.rotation.y = -dir; g.add(p);
      }
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(.18, 0), new THREE.MeshBasicMaterial({ color: 0xFFC866 })); m.position.y = 1.1; m.name = 'mk'; g.add(m);
      g.position.set(x, hgt(x, z), z); scene.add(g); trk = { x, z, g, m }; return;
    }
  }
  setInterval(() => { if (trk && trk.m) trk.m.position.y = 1.1 + Math.sin(performance.now() / 400) * .12 }, 50);
  function follow() {
    if (!trk) return;
    if (S.energy < 3) { toast('Too tired to follow tracks tonight.'); return }
    const w = W(), i = Math.min(CLUES.length - 1, w.clues), c = CLUES[i];
    S.energy -= 3; S.min += 25; w.clues++; w.last = S.day;
    S.occ = S.occ || {}; S.occ.lore = (S.occ.lore || 0) + c[1];
    popText({ x: trk.x, y: 1.6, z: trk.z }, `+${c[1]} lore`, '#C9A8F2', true); SND('find');
    toast(c[0], 7);
    try { __diaryNote('Tracks in the snow, ' + w.clues + ' of ' + CLUES.length + ': ' + c[0]) } catch (e) { }
    try { gainXP('forage', 6) } catch (e) { }
    if (w.clues === CLUES.length) { S.coins += 60; setTimeout(() => banner('Gran’s jar', 'She knew. She lived through it. The recipe is half in her hand and half in yours', '#C9A8F2'), 1800) }
    clearTrk(); hud();
  }

  // ---------- work by the lamp, indoors ----------
  const CH = { x: 3.0, z: 0.4 };
  const task = () => S.wool >= 2 ? { k: 'cloth', t: 'Spin 2 wool into cloth', min: 90, take: () => { S.wool -= 2 }, n: 1 } : S.logs >= 2 ? { k: 'toys', t: 'Whittle 2 logs into a toy', min: 60, take: () => { S.logs -= 2 }, n: 1 } : null;
  EXTRA_T.push((R_, d2) => {
    if (!window.__interior || !__interior.isIn(player.position.x, player.position.z)) return;
    const I = __interior.INT, at = { x: I.x + CH.x, z: I.z + CH.z };
    if (d2(at) < 1.9) { const t = task(); R_(t ? { kind: 'occ', occ: 'work', at, label: `${t.t} (${t.min} min, no energy)`, tool: 4 } : { label: 'Work by the lamp: bring 2 logs to whittle or 2 wool to spin', none: true }); }
  });
  const _act = act;
  act = function (quiet) {
    if (!S.act && !fading && !S.dlg && !S.boardOpen) {
      const T = targetInfo();
      if (T && T.kind === 'occ' && T.occ === 'work') {
        const t = task(); if (!t) return; t.take(); ensure(); S[t.k] += t.n; S.min += t.min; W().made++;
        SND('dig'); popText(player.position, `+1 ${ITEMS[t.k].n[0]}`, '#F3D7A0', true); try { gainXP('forage', 3) } catch (e) { }
        toast('The lamp burns low while you work. ' + (isWinter() ? 'Winter evenings go quickly like this.' : '')); hud(); return;
      }
      if (T && T.kind === 'occ' && T.occ === 'track') { follow(); return }
    }
    return _act(quiet);
  };
  EXTRA_T.push((R_, d2) => {
    if (trk && d2(trk) < 2.6 && !(window.__interior && __interior.isIn(player.position.x, player.position.z)))
      R_({ kind: 'occ', occ: 'track', at: { x: trk.x, z: trk.z }, label: `Follow the tracks (clue ${W().clues + 1} of ${CLUES.length})`, tool: 4 });
  });

  // ---------- each morning ----------
  const _ov = overnight;
  overnight = function (f) {
    const r = _ov(f); ensure();
    if (isWinter()) {
      spawnTrk();
      if (trk && r && typeof r.msg === 'string') {
        const dx = trk.x - FIRE.x, dz = trk.z - FIRE.z, dir = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'east' : 'west') : (dz > 0 ? 'south' : 'north');
        r.msg += ' Fresh tracks in the snow, ' + dir + ' of the fire.';
      }
    } else clearTrk();
    return r;
  };

  // ---------- Midwinter night, day 21 (or the next evening, if you were asleep, indoors or busy on the 21st) ----------
  function midwinter() {
    const w = W(); w.mid = 1;
    const F = FIRE, vs = VILL.filter(v => !v.away && !v.sick), ids = vs.map(v => v.id);
    const put = (v, x, z) => { v.x = x; v.z = z; v.tx = x; v.tz = z; v.g.position.set(x, hgt(x, z), z) };
    const deep = w.clues >= 3;
    __playScene([
      __orbit(F.x, F.z, { r: 6.5, h: 3.2, a0: 1.2, a1: 1.7, d: 5.5, ly: 1.2, cap: 'Midwinter. The longest night. They came to the fire again, fewer and quieter, and nobody said the Fenners’ name.', on: () => vs.forEach((v, i) => put(v, F.x + Math.cos(i * 2.1 + .5) * 2.2, F.z + Math.sin(i * 2.1 + .5) * 2.2)) }),
      __orbit(F.x, F.z, { r: 4.4, h: 2.1, a0: 3.4, a1: 3.9, d: 5, ly: 1.3, cap: deep ? 'Wren looked at you a long moment. “You’ve been following the tracks. Don’t tell Ada what’s at the end of them. Not yet.”' : 'Wren pressed a pine sprig into your hand. “For the door. Your gran always hung one on the longest night.”' })
    ], () => {
      try { VILL.forEach(v => { v.cheer = false; vAnim(v, 'Idle', { force: 1 }) }) } catch (e) { }
      ids.forEach(id => { S.fr[id] = Math.min(10, (S.fr[id] || 0) + 1); __mem(id, 'midwinter', 'sat with you at the Midwinter fire') });
      S.nour = Math.min(100, (S.nour || 0) + 10); S.energy = Math.min(100, S.energy + 15);
      S.occ = S.occ || {}; S.occ.lore = (S.occ.lore || 0) + (deep ? 3 : 1);
      try { __diaryNote('Midwinter at the fire. A hot meal, and for one night nobody counted the sick.') } catch (e) { }
      toast('A hot meal and company. You feel stronger. (+10 nourishment)', 5); hud();
    });
  }
  setInterval(() => { if (running && !CINE.on && !S.dlg && !S.act && !fading && (S.day === 21 || S.day === 22) && S.min >= 1050 && !W().mid && !(window.__interior && __interior.isIn(player.position.x, player.position.z))) midwinter() }, 2000);

  window.__winter = { W, follow, spawnTrk, trk: () => trk, CLUES, midwinter };
});
