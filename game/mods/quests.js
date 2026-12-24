// mod: quests. An on-screen checklist of what is on the go, and an arrow at the edge of the screen that points to a
// tutorial's target while it is out of view. Loaded before padui, so its settings row can be reached with a controller.
DEMESNE_MODS.push(function questsMod() {
  const read = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : +v } catch (e) { return d } };
  const write = (k, v) => { try { localStorage.setItem(k, v) } catch (e) { } };
  let shown = read('dem_quests', 1), folded = read('dem_qmin', innerWidth < 760 ? 1 : 0);

  const css = document.createElement('style');
  css.textContent = `
#quests{display:none;width:250px;max-width:100%;pointer-events:auto;background:rgba(26,17,12,.9);border:1px solid rgba(255,214,150,.4);border-radius:10px;padding:7px 10px;color:#FFF3DC;font:600 12px/1.3 'Fredoka',system-ui,sans-serif}
#quests h4{margin:0;display:flex;justify-content:space-between;font-size:14px;color:#F3B85A;cursor:pointer}
#quests h5{margin:6px 0 2px;font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:#C9B58F;font-weight:600}
#quests .q{display:flex;gap:6px;align-items:flex-start;padding:1px 0}
#quests .q i{flex:none;width:9px;height:9px;margin-top:2px;border:1.5px solid #C9B58F;border-radius:2px}
#quests .q span{flex:1;font-weight:500}#quests .q em{font-style:normal;color:#C9B58F;white-space:nowrap}
#quests .q.done{opacity:.55}#quests .q.done span{text-decoration:line-through}#quests .q.done i{background:#8FD18A;border-color:#8FD18A}
#quests .q.rdy i{border-color:#8FD18A}#quests .q.rdy em{color:#8FD18A}
body.qon #goalPill,body.qon #dline,body.qon #reqs{display:none!important}body.qon:not(.qfold) #thought{display:none!important}
body.day0 #quests,body.cine #quests,body:has(#start:not([style*="none"])) #quests{display:none!important}
#offarrow{position:fixed;left:0;top:0;width:52px;height:52px;margin:-26px 0 0 -26px;z-index:6;display:none;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(20,10,5,.8))}
#offarrow svg{width:100%;height:100%;animation:offnudge .7s ease-in-out infinite alternate}
@keyframes offnudge{from{transform:translateX(-4px)}to{transform:translateX(4px)}}
body.cine #offarrow{display:none!important}`;
  document.head.appendChild(css);

  // ---------- the checklist ----------
  const card = document.createElement('div'); card.id = 'quests';
  const side = $('side') || document.body, cal = $('cal');
  if (cal && cal.parentNode === side) side.insertBefore(card, cal.nextSibling); else side.appendChild(card);
  card.addEventListener('click', e => {
    if (e.target.closest('h4')) { folded = folded ? 0 : 1; write('dem_qmin', folded); paint() } else openDlg('journal');
  });

  const row = (text, note, state) => `<div class="q ${state || ''}"><i></i><span>${text}</span>${note ? `<em>${note}</em>` : ''}</div>`;
  const sec = (title, rows) => rows.length ? `<h5>${title}</h5>` + rows.join('') : '';

  // the plain next steps: what the field needs, and what the mill is waiting for
  function nowRows() {
    const out = [], n = f => tiles.filter(f).length;
    const pick = n(t => t.crop >= 0 && ripe(t)), dry = S.weather === 'rain' ? 0 : n(t => t.crop >= 0 && !t.wet && !ripe(t)), bare = n(t => t.tilled && t.crop < 0);
    const seeds = Object.values(S.seeds || {}).reduce((a, b) => a + b, 0);
    if (pick) out.push(row('Pick ripe crops with your hands', pick));
    if (bare && seeds) out.push(row('Sow seeds in tilled soil', Math.min(bare, seeds)));
    if (dry) out.push(row('Water your young plants', dry));
    if (S.day <= 2 && !bare && !n(t => t.crop >= 0)) out.push(row('Till soil with the hoe and sow it', ''));
    return out;
  }
  function millRows() {
    const st = S.mill || 0, need = MSTAGE[st];
    if (!need) return [];
    const HOW = { logs: 'Chop logs with the axe', stone: 'Break stone with the pickaxe', copper: 'Get copper ore', coins: 'Earn pennies' };
    const ks = Object.keys(need.c), have = k => Math.min(S[k] || 0, need.c[k]), ready = ks.every(k => have(k) >= need.c[k]);
    const rows = ks.map(k => row(HOW[k], `${have(k)}/${need.c[k]}`, have(k) >= need.c[k] ? 'done' : ''));
    rows.push(row(ready ? `Go to the mill: ${need.verb.toLowerCase()}` : 'Then take it all to the mill', '', ready ? 'rdy' : ''));
    return rows;
  }

  function goalRows() {
    const G = window.__gates; if (!G) return [];
    const open = G.GATES.filter(g => !G.done(g[1])), part = g => { const p = g[4](); return p[0] / p[1] };
    const mill = open.find(g => g[0] === 'The Mill' && !MSTAGE[S.mill || 0]);
    const other = open.filter(g => g[0] !== 'The Mill').sort((a, b) => part(b) - part(a))[0];
    return [mill, other].filter(Boolean).map(g => { const p = g[4](); return row(g[2], p[1] > 1 ? `${Math.min(p[0], p[1])}/${p[1]}` : '') });
  }
  function charterRows() {
    if (S.day > END_DAY) return [];
    const si = seasonIdx(S.day);
    // this season's tasks, and earlier ones that can still be done; what is left to do comes first
    return CHARTER.filter(g => g.s === si || (g.s < si && !S.charter[g.id] && S.day <= g.by))
      .filter(g => S.charter[g.id] || S.day <= g.by)
      .sort((a, b) => (S.charter[a.id] ? 1 : 0) - (S.charter[b.id] ? 1 : 0) || a.by - b.by)
      .map(g => {
        if (S.charter[g.id]) return row(g.t, '', 'done');
        const note = [g.prog ? g.prog() : '', g.by < END_DAY ? 'day ' + g.by : ''].filter(Boolean).join(' · ');
        return row(g.t, note);
      });
  }
  function requestRows() {
    return VILL.filter(v => S.req[v.id] && S.req[v.id].known).map(v => {
      const r = S.req[v.id], have = Math.min(S[r.k] || 0, r.n);
      return row(`${v.id === 'wren' ? 'Wren' : v.name.split(' ')[0]}: ${itemTxt(r.k, r.n)}`, `${have}/${r.n} · day ${r.by}`, have >= r.n ? 'rdy' : '');
    });
  }
  const dailyRows = () => (S.daily || []).map(d => row(d.txt, d.done ? '' : `${d.got}/${d.n}`, d.done ? 'done' : ''));

  let last = '';
  function paint() {
    const on = !!(shown && running && !S.day0);
    document.body.classList.toggle('qon', on); document.body.classList.toggle('qfold', on && !!folded);
    card.style.display = on ? 'block' : 'none'; if (!on) { const k = $('keyhints'); if (k) k.style.visibility = ''; return }
    const lists = folded ? [] : [['Do now', nowRows], ['The old mill', millRows], ['Goals', goalRows], ['Charter', S.day > 2 ? charterRows : () => []], ['Requests', requestRows], ['Today', dailyRows]].map(([title, fn]) => { try { return [title, fn()] } catch (e) { return [title, []] } });
    const build = max => `<h4>Quests <span>${folded ? '▸' : '▾'}</span></h4>` + lists.map(([title, rows]) => sec(title, rows.slice(0, max))).join('') +
      (lists.some(([, rows]) => rows.length > max) ? '<h5>More in the journal</h5>' : '');
    const h = build(9), key = [h, innerWidth, innerHeight, document.documentElement.style.getPropertyValue('--uiz'), card.getBoundingClientRect().top | 0].join('|');
    if (key !== last) {
      last = key;
      // large text or a short window: fewer rows of each kind, so the list never runs off the screen
      for (let max = 9; max >= 1; max--) { card.innerHTML = build(max); if (card.getBoundingClientRect().bottom <= innerHeight - 12) break }
    }
    const kh = $('keyhints');
    if (kh) { const k = kh.getBoundingClientRect(), c = card.getBoundingClientRect(); kh.style.visibility = k.height && c.bottom > k.top - 6 && c.right > k.left ? 'hidden' : '' }
  }
  setInterval(paint, 500);

  // the task counter in the top bar opens and folds the list
  const day = $('bDay');
  if (day) { day.title = 'Quests'; day.setAttribute('aria-label', 'Quests'); day.addEventListener('click', () => { if (!shown) { shown = 1; folded = 0 } else folded = folded ? 0 : 1; write('dem_quests', shown); write('dem_qmin', folded); paint() }) }
  const _rs = renderSettings;
  renderSettings = function () {
    _rs();
    let box = $('questOpt');
    if (!box) { box = document.createElement('div'); box.id = 'questOpt'; $('setTop').parentNode.insertBefore(box, $('setTop')) }
    box.innerHTML = `<div class="krow"><span>Quest checklist</span><button data-quests="1" aria-pressed="${!!shown}">${shown ? 'Shown' : 'Hidden'}</button></div>`;
  };
  $('settings').addEventListener('click', e => {
    if (!e.target.closest('button[data-quests]')) return;
    shown = shown ? 0 : 1; write('dem_quests', shown); renderSettings(); paint();
  });

  if (window.__biotut) window.__biotut.TIPS.unshift(
    { id: 'quests', early: 1, t: 'Your checklist', h: () => `The Quests list on the left shows what is on the go, and ticks things off as you do them. ${PAD.con ? 'You can hide it in settings (Options).' : 'Click its title to fold it away.'}`, when: () => shown && S.day >= 1 });

  // ---------- the arrow to an off-screen tutorial target ----------
  const arrow = document.createElement('div'); arrow.id = 'offarrow';
  arrow.innerHTML = '<svg viewBox="0 0 52 52" aria-hidden="true"><path d="M46 26 24 8v10H8v16h16v10z" fill="#FFC94A" stroke="#5A3416" stroke-width="3" stroke-linejoin="round"/></svg>';
  document.body.appendChild(arrow);

  function target() {
    if (TUT.on) { if (TUT.wait) return null; const s = TSTEPS[TUT.i]; return s && s.at ? s.at() : null }
    const O = window.__occulttut; if (!O || !O.state().on) return null;
    const s = O.STEPS[O.state().i]; return s && s.at ? s.at() : null;
  }
  const v = new THREE.Vector3();
  function point() {
    let a = null;
    if (running && !CINE.on && !S.dlg && !S.boardOpen) { try { a = target() } catch (e) { } }
    const I = window.__interior;
    if (a && I && I.isIn(player.position.x, player.position.z) !== I.isIn(a.x, a.z)) a = null;
    if (!a) { arrow.style.display = 'none'; return }
    v.set(a.x, a.y, a.z).project(camera);
    if (v.z < 1 && Math.abs(v.x) < .93 && Math.abs(v.y) < .9) { arrow.style.display = 'none'; return }
    // the direction in the camera's own space, which stays right for a target behind the camera
    v.set(a.x, a.y, a.z).applyMatrix4(camera.matrixWorldInverse);
    let dx = v.x, dy = -v.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2;
    const k = Math.min((cx - 46) / (Math.abs(dx) || 1e-6), (dy < 0 ? cy - 120 : cy - 150) / (Math.abs(dy) || 1e-6));
    let x = cx + dx * Math.max(60, k), y = cy + dy * Math.max(60, k);
    // step clear of the cards at the sides
    for (const el of [card, $('tut'), $('keyhints')]) {
      if (!el) continue;
      const r = el.getBoundingClientRect(); if (!r.width) continue;
      if (x > r.left - 30 && x < r.right + 30 && y > r.top - 30 && y < r.bottom + 30) x = r.left < cx ? r.right + 32 : r.left - 32;
    }
    arrow.style.display = 'block';
    arrow.style.transform = `translate(${x}px,${y}px) rotate(${Math.atan2(dy, dx)}rad)`;
  }
  const _fh = window.__fh;
  window.__fh = function (dt, time) { if (_fh) _fh(dt, time); point() };
  window.__quests = { paint, point };
});
