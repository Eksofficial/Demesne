// mod: villagers. They keep hours, keep secrets, and remember what you did.
DEMESNE_MODS.push(function villagersMod() {
  const hr = () => S.min / 60;
  const by = id => VILL.find(v => v.id === id);
  // secrets and the remembered detail: you learn them over time, and they remember you
  const SECRETS = {
    wren: [[2, 'Wren buried Gran’s seed-box under the shrine stone before the winter. “She said you would need it.”'], [5, 'Wren lights a candle at dusk and will not say who it is for. It is Gran.'], [8, 'Wren admits she was Gran’s apprentice, once, and was too frightened to finish.']],
    ada: [[2, 'Ada’s brother Hob left for the coast in spring and never wrote.'], [5, 'Ada quietly stacks stone at the Fenner croft at night.'], [8, 'Ada knows what the chalk crosses mean. She has seen them before, in Calais.']],
    bram: [[2, 'Bram sold the wheel’s iron fittings in the hungry year and has hated himself since.'], [5, 'Bram reads. He hides the book in the millstone housing.'], [8, 'Bram says the grain price is rising because the carters will not cross the ford.']]
  };
  const _tt = talkTo;
  talkTo = function (v) {
    const f = S.fr[v.id] || 0, S1 = SECRETS[v.id] || [], mm = (S.mem && S.mem[v.id]) || [];
    S.secrets = S.secrets || {};
    const out = []; S1.forEach(([need, txt], i) => { const k = v.id + i; if (f >= need && !S.secrets[k] && out.length === 0) { S.secrets[k] = S.day; out.push(txt) } });
    const r = _tt(v);
    if (out.length) { setTimeout(() => banner(v.name, out[0]), 600); try { window.__diaryNote(out[0]) } catch (e) { } }
    else if (mm.length && Math.random() < .4) { const m = mm[mm.length - 1]; setTimeout(() => toast(v.name + ' remembers you ' + m.text), 500) }
    return r;
  };
  window.__secrets = SECRETS;
});
