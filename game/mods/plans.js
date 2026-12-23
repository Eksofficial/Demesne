// mod: plans. At bedtime, two things to look forward to tomorrow; in the morning, the first of them again.
DEMESNE_MODS.push(function plansMod() {
  const num = (n, k) => `${n} ${ITEMS[k].n[n > 1 ? 1 : 0]}`;
  // ahead = 1 while going to bed (what tomorrow will hold), 0 on waking (what today holds). Most pressing first.
  function ideas(ahead) {
    const out = [], day = S.day + ahead;
    // crops that will be ready, counting tonight's growth for the watered ones
    const ready = {};
    for (const t of tiles) { if (t.crop < 0) continue; const c = ahead && t.wet ? t.crop + 1 : t.crop; if (c >= CROPS[t.type].grow) ready[t.type] = (ready[t.type] || 0) + 1 }
    const list = Object.entries(ready).map(([k, n]) => num(n, CROPS[k].item));
    if (list.length) out.push(`Pick ${list.join(' and ')}: ready in the field.`);
    const open = (S.orders || []).filter(o => !o.done), md = marketDay(day);
    const fit = open.find(o => Object.entries(o.need).every(([k, q]) => (S[k] || 0) >= q));
    if (fit) out.push(`You have everything ${fit.who} ordered. It pays ${fit.reward} pennies at the board.`);
    else if (open.length && md - day <= 1) out.push(`Market day ${md === day ? 'is here' : 'is the day after'}: ${open.length} order${open.length > 1 ? 's are' : ' is'} still open at the board.`);
    const can = c => Object.entries(c).every(([k, q]) => (S[k] || 0) >= q);
    const mill = MSTAGE[S.mill || 0];
    if (mill && can(mill.c)) out.push(`You have all that ${mill.what.toLowerCase()} needs. Take it to the mill.`);
    if (!S.bridge && can(BCOST)) out.push('You can mend the old bridge now, and see the far bank.');
    const cold = coldNeed(day);
    if (S.wood - (ahead ? coldNeed(S.day) : 0) < cold) out.push(`The woodpile is running low. Fell a tree and stack ${cold} log${cold > 1 ? 's' : ''}.`);
    if (mill && !can(mill.c) && (S.mill || 0) > 0) {
      const [k, q] = Object.entries(mill.c).find(([k, q]) => (S[k] || 0) < q);
      out.push(`${q - (S[k] || 0)} more ${k === 'coins' ? 'pennies' : k} for ${mill.what.toLowerCase()}.`);
    }
    if (VILL.some(v => !S.met[v.id])) out.push('There are neighbours you have not met yet. Look for the ! and say hello.');
    const seeds = Object.keys(S.seeds || {}).filter(k => S.seeds[k] > 0 && CROPS[k]), empty = tiles.filter(t => t.tilled && t.crop < 0).length;
    if (seeds.length && empty) out.push(`Sow your ${CROPS[seeds[0]].name.toLowerCase()} seeds: ${empty} bed${empty > 1 ? 's are' : ' is'} waiting.`);
    out.push('Fresh forage and dig spots will be out. Try somewhere you have not walked.');
    return out;
  }

  const css = document.createElement('style');
  css.textContent = `#sqPlan{margin:2px 0 12px;padding:8px 12px;border-radius:10px;background:rgba(255,214,150,.14)}
#sqPlan b{color:#F3B85A}#sqPlan ul{margin:4px 0 0;padding-left:18px}#sqPlan li{margin:3px 0}`;
  document.head.appendChild(css);

  const _ask = askSleep;
  askSleep = function () {
    let box = $('sqPlan'); if (!box) { box = document.createElement('div'); box.id = 'sqPlan'; $('sqTxt').after(box) }
    box.hidden = !!S.day0;
    if (!S.day0) box.innerHTML = '<b>Tomorrow you could…</b><ul>' + ideas(1).slice(0, 2).map(s => `<li>${s}</li>`).join('') + '</ul>';
    return _ask.apply(this, arguments);
  };

  // once the night's messages have had their moment
  let told = 0;
  setInterval(() => {
    if (!running || S.day0 || told === S.day || fading || CINE.on || S.dlg || S.boardOpen) return;
    const first = told === 0; told = S.day;
    if (!first) setTimeout(() => { if (running && !S.dlg && !CINE.on) banner('Today you could…', ideas(0)[0], '#9FD0E8') }, 1500);
  }, 1000);
  window.__plans = { ideas };
});
