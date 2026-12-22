// mod: gameplay. Responsive sword: the blow lands at the start of the swing, not the end.
DEMESNE_MODS.push(function gameplayMod() {
  DUR.slash = .4;
  const SLASH_AT = .07;
  const _fa = finishAct;
  finishAct = function (A) {
    if (A && A.k === 'slash' && A.fired) { // already struck; just pay the cost
      const T = A.T || {};
      S.energy = Math.max(0, S.energy - (T.cost || 0)); S.min += T.cost ? 6 : 0; hud && hud();
      return;
    }
    return _fa(A);
  };
  (function loop() {
    const A = S.act;
    if (A && A.k === 'slash') {
      if (A.dur > .3) A.dur = .3;
      if (!A.fired && A.t >= SLASH_AT) {
        A.fired = 1;
        try { (A.T && A.T.kind === 'swing') ? whiff(A) : slash(A.pos); } catch (e) { console.error(e) }
      }
    }
    requestAnimationFrame(loop);
  })();
});
// the base sword is slow to recover: twice the gap between swings it had before
DEMESNE_MODS.push(function swordCooldown() {
  const CD = .54; // seconds after the strike, on top of the 0.3s swing
  let ready = 0;
  const _act = act;
  act = function (quiet) {
    if (S.tool === 6 && performance.now() < ready) { return }
    const had = S.act; const r = _act(quiet);
    if (!had && S.act && S.act.k === 'slash') ready = performance.now() + (S.act.dur + CD) * 1000;
    return r;
  };
});
// she is malnourished at the start: weaker, slower, until she has been eating properly
DEMESNE_MODS.push(function nourishMod() {
  S.nour = S.nour === undefined ? 18 : S.nour;
  const BASE = Object.assign({}, DUR);
  const cap = () => Math.round(55 + S.nour * .45);       // 63 at the start, 100 when well fed
  const slow = () => S.nour < 30 ? 1.45 : S.nour < 55 ? 1.2 : S.nour < 80 ? 1.07 : 1;
  setInterval(() => {
    for (const k in BASE) if (k !== 'slash') DUR[k] = BASE[k] * slow();
    if (S.energy > window.__cap()) S.energy = window.__cap();   // window.__cap: meals can raise it
  }, 400);
  const _ov = overnight;
  overnight = function (f) {
    const r = _ov(f);
    S.nour = Math.max(0, S.nour - 3);           // hunger comes back overnight
    const before = S.nour;
    if (S.ateToday) { S.nour = Math.min(100, S.nour + 4); }   // a meal in the day pays for itself
    S.ateToday = 0; S.nourGain = 0;
    return r;
  };
  const wrapEat = name => { try {
    const o = eval(name);
    const w = function () {
      const r = o.apply(this, arguments);
      if (r !== false && name === 'eatIt') {            // only eating feeds her; cooking alone does not, and a day can only fatten her so much
        const raw = arguments[0] === 'berries' || arguments[0] === 'nuts'; // forage helps a little, a meal helps a lot
        const g = Math.max(0, Math.min(raw ? 2 : 6, 14 - (S.nourGain || 0))); S.nourGain = (S.nourGain || 0) + g;
        S.nour = Math.min(100, S.nour + g); S.ateToday = 1;
        if (S.nour >= 30 && S.nour < 40) toast('You feel a little stronger.');
      }
      return r;
    };
    eval(name + '=w');
  } catch (e) { console.error('wrapEat', e) } };
  ['eatIt', 'cookIt'].forEach(wrapEat);
  window.__nourish = () => S.nour;
  window.__cap = cap; window.__slow = slow;
  // hungry, with room left in the day: a meal is worth eating even on full energy
  window.__canFeed = () => S.nour < 80 && (S.nourGain || 0) < 14;
  // the title card and the diary should say so
  // wait until a game is actually running (not the title screen, not the intro), and after Continue the loaded save says it was already told
  (function tell() { try { if (S.nourToldDay) return; if (!running || CINE.on || S.day0) { setTimeout(tell, 1000); return } setTimeout(() => { if (!S.nourToldDay && running) { S.nourToldDay = 1; toast('You are weak from hunger. Eat well and the work gets easier.', 5) } }, 6000) } catch (e) { } })();
});
