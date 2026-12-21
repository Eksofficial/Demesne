// mod: saves. Loaded last, so it wraps everything else: one tab owns the farm, failed saves are shown,
// forage spots and the lesson in progress survive a reload, and unseen cards and scenes come back.
DEMESNE_MODS.push(function savesMod() {
  const SK = 'demesne_save_v1', OWNER = 'demesne_owner';
  const SID = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };

  // ----- one tab at a time: the last tab to start playing owns the save -----
  let mine = false;
  const claim = () => { mine = true; try { localStorage.setItem(OWNER, SID) } catch (e) { } };
  const stale = () => __block('Open in another tab', 'Your farm is being played in a newer tab or window, so this one has stopped saving. Reload to carry on here from the latest save.');
  const lost = () => { const o = get(OWNER); return mine && o !== null && o !== SID };
  addEventListener('storage', e => {
    if (e.key === OWNER && lost()) stale();
    if (e.key === SK && !running && $('start').style.display !== 'none' && !failed) paintTitle();
  });

  // ----- a save that fails stays on screen until one succeeds -----
  const warn = document.createElement('div');
  warn.id = 'saveWarn'; warn.setAttribute('role', 'alert');
  warn.textContent = '⚠ Your farm is not being saved. The browser’s storage is full or blocked. Keep this tab open.';
  warn.style.cssText = 'position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:60;display:none;width:max-content;max-width:92vw;padding:8px 14px;border-radius:12px;background:#9A3A2A;color:#FFF1E6;font:600 14px Fredoka,sans-serif;text-align:center;pointer-events:none';
  document.body.appendChild(warn);
  let retry = 0;
  const _sg = saveGame;
  saveGame = function (q) {
    if (lost()) { stale(); return false }
    let r = _sg(q);
    // out of room: the oldest backup is worth less than the current farm
    if (!r && window.__saveFailed) { try { localStorage.removeItem('demesne_save_bak2') } catch (e) { } r = _sg(q) }
    const bad = !r && window.__saveFailed;
    if (r || bad) warn.style.display = bad ? 'block' : 'none';
    if (bad && !retry) retry = setInterval(() => { if (saveGame(true)) { clearInterval(retry); retry = 0 } }, 20000);
    return r;
  };

  // ----- what else the save keeps -----
  SAVEX.push({
    save(o) {
      o.sid = SID;
      o.spots = spots.filter(s => s.alive).map(s => [s.kind, s.x, s.z, s.east ? 1 : 0]);
      // the lesson showing (or the next one, if this one has just been ticked off), or the one still to start
      const s = TUT.on && TSTEPS[TUT.i + (TUT.wait ? 1 : 0)];
      o.tut = TUT.on ? (s ? s.t : '') : (S.tutNext || '');
    },
    load(o) {
      window.__tutSaved = o.tut;
      window.__spotsLoaded = Array.isArray(o.spots);
      if (!window.__spotsLoaded) return;
      for (const s of spots) if (s.alive) scene.remove(s.g);
      spots.length = 0;
      for (const [kind, x, z, east] of o.spots) {
        if (!protos[kind]) continue;
        const g = protos[kind].clone(); g.position.set(x, hgt(x, z), z); g.rotation.y = R(0, 6.28); scene.add(g);
        spots.push({ kind, x, z, g, alive: true, east: !!east, sp: R(0, 1.5) });
      }
    }
  });

  // ----- the title screen -----
  let failed = false;
  function paintTitle() {
    const has = hasSave();
    $('go').textContent = failed ? 'Try again' : has ? 'Continue' : 'Start';
    $('goNew').hidden = !has;
  }
  window.__loadFailed = () => {
    failed = true; paintTitle();
    // the story blurb makes way, so the message and buttons fit a small screen
    for (const el of document.querySelectorAll('#start .card > p')) if (el.id !== 'loadErr') el.hidden = true;
    let p = $('loadErr');
    if (!p) { p = document.createElement('p'); p.id = 'loadErr'; p.setAttribute('role', 'alert'); $('go').before(p) }
    p.textContent = 'Your saved farm could not be read, so nothing has been changed. A copy of it has been set aside. Try again, or start a new game.';
  };
  paintTitle();
  if (!window.__blocked) $('go').focus();

  const _bg = beginGame;
  beginGame = function () { claim(); return _bg.apply(this, arguments) };
  const _ng = newGame;
  newGame = function () {
    // the old farm's backups must never be "restored" over the new one
    try { localStorage.removeItem('demesne_save_bak'); localStorage.removeItem('demesne_save_bak2') } catch (e) { }
    if (!failed) return _ng();
    // a half-read save may have left marks on the game, so start from a clean page
    try { localStorage.removeItem(SK); sessionStorage.setItem('demesne_fresh', '1') } catch (e) { }
    location.reload();
  };
  const _cg = continueGame;
  continueGame = function () {
    if (failed) { location.reload(); return }
    const r = _cg();
    if (!running) return r;
    claim();
    // anything that was on screen when the page closed, and never dismissed, comes back
    setTimeout(() => {
      if (!running || CINE.on) return;
      const seen = (S.winterShown && S.seasonShown === undefined) ? 1 : (S.seasonShown || 0);
      if (S.millPend && S.mill >= 4) millFinale();
      else if (S.day > END_DAY ? !S.ended : seasonIdx(S.day) > seen) seasonCheck();
    }, 2500);
    return r;
  };

  // arrows move between the title buttons; Enter and Space press them
  addEventListener('keydown', e => {
    if ($('start').style.display === 'none' || window.__blocked) return;
    const root = $(S.dlg === 'newq' ? 'newq' : 'start');
    if (e.key === 'Escape' && S.dlg === 'newq') { $('nqNo').click(); return }
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const bs = [...root.querySelectorAll('button:not([disabled])')].filter(b => b.offsetParent !== null);
    if (!bs.length) return;
    const i = bs.indexOf(document.activeElement);
    if (step) { e.preventDefault(); bs[(Math.max(0, i) + step + bs.length) % bs.length].focus() }
    else if (i < 0 && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); bs[0].focus() }
  });
  { const _od = openDlg; openDlg = function (id) { const r = _od(id); if (id === 'newq') $('nqNo').focus(); return r } }

  // ----- scenes -----
  // saving is refused while a scene plays, so keep the farm just before one
  { const _ms = millStage; millStage = function (P) { const r = _ms(P); saveGame(true); return r } }
  { const _ob = openBarrow; openBarrow = function () { saveGame(true); return _ob() } }
  { const _mf = millFinale; millFinale = function () { S.millPend = 1; saveGame(true); return _mf() } }
  { const _cd = closeDlg; closeDlg = function () { if (S.dlg === 'finale') delete S.millPend; return _cd() } }
});
