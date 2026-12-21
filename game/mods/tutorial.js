// mod: tutorial. Three extra steps for the new systems (the cottage, Gran's grimoire, hunger) and a card that never sits under a popup.
DEMESNE_MODS.push(function tutorialMod() {
  const st = document.createElement('style');
  st.textContent = '#tut{z-index:19!important;right:14px!important;top:70px!important;box-sizing:border-box;max-width:calc(100vw - 28px)}#banner{top:34%!important}';
  document.head.appendChild(st);
  const at = i => TSTEPS.findIndex(s => s.t === i);
  const extra = [
    { t: 'Step inside the cottage', h: () => `Walk to the cottage door and press ${useName()}. Gran’s book is on the table.`,
      at: () => ({ x: DOOR.x, y: hgt(DOOR.x, DOOR.z) + 3.2, z: DOOR.z }), done: () => !!(window.__interior && __interior.isIn()) },
    { t: 'Eat something', h: () => 'You are weak with hunger, so work is slow. Open your bag (' + btnName('B', 'L2') + ') and eat, or press ' + btnName('F', 'R3') + '.',
      start() { TUT.n0 = S.nour || 0 }, done: () => (S.nour || 0) > TUT.n0 }
  ];
  const k = at('Read the order board');
  TSTEPS.splice(k < 0 ? TSTEPS.length : k, 0, ...extra);
});
