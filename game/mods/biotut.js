// mod: biotut. Short one-off tips for the newer mechanics: tool tiers, valley gates, the marsh, Frostpeak,
// villager routines and the wisp event. They use the tutorial card, never interrupt another tutorial,
// and name the right button for keyboard or controller.
DEMESNE_MODS.push(function bioTutMod() {
  const hr = () => S.min / 60;
  const U = () => useName();
  const near = (o, r) => o && Math.hypot(player.position.x - o.x, player.position.z - o.z) < r;
  const TIPS = [
    { id: 'folk', t: 'Folk of Hollins End', h: () => 'Everyone keeps a weekly timetable. Market day is every 7th day at the board, fire night is the 6th day after dusk. Talk to people every day and they will warm to you, and a gift on their birthday counts double.',
      when: () => S.day >= 3 && VILL.some(v => v.plan && !v.stay && Math.hypot(v.x - player.position.x, v.z - player.position.z) < 5 && S.met[v.id]) },
    { id: 'tiers', t: 'Better tools, better finds', h: () => 'Tougher trees and ores need a better tool: a sharper axe for uncommon trees, the copper pickaxe for copper and bog iron, the iron pickaxe for gold and silver. Upgrades are sold at the seed stall and the board.',
      when: () => !!S.__gated || S.day >= 4 },
    { id: 'gate', t: 'A way through', h: () => `This pass is closed. Gather what the sign asks for, stand at the barrier and press ${U()} to open it. Hold the button to keep working.`,
      when: () => window.__biomes && Object.entries(__biomes.GATE).some(([id, G]) => !S.gate[id] && near(G, 13)) },
    { id: 'marsh', t: 'The Sunken Marsh', h: () => `Cattails and cranberries grow in the mud. Willow needs the sharper axe, bog iron needs the copper pickaxe. At night or in fog, wisps drift over the water: stand close and press ${U()} to jar one.`,
      when: () => S.bioSeen && S.bioSeen.marsh },
    { id: 'frost', t: 'Frostpeak', h: () => `Silver and frost crystal need the iron pickaxe, frost pine needs the iron axe. Every 6th night an aurora lights the sky and the ore gives an extra piece. Snowcaps grow in the drifts.`,
      when: () => S.bioSeen && S.bioSeen.frost },
    { id: 'wisp', t: 'Will-o’-the-wisp', h: () => `A wisp glows over the water. Walk up slowly (they shy from running) and press ${U()} to jar it. They are worth a lot and Sedge loves them.`,
      when: () => window.__biomes && __biomes.wispNear && __biomes.wispNear() }
  ];
  S.tips = S.tips || {};
  const card = () => $('tut');
  let cur = null, until = 0;
  const busy = () => !running || S.day0 || S.dlg || CINE.on || TUT.on || (window.__occulttut && __occulttut.state().on) || S.boardOpen;
  const show = tp => { cur = tp; until = performance.now() + 16000; S.tips[tp.id] = 1; $('tutN').textContent = 'Tip'; $('tutT').textContent = tp.t; $('tutH').textContent = tp.h(); card().classList.remove('ok'); $('tutSkip').textContent = 'Got it'; card().style.display = 'block' };
  const hide = () => { if (!cur) return; cur = null; card().style.display = 'none'; $('tutSkip').textContent = 'Skip tutorial' };
  $('tutSkip').addEventListener('click', hide);
  // a controller can dismiss it with Circle as well
  setInterval(() => {
    S.tips = S.tips || {};
    if (cur) { if (performance.now() > until || busy()) hide(); else $('tutH').textContent = cur.h(); return }
    if (busy() || bOn) return;   // one announcement at a time
    for (const tp of TIPS) if (!S.tips[tp.id] && (tp.early || S.day >= 3)) { let ok = false; try { ok = tp.when() } catch (e) { } if (ok) { show(tp); return } }
  }, 700);
  // a blocked swing is the best time to explain tiers
  const _toast = toast;
  toast = function (txt, s) { try { if (/^Too (tough|hard) for your/.test(txt)) S.__gated = 1 } catch (e) { } return _toast(txt, s) };

  // ---- controller: the grimoire and Second Sight were keyboard only. L3 opens the grimoire, Square toggles the Sight
  const prev = {};
  const key = k => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  const _pp = pollPad;
  pollPad = function (dt) {
    _pp(dt);
    try {
      const gs = navigator.getGamepads ? navigator.getGamepads() : []; let gp = null; for (const g of gs) if (g && g.connected) { gp = g; break }
      if (!gp) return;
      const down = i => !!(gp.buttons[i] && gp.buttons[i].pressed), edge = i => { const d = down(i), e = d && !prev[i]; prev[i] = d; return e };
      const l3 = edge(10), sq = edge(2), ci = edge(1);
      if (ci && cur && !S.dlg) hide();
      if (!running || CINE.on || S.boardOpen) return;
      if (l3 && (!S.dlg || S.dlg === 'grim')) key('g');
      if (sq && !S.dlg && S.tool !== 2) key('v');
    } catch (e) { }
  };
  // the prompt cap and the corner list say Cross, not Space, when a controller is in use
  const kh0 = () => document.getElementById('keyhints');
  let kbHtml = null, padOn = false;
  setInterval(() => {
    const pk = document.getElementById('pk'), kh = kh0();
    if (PAD.con !== padOn) {
      padOn = PAD.con;
      if (kh) { if (kbHtml === null) kbHtml = kh.innerHTML; kh.innerHTML = padOn ? '<div><b>L-stick</b>Move</div><div><b>Cross</b>Use / act</div><div><b>L1 R1</b>Tools</div><div><b>Triangle</b>Journal &nbsp;<b>L2</b>Bag &nbsp;<b>Pad</b>Map</div><div class="kgrim"><b>L3</b>Grimoire &nbsp;<b>Square</b>Second Sight</div><div><b>R3</b>Eat &nbsp;<b>Options</b>Settings</div>' : kbHtml }
    }
    if (pk) pk.textContent = padOn ? 'Cross' : keyName(BIND.use);
  }, 400);
  window.__biotut = { TIPS };
});
