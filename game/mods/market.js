// mod: market. The seed stall: buying has its own place, and the shipping crate is only for selling.
// Loaded before guide, whose day-one lesson points here.
DEMESNE_MODS.push(function marketMod() {
  // the first clear patch near the crate, well apart from the other things you press Use at
  const clear = (x, z) => hgt(x, z) > -.1 && [[0, 0], [.9, 0], [-.9, 0], [0, .9], [0, -.9], [0, 2]].every(([a, b]) => !collide(x + a, z + b)) &&
    [BIN, DOOR, BOARD, WOOD, FIRE, { x: HOUSE.x - 5.2, z: HOUSE.z + 4.4 }].every(p => Math.hypot(x - p.x, z - p.z) > 3.8) && !(x > PX0 - 2 && x < PX0 + COLS + 2 && z > PZ0 - 2 && z < PZ0 + ROWS + 2);
  let P = null;
  for (let r = 4; r <= 12 && !P; r += .5) for (let i = 0; i < 24 && !P; i++) { const a = i / 24 * 6.283, x = BIN.x + Math.cos(a) * r, z = BIN.z + Math.sin(a) * r; if (clear(x, z)) P = { x, z } }
  if (!P) P = { x: BIN.x + 4, z: BIN.z };

  const g = new THREE.Group(), y = hgt(P.x, P.z);
  const wood = mat('#8A6038'), dark = mat('#5A3A22'), red = mat('#C2503C'), cream = mat('#F2E2BC'), sack = mat('#C8A870'), seed = mat('#E8C24A'), green = mat('#6E9A3A');
  const bx = (m, x, yy, z, sx, sy, sz) => { const o = mesh(G.box, m, x, yy, z, false); o.scale.set(sx, sy, sz); g.add(o); return o };
  bx(wood, 0, .42, .1, 1.8, .84, .7); bx(dark, 0, .9, .1, 1.95, .12, .85);
  for (const x of [-.92, .92]) bx(dark, x, 1.05, -.3, .13, 2.1, .13);
  for (let i = 0; i < 7; i++) bx(i % 2 ? cream : red, -.93 + i * .31, 2.16, -.05, .31, .14, 1.05);
  for (let i = 0; i < 7; i++) bx(i % 2 ? cream : red, -.93 + i * .31, 2.0, .48, .31, .2, .08);
  for (const [x, z] of [[-1.3, .15], [1.28, .35]]) { bx(sack, x, .26, z, .5, .52, .46); bx(sack, x, .57, z, .34, .14, .32); bx(seed, x, .67, z, .26, .06, .24) }
  for (const [x, m] of [[-.5, seed], [0, green], [.5, red]]) bx(m, x, 1.04, .1, .3, .18, .3);
  g.position.set(P.x, y, P.z); scene.add(g);
  solids.push({ x: P.x, z: P.z, r: .85 });
  // grass and flowers must not poke through the counter
  for (const px of INSTS) {
    let hit = false;
    for (let i = 0; i < px.mats.length / 16; i++) { const x = px.mats[i * 16 + 12], z = px.mats[i * 16 + 14]; if (Math.hypot(x - P.x, z - P.z) > 1.6) continue; hit = true; px.mats.fill(0, i * 16, i * 16 + 16); px.mats[i * 16 + 15] = 1 }
    if (hit) fillInst(px);
  }

  EXTRA_T.push((R_, d2) => { if (d2(P) < 5.5) R_({ kind: 'stall', at: P, label: 'Seed stall: buy seeds and tools', tool: 4, cost: 0 }) });
  window.__stall = P;

  if (window.__biotut) window.__biotut.TIPS.unshift({ id: 'stall', early: 1, t: 'The seed stall', h: () => `Seeds and tools are bought at the striped stall now. The shipping crate is for selling, and lets you choose what goes.`, when: () => S.day >= 1 && Math.hypot(player.position.x - BIN.x, player.position.z - BIN.z) < 5 });
});
