// mod: tutorial. Three extra steps for the new systems (the cottage, Gran's grimoire, hunger) and a card that never sits under a popup.
DEMESNE_MODS.push(function tutorialMod() {
  const st = document.createElement('style');
  st.textContent = '#tut{z-index:19!important;right:14px!important;top:70px!important;box-sizing:border-box;max-width:calc(100vw - 28px)}#banner{top:34%!important}';
  document.head.appendChild(st);
  const at = i => TSTEPS.findIndex(s => s.t === i);
  const extra = [
    { t: 'Step inside the cottage', h: () => `Walk to the cottage door and press ${useName()}. Gran’s book is on the table.`,
      at: () => ({ x: DOOR.x, y: hgt(DOOR.x, DOOR.z) + 3.2, z: DOOR.z }), done: () => !!(window.__interior && __interior.isIn(player.position.x, player.position.z)) },
    { t: 'Eat something', h: () => `You are hungry, so your energy stops short and work is slow. ${PAD.con ? 'Press R3 to eat, or L2 for your bag.' : matchMedia('(pointer:coarse)').matches ? 'Open your bag and eat.' : 'Press F to eat, or B for your bag.'} Eat every day to get stronger.`,
      start() {
        TUT.n0 = S.nour || 0;
        // nothing cooked yet on the first morning: Gran left one bowl behind
        if (!DISHK.some(k => S[k] > 0)) { S.pottage = (S.pottage || 0) + 1; toast('There is still a bowl of Gran’s pottage by the hearth. It is in your bag.', 5) }
      }, done: () => (S.nour || 0) > TUT.n0 }
  ];
  const k = at('Read the order board');
  TSTEPS.splice(k < 0 ? TSTEPS.length : k, 0, ...extra);
});
