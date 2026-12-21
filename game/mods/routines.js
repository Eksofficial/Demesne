// mod: routines. Villagers keep a weekly timetable, sleep indoors, gather for market day and fire night,
// greet you by name, hum while they work, and celebrate their birthdays.
DEMESNE_MODS.push(function routinesMod() {
  const hr = () => S.min / 60;
  const wd = () => S.day % 7;
  const DAYN = ['Market day', 'Quarry day', 'Fishing day', 'Herb day', 'Mill day', 'Mending day', 'Fire night'];
  const DAYSUB = {
    0: 'Everyone sets up by the board until mid-afternoon',
    6: 'Come to the fire after dusk. Everyone will be there'
  };
  const BDAY = { bram: 9, wren: 20, ada: 34 };
  window.__bday = BDAY;
  const first = v => v.name.split(' ')[0] === 'Old' ? v.name.split(' ')[1] : v.name.split(' ')[0];

  // ----- places -----
  const free = (p, tries) => {
    const off = [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2], [2, 1.5], [-2, 1.5], [2, -1.5], [-2, -1.5], [3, 0], [-3, 0], [0, 3], [0, -3]];
    for (const [dx, dz] of off) { try { if (!collide(p.x + dx, p.z + dz)) return { x: p.x + dx, z: p.z + dz } } catch (e) { return p } }
    return p;
  };
  const cache = {};
  const spot = (key, f) => cache[key] || (cache[key] = free(f()));
  const P = {
    fire: v => spot('fire' + v.id, () => ({ x: FIRE.x + ({ ada: 3.2, bram: -3.2, wren: .4 }[v.id] || 0), z: FIRE.z + ({ ada: 1.4, bram: 2.4, wren: 3.4 }[v.id] || 2.2) })),
    stall: v => spot('stall' + v.id, () => ({ x: BOARD.x + ({ wren: -2.6, ada: 0, bram: 2.6 }[v.id] || 0), z: BOARD.z + 3.2 })),
    shrine: () => spot('shrine', () => ({ x: POI.shrine.x + 1.5, z: POI.shrine.z + 1 })),
    herbs: () => spot('herbs', () => ({ x: POI.shrine.x - 3.5, z: POI.shrine.z + 3 })),
    quarry: () => spot('quarry', () => ({ x: (QUARRY.x0 != null ? QUARRY.x0 - 3 : -13 * WK), z: (QUARRY.z1 != null ? QUARRY.z1 + 4 : -18.5 * WK) })),
    mill: () => spot('mill', () => ({ x: MILL.x + 1.2, z: MILL.z + 3.2 })),
    bank: () => spot('bank', () => ({ x: MILL.x + 1.8, z: MILL.z + 8 })),
    board: () => spot('board', () => ({ x: BOARD.x - 1.2, z: BOARD.z + 2.2 })),
    bench: v => spot('bench' + v.id, () => ({ x: BOARD.x + 4 + (v.id === 'wren' ? 0 : 1.6), z: BOARD.z + 1.5 }))
  };

  // ----- the timetable -----
  // returns { at, rad, act:'work'|'idle'|'party'|'sleep', label, face }
  function plan(v) {
    const t = hr(), d = wd(), rain = S.weather === 'rain', winter = S.day >= 15 && S.day < 29;
    const H = v._h0, id = v.id, bday = BDAY[id] === S.day;
    const home = (label, rad, act) => ({ at: H, rad: rad == null ? H.rad : rad, act: act || 'idle', label });
    if (t >= 21.5 || t < 5.5) return { at: H, rad: .3, act: 'sleep', label: 'Asleep' };
    if (v.stay) {
      const ho = (label, rad, act) => ({ at: H, rad: rad == null ? H.rad : rad, act: act || 'idle', label });
      if (id === 'sedge') { if (t < 9 || (t >= 15 && t < 18)) return ho('Gathering marsh herbs', 1.8, 'idle'); if (t >= 18) return ho('Watching the lights on the water', 1, 'idle'); return ho('Brewing something peaty', .5, 'work') }
      return ho(t >= 18 || t < 7 ? 'Praying under the stars' : 'Chipping silver from the rock', .5, t >= 18 || t < 7 ? 'idle' : 'work');
    }
    const anyBday = Object.values(BDAY).includes(S.day);
    if (t >= 18 && t < 21.5 && (d === 6 || winter || anyBday))
      return { at: P.fire(v), rad: .9, act: 'party', label: anyBday && !winter ? 'Birthday party at the fire' : 'Warming up by the fire', face: FIRE };
    if (d === 0 && t >= 9.5 && t < 15.5 && !rain)
      return { at: P.stall(v), rad: .5, act: 'stall', label: { wren: 'Selling dried herbs', ada: 'Showing off her carvings', bram: 'Selling flour sacks' }[id], face: BOARD };
    if (rain && t >= 6.5 && t < 20.5) return home('Sheltering from the rain', .5, 'idle');
    if (id === 'wren') {
      if (t >= 17 && t < 20.5) return { at: P.shrine(), rad: .6, act: 'work', label: 'Lighting a candle for Gran', face: POI.shrine };
      if (t < 7.5) return { at: H, rad: .5, act: 'work', label: 'Watering her herbs', face: { x: H.x + 1, z: H.z + 1 } };
      if (d === 3 && t >= 8 && t < 12) return { at: P.herbs(), rad: .7, act: 'work', label: 'Gathering herbs', face: { x: P.herbs().x, z: P.herbs().z + 1 } };
      if (t >= 12 && t < 13) return home('Having lunch', .4);
      if (t >= 14 && t < 16.5) return { at: P.bench(v), rad: .5, act: 'idle', label: 'Resting on the bench by the board' };
      if (t >= 9 && t < 11 && (d === 1 || d === 4)) return { at: P.fire(v), rad: 1, act: 'idle', label: 'Warming her hands', face: FIRE };
      return home('Pottering about', 1.1);
    }
    if (id === 'ada') {
      if (t < 6.5) return home('Waking with the sun', .5);
      if (d === 5 && t >= 7 && t < 16.5) return { at: P.board(), rad: .5, act: 'work', label: 'Mending the notice board', face: BOARD };
      if (t >= 12 && t < 13) return { at: P.quarry(), rad: .8, act: 'idle', label: 'Eating lunch on a block' };
      if (t < 17.5) return { at: P.quarry(), rad: .5, act: 'work', label: 'Cutting stone', face: { x: P.quarry().x + 1, z: P.quarry().z } };
      return home('Resting her hands', .9);
    }
    if (id === 'bram') {
      if (t >= 12 && t < 12.8) return home('Eating bread and cheese', .4);
      if (d === 2 && t >= 13.5 && t < 17.5) return { at: P.bank(), rad: .5, act: 'work', label: 'Fishing off the weir', face: { x: P.bank().x - 2, z: P.bank().z } };
      if (t >= 7 && t < 17.5) return { at: P.mill(), rad: .5, act: 'work', label: 'Greasing the wheel', face: MILL };
      if (t >= 18 && t < 21) return home('Reading in secret', .3);
      return home('Putting his feet up', .6);
    }
    return home('Pottering about');
  }

  // ----- movement -----
  const SPEED_EXTRA = .85;
  const _tv = tickVill;
  const camV = V3;
  tickVill = function (dt, time) {
    const p = player.position, t = hr();
    for (const v of VILL) {
      if (v.home && v.home.x === 9999) continue;
      v._h0 = v._h0 || { x: v.home.x, z: v.home.z, rad: v.rad };
      if (v.cheer || (typeof CINE !== 'undefined' && CINE.on) || S.ended && v.cheer) { v.plan = null; continue }
      // not in the valley yet
      if (window.__away && __away(v)) { v.plan = null; v.asleep = true; v.g.visible = false; v._r = v._r || v.r; v.r = -.3; hideNP(v); if (v._sy) v._sy.style.display = 'none'; v._init = 0; continue }
      if (v._r != null) { v.r = v._r; v._r = null; v.asleep = false; v.g.visible = true; v.x = v._h0.x; v.z = v._h0.z }
      const pl = plan(v); v.plan = pl;
      const at = pl.at;
      const wasSleep = v.asleep;
      v.home = { x: at.x, z: at.z }; v.rad = pl.rad;
      v.label = pl.label; v.act = pl.act;
      const dh = Math.hypot(v.x - at.x, v.z - at.z);
      const dp = Math.hypot(p.x - v.x, p.z - v.z);
      // first frame, or far away and out of sight: appear at the scheduled place
      const off = dp > 30;
      if ((!v._init && off) || (off && dh > 6 && (pl.act === 'sleep' || v._stuck > 4))) { v.x = at.x; v.z = at.z; v.tx = at.x; v.tz = at.z; v._stuck = 0 }
      v._init = 1;
      if (pl.act === 'sleep') {
        if (dh < 1.3) { v.asleep = true } else v.asleep = false;
      } else if (v.asleep) { v.asleep = false; v.x = at.x; v.z = at.z; v.tx = at.x; v.tz = at.z }
      v.g.visible = !v.asleep;
      // purposeful stillness: workers stay at their spot
      if (!v.talking && (pl.act === 'work' || pl.act === 'stall' || pl.act === 'sleep') && dh < .9) { v.wait = 9; v.tx = at.x; v.tz = at.z }
      // long commutes: head straight for the spot, a little faster than a stroll
      if (!v.talking && dh > 3) {
        v.tx = at.x; v.tz = at.z; v.wait = 3;
        const dx = at.x - v.x, dz = at.z - v.z, d = Math.hypot(dx, dz) || 1, st = Math.min(d, SPEED_EXTRA * dt);
        const nx = v.x + dx / d * st, nz = v.z + dz / d * st;
        v.gone = true; const bl = collide(nx, nz) || Math.hypot(p.x - nx, p.z - nz) < 1.1; v.gone = false;
        if (!bl) { v.x = nx; v.z = nz }
        v._px = v._px == null ? v.x : v._px; v._pz = v._pz == null ? v.z : v._pz;
        v._pt = (v._pt || 0) + dt;
        if (v._pt > 2.5) { const moved = Math.hypot(v.x - v._px, v.z - v._pz); v._stuck = moved < .6 ? (v._stuck || 0) + 2.5 : 0; v._px = v.x; v._pz = v.z; v._pt = 0;
          if (v._stuck > 4 && dp > 14) { v.x = at.x; v.z = at.z; v._stuck = 0 }
          else if (v._stuck > 0) { const a = Math.random() * 6.28; v.x += Math.cos(a) * .5; v.z += Math.sin(a) * .5 } }
      } else v._stuck = 0;
    }
    _tv(dt, time);
    // animation, facing, nameplates
    for (const v of VILL) {
      const pl = v.plan; if (!pl) continue;
      const dh = Math.hypot(v.x - pl.at.x, v.z - pl.at.z), dp = Math.hypot(p.x - v.x, p.z - v.z);
      if (v.asleep) { v.bub.style.display = 'none'; hideNP(v); continue }
      const walking = dh > 3;
      if (v.A.Walking_A) v.A.Walking_A.timeScale = walking ? 1.5 : .85;
      const social = v.talking || (dp < 2.8 && running);
      if (!social && !v.cheer) {
        if ((pl.act === 'work' || pl.act === 'stall') && dh < 1.1 && v.A.Interact && pl.act === 'work') {
          vAnim(v, 'Interact', { speed: .7 });
          if (pl.face) { const ta = Math.atan2(pl.face.x - v.x, pl.face.z - v.z); let dr = ta - v.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); v.g.rotation.y += dr * Math.min(1, dt * 4) }
        } else if (pl.act === 'party' && dh < 2.2) {
          v._pc = (v._pc || 8 + Math.random() * 8) - dt;
          if (v._pc < 0) { v._pc = 9 + Math.random() * 9; if (v.A.Cheer) { vAnim(v, 'Cheer', { once: true, force: 1 }); setTimeout(() => { if (v.cur === 'Cheer') vAnim(v, 'Idle', { force: 1 }) }, 1500) } }
          else if (v.cur === 'Interact') vAnim(v, 'Idle');
          if (pl.face && v.cur === 'Idle') { const ta = Math.atan2(pl.face.x - v.x, pl.face.z - v.z); let dr = ta - v.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); v.g.rotation.y += dr * Math.min(1, dt * 3) }
        } else if (v.cur === 'Interact' && !(v.talking)) vAnim(v, 'Idle');
        if (pl.act === 'stall' && pl.face && dh < 1.1) { const ta = Math.atan2(p.x - v.x, p.z - v.z); let dr = ta - v.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); v.g.rotation.y += dr * Math.min(1, dt * 2) }
      } else if (v.cur === 'Interact' && !v.talking) vAnim(v, 'Idle');
      social_(v, dp, time, dt);
    }
  };

  // ----- name plates, greetings and barks -----
  const css = document.createElement('style');
  css.textContent = `.vnp,.vsay{position:fixed;z-index:4;display:none;transform:translate(-50%,-100%);pointer-events:none;font-family:'Fredoka',system-ui,sans-serif;text-align:center;white-space:nowrap}
  .vnp{background:rgba(42,28,20,.72);color:#FCEBD0;border-radius:10px;padding:2px 9px 3px;font-size:12px;line-height:1.25;box-shadow:0 2px 6px rgba(0,0,0,.25)}
  .vnp b{font-weight:600}.vnp i{display:block;font-style:normal;font-size:10px;opacity:.78}.vnp .hh{color:#F4A0B4;letter-spacing:1px;font-size:10px}
  .vsay{background:#FCEBD0;color:#3A261C;border-radius:14px;padding:6px 12px;font-size:14px;line-height:1.3;max-width:260px;white-space:normal;box-shadow:0 3px 10px rgba(0,0,0,.3)}
  .vsay:after{content:'';position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#FCEBD0}
  body.cine .vnp,body.cine .vsay{visibility:hidden!important}`;
  document.head.appendChild(css);
  const mk = (cls) => { const e = document.createElement('div'); e.className = cls; document.body.appendChild(e); return e };
  const hideNP = v => { if (v._np) v._np.style.display = 'none'; if (v._sy) v._sy.style.display = 'none' };
  const scr = (v, up) => { const s = camV(v.x, hgt(v.x, v.z) + up, v.z).project(camera); return (s.z < 1 && Math.abs(s.x) < 1.1 && Math.abs(s.y) < 1.1) ? s : null };

  const L = {
    greet: {
      wren: { m: ['Good morning, dear. The dew is still on everything.', 'Up with the birds again, I see.'], d: ['Hello again, love. Mind the nettles.', 'There you are. I was just thinking of you.'], e: ['Evening, dear. The light’s going soft.', 'Come and sit a while before dark.'] },
      ada: { m: ['Morning. Stone doesn’t wait.', 'Early start. Good.'], d: ['Afternoon. Don’t trip on the offcuts.', 'Hm. You again. Good.'], e: ['Evening. Hands are done for today.', 'Long day. You look it too.'] },
      bram: { m: ['Morning! The wheel’s in a good mood today.', 'Ah, there you are! Fine morning.'], d: ['Afternoon, friend! Flour’s fresh.', 'Hullo! Come and see how she’s turning.'], e: ['Evening! The river’s lovely tonight.', 'Evening, friend. Rest those arms.'] },
      sedge: { m: ['Mist’s lifting. Mind your footing, child.', 'Up early. The bog likes early visitors.'], d: ['Ah. The marsh let you through again.', 'Tread where the reeds are thick, dear.'], e: ['Lights are coming out on the water. Quietly, now.', 'Evening, child. Sit a while if you like.'] },
      alder: { m: ['Peace be with you this morning.', 'The frost held overnight. A good sign.'], d: ['Welcome, friend. The silver’s patient today.', 'You climbed all this way? Providence.'], e: ['Evening prayers soon. Stay for the quiet.', 'The stars come early up here.'] }
    },
    close: {
      wren: ['You remind me so much of her.', 'Come to Wren’s for tea sometime. Any time.', 'I saved you the best bit of bread.'],
      ada: ['…You’re all right, you know that?', 'I made you something. Later. Don’t ask.', 'Stay for a bit. Quiet’s better with company.'],
      bram: ['Best neighbour I ever had!', 'I told the whole village about you.', 'My door’s always open, friend.'],
      sedge: ['The marsh is less lonely with you in it.', 'I saved you the best cranberries.', 'Your gran would be so proud, child.'],
      alder: ['You carry warmth in with you.', 'I will pray for your harvests. And your knees.', 'A friend on a mountain is worth gold. Silver, at least.']
    },
    weather: {
      rain: { wren: 'Mind the mud, dear. My knees say it’ll rain all week.', ada: 'Wet stone is slippery stone. I’m staying in.', bram: 'The wheel loves rain. My boots do not.', sedge: 'Rain’s a blessing. The marsh drinks and sighs.', alder: 'Rain on the rock. The mountain is thinking.' },
      fog: { wren: 'Fog like milk this morning.', ada: 'Can’t see my own chisel. Wonderful.', bram: 'I can hear the river but not see it.', sedge: 'Fog is when the marsh tells its secrets.', alder: 'A cloud has come down to visit.' },
      snow: { wren: 'Snow on the shrine. Gran would have loved it.', ada: 'Stone’s too cold to cut. Hands too.', bram: 'The weir’s frozen at the edges.', sedge: 'Snow on the reeds. Pretty and treacherous.', alder: 'Snow. At last, some company.' },
      clear: { wren: 'Such a lovely sky today.', ada: 'Dry weather. Stone’s happy.', bram: 'Not a cloud in the sky. Grand.', sedge: 'Clear sky. The lights will be bright tonight.', alder: 'Clear and cold. As the Lord intended.' }
    },
    work: {
      'Cutting stone': ['Tap, tap, tap. Patience.', '♪ Hm hm hm ♪', 'Another block for the church.'],
      'Greasing the wheel': ['Round she goes.', '♪ Tra la, the wheel goes round ♪', 'Creak creak. She’s thirsty today.'],
      'Fishing off the weir': ['Shh. They bite when you’re quiet.', 'Nothing yet. Nothing ever. Perfect.', 'Come on, come on…'],
      'Lighting a candle for Gran': ['There you are, old friend.', 'It burns a bit longer every year.'],
      'Watering her herbs': ['Grow, my loves.', 'Rosemary likes a morning drink.'],
      'Gathering herbs': ['Thyme, sage, a little rue.', 'Smell that. Nothing like it.'],
      'Mending the notice board': ['A nail here, a nail there.', 'This board has seen better decades.'],
      'Selling dried herbs': ['Herbs for the pot! Lavender for the pillow!', 'Fresh from the garden, dears.'],
      'Showing off her carvings': ['Take a look. Go on. They don’t bite.', 'Carved that one in an evening.'],
      'Selling flour sacks': ['Fresh flour! Milled this morning!', 'Best flour in Hollins End. Only flour in Hollins End.'],
      'Brewing something peaty': ['Bubble, bubble. Nothing sinister.', 'Peat, mint and a pinch of patience.'],
      'Chipping silver from the rock': ['Tink. Tink. The rock gives slowly.', 'Silver for the chalice no one has.'],
      'Warming up by the fire': ['Ahh, that’s the stuff.', 'Pull up a log.'],
      'Birthday party at the fire': ['Happy birthday!', 'Another year! Cheers!', 'There’s honey cake. Somewhere.']
    }
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const hasS = () => (typeof S !== 'undefined') && S.met;

  function say(v, text, ms) {
    if (!v._sy) v._sy = mk('vsay');
    v._sy.textContent = text; v._sayT = ms || (2400 + text.length * 45) / 1000; v._sayShow = true;
  }
  function hearts(v) { try { popText({ x: v.x, y: hgt(v.x, v.z) + .8, z: v.z }, '♥', '#F4A0B4', true) } catch (e) { } }

  function social_(v, dp, time, dt) {
    if (!hasS()) return;
    const met = S.met[v.id], fr = S.fr[v.id] || 0;
    const pl = v.plan;
    v._cool = (v._cool == null ? 4 : v._cool) - dt;
    v._bark = (v._bark == null ? 10 + Math.random() * 15 : v._bark) - dt;
    if (v._sayT > 0) { v._sayT -= dt; if (v._sayT <= 0) v._sayShow = false }
    const busy = !running || S.dlg || (typeof CINE !== 'undefined' && CINE.on) || v.talking;
    // speech bubble position
    const sp = v._sayShow && !busy ? scr(v, 2.6) : null;
    if (v._sy) { if (sp) { v._sy.style.display = 'block'; v._sy.style.left = ((sp.x + 1) / 2 * innerWidth) + 'px'; v._sy.style.top = ((1 - sp.y) / 2 * innerHeight - 6) + 'px' } else v._sy.style.display = 'none' }
    // greeting when you walk up
    if (met && !busy && dp < 5.2 && v._cool <= 0 && !v.cheer) {
      v._cool = 150 + Math.random() * 90;
      const h = hr(), part = h < 11 ? 'm' : h < 17.5 ? 'd' : 'e', G = L.greet[v.id];
      if (!G) return;
      let txt = pick(G[part]);
      if (fr >= 8 && Math.random() < .55 && L.close[v.id]) txt = pick(L.close[v.id]);
      else if (Math.random() < .35 && L.weather[S.weather] && L.weather[S.weather][v.id]) txt = L.weather[S.weather][v.id];
      if (BDAY[v.id] === S.day) txt = 'It’s my birthday today! Come by the fire tonight.';
      say(v, txt);
      if (fr >= 3 && v.A.Cheer && !v.talking && pl && pl.act !== 'sleep') { vAnim(v, 'Cheer', { once: true, force: 1 }); setTimeout(() => { if (v.cur === 'Cheer') vAnim(v, 'Idle', { force: 1 }) }, 1300) }
      if (fr >= 6) setTimeout(() => hearts(v), 500);
      try { SND('pop', { x: v.x, y: 1.5, z: v.z }) } catch (e) { }
    } else if (!busy && dp < 9 && v._bark <= 0 && !v._sayShow && pl) {
      v._bark = 28 + Math.random() * 40;
      const w = L.work[pl.label];
      if (w && Math.random() < .75) say(v, pick(w));
      else if (Math.random() < .3 && L.weather[S.weather]) say(v, L.weather[S.weather][v.id]);
      else if (fr >= 8 && Math.random() < .5) hearts(v);
    }
    // nameplate
    const np = (v._np = v._np || mk('vnp'));
    const show = !busy && dp < 7.5 && !v._sayShow && met;
    const s2 = show ? scr(v, 2.28) : null;
    if (s2) {
      const bd = BDAY[v.id] === S.day ? ' · Birthday!' : '';
      const html = `<b>${first(v)}</b> <span class="hh">${'♥'.repeat(Math.max(0, Math.floor(fr / 2)))}</span><i>${pl && pl.label ? pl.label : ''}${bd}</i>`;
      if (np._h !== html) { np.innerHTML = html; np._h = html }
      np.style.display = 'block'; np.style.left = ((s2.x + 1) / 2 * innerWidth) + 'px'; np.style.top = ((1 - s2.y) / 2 * innerHeight) + 'px';
    } else np.style.display = 'none';
  }

  // ----- days of the week, announcements and birthdays -----
  const _ds = daySub;
  try {
    daySub = function () { const base = _ds(); const d = wd(); const bd = Object.keys(BDAY).find(k => BDAY[k] === S.day); return (base ? base + ' · ' : '') + DAYN[d] + (bd ? ' · ' + first(VILL.find(v => v.id === bd) || { name: bd }) + '’s birthday' : '') }
  } catch (e) { }
  let announced = -1;
  const _fh = window.__fh;
  window.__fh = function (dt, time) {
    if (_fh) _fh(dt, time);
    if (!running || announced === S.day || hr() < 6.2 || S.ended || (typeof CINE !== 'undefined' && CINE.on) || S.dlg) return;
    announced = S.day;
    const d = wd(), bd = Object.keys(BDAY).find(k => BDAY[k] === S.day), v = bd && VILL.find(x => x.id === bd);
    if (bd && v && S.met[bd]) setTimeout(() => banner(`It’s ${first(v)}’s birthday`, 'A gift today is worth double. There’s a party at the fire tonight', '#F4A0B4'), 2800);
    else if (DAYSUB[d] && S.day > 2) setTimeout(() => toast(`${DAYN[d]}: ${DAYSUB[d]}`, 5), 2800);
  };

  // birthdays: talking and gifts count extra
  const _tt2 = talkTo;
  talkTo = function (v) {
    const r = _tt2(v);
    try {
      S.bdTalk = S.bdTalk || {};
      if (BDAY[v.id] === S.day && S.met[v.id] && !S.bdTalk[v.id + S.day]) {
        S.bdTalk[v.id + S.day] = 1; S.fr[v.id] = Math.min(10, (S.fr[v.id] || 0) + 1);
        setTimeout(() => { popText({ x: v.x, y: hgt(v.x, v.z) + .6, z: v.z }, '♥ +1 birthday', '#F4A0B4', true); toast(`${first(v)} beams. “You remembered!”`) }, 700)
      }
    } catch (e) { }
    return r;
  };
  const _gg = giveGift;
  giveGift = function (id, k) {
    const r = _gg(id, k);
    try {
      if (r && BDAY[id] === S.day && r.kind !== 'hate') {
        const d = { love: 3, like: 2, ok: 1 }[r.kind] || 0;
        S.fr[id] = Math.min(10, (S.fr[id] || 0) + d);
        r.line = 'On my birthday, too! ' + r.line;
        popText({ x: r.v.x, y: hgt(r.v.x, r.v.z) + 1, z: r.v.z }, `♥ +${d} birthday`, '#F4A0B4', true);
      }
    } catch (e) { }
    return r;
  };
  window.__routines = { plan, DAYN, BDAY, P };
});
