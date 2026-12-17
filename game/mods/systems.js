// mod: systems. The world answers you: floods, silt, crop rotation, raids, and the cost of a cold house.
DEMESNE_MODS.push(function systemsMod() {
  const Y = () => (S.sys = S.sys || { rain: 0, quiet: 0, log: [] });
  Y();
  const nearWard = (x, z, r = 14) => ((S.occ && S.occ.wards) || []).some(w => Math.hypot(w.x - x, w.z - z) < r);
  const note = t => { try { window.__diaryNote && window.__diaryNote(t) } catch (e) { } };
  // remember what each tile held, so the soil can have opinions
  const prev = new Map();
  setInterval(() => {
    if (!running) return;
    for (const t of tiles) {
      const p = prev.get(t);
      if (p !== undefined && p >= 0 && t.crop === -1 && t.type) { t.lastType = t.type; t.hist = (t.hist || 0) + 1; }
      prev.set(t, t.crop);
    }
  }, 700);

  const _ov = overnight;
  overnight = function (f) {
    const y = Y(), r = _ov(f) || {}, rainy = S.weather === 'rain';
    y.rain = rainy ? y.rain + 1 : 0;
    const msgs = [];
    // 1. rivers rise after days of rain
    if (y.rain >= 3 && Math.random() < .6) {
      let lost = 0;
      for (const t of tiles) {
        if (Math.abs(t.x - riverX(t.z)) < RW + 9 + (y.rain - 3) * 2) { if (t.crop >= 0 && t.type) { t.crop = -1; t.wet = false; lost++ } t.silt = 3; drawTile(t); }
      }
      y.rain = 0;
      msgs.push(lost ? `The river rose in the night and took ${lost} plots of crops.` : 'The river rose in the night and left a skin of silt on the field.');
      note('The river came over its banks. The silt will feed whatever I plant next, if I plant it quickly.');
    }
    // 2. soil that remembers: silt, crop rotation, and Gran’s corner
    let boost = 0;
    for (const t of tiles) {
      if (t.crop >= 0 && !(typeof ripe === 'function' && ripe(t)) && t.wet) {
        let b = 0;
        if (t.silt > 0) { b++; t.silt--; }
        if (t.lastType && t.lastType !== t.type) b++;           // rotation
        if (t.i === 0 && t.j === 0) b += Math.random() < .5 ? 1 : 0;  // Gran’s corner: she kept it well
        if (t.lastType && t.lastType === t.type && (t.hist || 0) >= 3 && Math.random() < .5) b--; // tired soil
        if (b > 0) { t.crop += b; boost++ } else if (b < 0) t.crop = Math.max(0, t.crop - 1);
      }
    }
    if (boost) msgs.push('The soil was kind to some of the plots.');
    // 3. goblins raid the field when they’re left alone
    y.quiet = (S.gobClear ? 0 : y.quiet + 1);
    if (S.day > 4 && y.quiet >= 3 && Math.random() < .3 + (y.quiet - 3) * .1) {
      const ripeT = tiles.filter(t => t.crop >= 0 && typeof ripe === 'function' && ripe(t) && !nearWard(t.x, t.z));
      if (ripeT.length) { const n = Math.min(ripeT.length, 1 + Math.floor(Math.random() * 3)); for (let i = 0; i < n; i++) { const t = ripeT.splice(Math.floor(Math.random() * ripeT.length), 1)[0]; t.crop = -1; t.wet = false; drawTile(t) } msgs.push(`Goblins raided the field and took ${n} plots of ripe crops.`); y.quiet = 1 }
      else if (nearWard(FIRE.x, FIRE.z, 40)) msgs.push('Something prowled the field and turned back at the ward-oil.');
    }
    // 4. a cold house: winter nights burn wood
    if (S.day >= 15 && S.day < 40) {
      const need = S.day >= 20 && S.day <= 26 ? 2 : 1;
      if (S.logs >= need) { S.logs -= need; msgs.push(`The hearth burned ${need} log${need > 1 ? 's' : ''} against the cold.`); }
      else { r.energyPenalty = (r.energyPenalty || 0) + 25; msgs.push('The woodpile ran out. You woke stiff with cold.'); note('No wood. I will not let that happen twice.'); }
    }
    if (msgs.length) r.msg = ((r.msg || '') + ' ' + msgs.join(' ')).trim();
    return r;
  };
  window.__sys = { Y };
});
