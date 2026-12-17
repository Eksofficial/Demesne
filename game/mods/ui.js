// mod: ui. Parchment and ink. The checklists give way to one thought, and the journal gains a hand-written diary and Gran’s pages.
DEMESNE_MODS.push(function uiMod() {
  const css = document.createElement('style');
  css.textContent = `
:root{--panel:rgba(26,17,12,.97);--line:rgba(255,214,150,.5)}
.p,.dlg,#toast,#prompt,#tut,#top{background:rgba(26,17,12,.97)!important;color:#FFF3DC!important;border-color:rgba(255,214,150,.5)!important;text-shadow:none}
.dlg{border-radius:10px!important;box-shadow:0 0 0 3px rgba(26,17,12,.9),0 0 0 4px rgba(255,214,150,.35),0 10px 28px rgba(0,0,0,.6)}
.dlg h2,.dlg h3{font-family:Georgia,serif;letter-spacing:.04em;color:#F3B85A}
.dlg button{font-family:Georgia,serif}
.dlg .close{color:#2B1D10!important;background:#E9C88A!important;border:1px solid #F3B85A!important}
#banner{background:rgba(20,12,9,.98)!important}
#cap{background:rgba(18,11,8,.78);padding:8px 16px;border-radius:10px;text-shadow:0 1px 2px #000}
#charter,#daily{display:none!important}
#thought{margin-top:6px;max-width:260px;font:italic 14px/1.35 Georgia,serif;color:#FFF3DC;background:rgba(20,12,9,.82);padding:6px 10px;border-radius:8px;opacity:1}
.diaryE{margin:8px 0;padding-left:8px;border-left:2px solid #F3B85A;font-style:italic;font-family:'Segoe Script','Bradley Hand','Comic Sans MS',cursive;font-size:14px;line-height:1.35;color:#FFF3DC}
.diaryE b{font-style:normal;font-family:Georgia,serif;font-size:11px;opacity:.75;display:block}
.pgE{margin:10px 0;padding:8px 10px;background:rgba(255,230,180,.09);border:1px dashed #C9A060;font-size:13.5px;line-height:1.45;color:#FFF3DC}`;
  document.head.appendChild(css);
  const side = $('side'); const th = document.createElement('div'); th.id = 'thought'; side && side.appendChild(th);
  // one thought instead of a checklist: the single most pressing, in the player's own voice
  function thought() {
    const o = S.occ || {}, g = S.story || {};
    const sick = o.ill && Object.keys(o.ill).filter(k => o.ill[k].s === 'sick');
    let t = '';
    if (sick && sick.length) t = (sick[0] === 'wren' ? 'Wren' : sick[0] === 'ada' ? 'Ada' : 'Bram') + ' is ill. I know what Gran would brew.';
    else if (S.day < 3) t = 'Get the fields turned before the cold. Gran’s note is in the house.';
    else if (!S.bridge) t = 'The bridge is the way to everyone else.';
    else if (S.day >= 12 && S.day < 15) t = 'The last night of autumn. Someone should light the fire.';
    else if (S.logs < 6 && S.day >= 13) t = 'The woodpile is low for this cold.';
    else if (o.pages && !Object.keys(o.pot || {}).length) t = 'Gran’s book says to start with yarrow and a pot of water.';
    else if (o.susp >= 5) t = 'People are watching the house. Be careful.';
    else t = ['Look in on the neighbours.', 'The fields need tending.', 'There are herbs by the water, if the moon is right.'][S.day % 3];
    if (th.textContent !== t) th.textContent = t;
  }
  setInterval(() => { if (running) thought() }, 1500);
  const _rj = renderJournal;
  renderJournal = function () {
    _rj();
    const b = $('jrBody'); if (!b) return;
    const g = S.story || {}, pg = g.pages || {};
    let h = '';
    const P = window.__PAGES || [];
    P.forEach(p => { if (pg[p.id]) h += `<div class="pgE"><b>${p.t}</b>${String(p.x).replace(/\n/g, '<br>')}</div>`; });
    if ((g.diary || []).length) { h += '<h3>The diary</h3>'; g.diary.slice(-12).reverse().forEach(e => h += `<div class="diaryE"><b>Day ${e.day}</b>${e.text}</div>`); }
    if (h) b.insertAdjacentHTML('beforeend', h);
  };
});
// the audio studio lives beside the game; make it reachable from the title card
DEMESNE_MODS.push(function studioLink() {
  const c = document.querySelector('#start .card'); if (!c) return;
  const a = document.createElement('a');
  a.href = 'audio/studio.html'; a.target = '_blank'; a.textContent = 'Open the audio studio (sound design tools)';
  a.style.cssText = 'display:block;margin-top:10px;font-size:12px;opacity:.7;color:inherit;text-decoration:underline';
  c.appendChild(a);
});
