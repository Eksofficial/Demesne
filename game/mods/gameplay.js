// mod: gameplay. Responsive sword: the blow lands at the start of the swing, not the end.
DEMESNE_MODS.push(function gameplayMod() {
  DUR.slash = .3;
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
