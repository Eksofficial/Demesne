// mod: cooking. A cookbook of twenty-five dishes that is learned by gathering, a short three-beat stirring game
// that decides how good the dish turns out, quick-cooking for dishes you have mastered, and meals whose
// effects last until you sleep (one at a time, so what you eat is a choice).
DEMESNE_MODS.push(function cookingMod() {
  // ---------- ingredients found in the caves (dropped there; listed here so recipes can name them) ----------
  Object.assign(ITEMS, {
    crabmeat: { n: ['cave crab claw', 'cave crab claws'], p: 18, c: '#C87A5A' },
    glowcap: { n: ['glowcap', 'glowcaps'], p: 16, c: '#8CF0B8' },
    gel: { n: ['lump of cave jelly', 'lumps of cave jelly'], p: 10, c: '#7AD6C0' },
    pearl: { n: ['cave pearl', 'cave pearls'], p: 70, c: '#E8E4F4' }
  });
  const svg = {
    crabmeat: '<path d="M4 16 Q2 8 8 5 L10 9 L7 9 Q7 13 12 12 L16 9 Q19 14 14 17 Q8 19 4 16z" fill="#C87A5A"/><path d="M8 5 L12 3 L11 8z" fill="#E0A080"/>',
    glowcap: '<rect x="8.5" y="9" width="3" height="9" fill="#D8F0DC"/><path d="M3 10 Q10 0 17 10z" fill="#5CD89A"/><circle cx="7" cy="7" r="1.2" fill="#E8FFF0"/><circle cx="12" cy="6" r="1" fill="#E8FFF0"/>',
    gel: '<path d="M4 17 Q2 8 10 5 Q18 8 16 17z" fill="#7AD6C0"/><circle cx="8" cy="11" r="1.6" fill="#E8FFF8"/>',
    pearl: '<circle cx="10" cy="11" r="6.5" fill="#E8E4F4"/><circle cx="7.5" cy="8.5" r="1.8" fill="#fff"/><path d="M5 17 h10" stroke="#8A7AA0" stroke-width="1.5"/>'
  };
  Object.assign(NEWICON, svg);
  for (const k of ['crabmeat', 'glowcap', 'gel', 'pearl']) if (S[k] === undefined) S[k] = 0;
  BAGCAT.splice(BAGCAT.length - 1, 0, ['From the caves', ['crabmeat', 'glowcap', 'gel', 'pearl']]);

  // ---------- meal effects ----------
  const BUFF = {
    cosy: { n: 'Cosy', d: 'tonight the hearth burns one log fewer' },
    forager: { n: 'Keen eyes', d: 'forage sometimes gives double' },
    vigor: { n: 'Vigour', d: 'your energy can rise 20 higher' },
    angler: { n: 'Steady hands', d: 'easier fishing and rarer bites' },
    fieldhand: { n: 'Field hand', d: 'hoeing, sowing and watering cost no energy' },
    brisk: { n: 'Brisk', d: 'you walk a quarter faster' },
    strong: { n: 'Strong arm', d: 'axe and pickaxe blows bite deeper' },
    guard: { n: 'Stout heart', d: 'cave creatures hurt half as much' },
    lantern: { n: 'Lantern eyes', d: 'the rock hiding a cave ladder sparkles' }
  };
  const buffIs = k => !!(S.buff && S.buff.k === k);
  window.__buff = buffIs; window.__BUFF = BUFF;

  // ---------- recipes ----------
  // secret: cannot be puzzled out from the ingredients; it comes from a page (a bottle, a satchel, a friend)
  const dish = (k, one, many, p, c, ic, inp, e, buff, o) => ({ k, one, many, p, c, ic, in: inp, e, buff, ...o });
  const NEW = [
    dish('porridge', 'bowl of berry porridge', 'bowls of berry porridge', 60, '#D9B89A', 'bowl', { milk: 1, berries: 2 }, 30, 'brisk', { known: 1 }),
    dish('roots', 'dish of roast parsnips', 'dishes of roast parsnips', 90, '#E6C27A', 'plate', { carrots: 2, garlic: 1 }, 35, 'strong'),
    dish('hazelcake', 'hazelnut cake', 'hazelnut cakes', 80, '#B98048', 'cake', { nuts: 3, milk: 1 }, 30, 'brisk'),
    dish('rolls', 'plate of cabbage rolls', 'plates of cabbage rolls', 90, '#8DB65A', 'plate', { pumpkins: 2, onions: 1 }, 40, 'fieldhand'),
    dish('broth', 'bowl of mushroom broth', 'bowls of mushroom broth', 80, '#A8826A', 'bowl', { mushrooms: 3, onions: 1 }, 30, 'guard'),
    dish('tart', 'leek and onion tart', 'leek and onion tarts', 130, '#C8C86A', 'pie', { leeks: 2, onions: 1, milk: 1 }, 45, 'vigor'),
    dish('pudding', 'dish of green pudding', 'dishes of green pudding', 90, '#6A9A5A', 'plate', { kale: 2, peas: 1 }, 40, 'fieldhand'),
    dish('fishpie', 'fish pie', 'fish pies', 160, '#D8B06A', 'pie', { fish: 2, leeks: 1, milk: 1 }, 55, 'angler'),
    dish('perchfry', 'pan of buttered perch', 'pans of buttered perch', 90, '#C8B86A', 'plate', { perch: 1, milk: 1 }, 30, 'brisk'),
    dish('cattailbread', 'loaf of cattail bread', 'loaves of cattail bread', 100, '#B89868', 'loaf', { cattails: 3, milk: 1 }, 45, 'strong'),
    dish('crantart', 'cranberry tart', 'cranberry tarts', 110, '#C2394E', 'pie', { bogberries: 2, nuts: 1, milk: 1 }, 45, 'forager'),
    dish('snowstew', 'bowl of snowcap stew', 'bowls of snowcap stew', 130, '#DCE6EE', 'bowl', { snowcaps: 2, leeks: 1 }, 55, 'cosy'),
    dish('charsnow', 'char on snowcaps', 'chars on snowcaps', 190, '#E89A8A', 'plate', { char: 1, snowcaps: 1 }, 60, 'vigor'),
    dish('crabcakes', 'plate of crab cakes', 'plates of crab cakes', 110, '#D8904A', 'plate', { crabmeat: 2, onions: 1 }, 45, 'guard'),
    dish('smokedeel', 'smoked eel', 'smoked eels', 120, '#8A6A3A', 'plate', { eel: 1, logs: 1 }, 35, 'guard', { secret: 1 }),
    dish('hazeltrout', 'trout in a hazel crust', 'trout in hazel crusts', 120, '#C89A5A', 'plate', { trout: 1, nuts: 2 }, 45, 'angler', { secret: 1 }),
    dish('quenelles', 'bowl of pike dumplings', 'bowls of pike dumplings', 170, '#E8DCB8', 'bowl', { pike: 1, milk: 1, garlic: 1 }, 55, 'strong', { secret: 1 }),
    dish('glowsoup', 'bowl of glowcap soup', 'bowls of glowcap soup', 100, '#8CF0B8', 'bowl', { glowcap: 2, garlic: 1 }, 35, 'lantern', { secret: 1 }),
    dish('jellysweet', 'cave jelly sweet', 'cave jelly sweets', 70, '#7AD6C0', 'cake', { gel: 2, berries: 2 }, 30, 'brisk', { secret: 1 }),
    dish('feast', 'golden feast', 'golden feasts', 600, '#F6D24A', 'cake', { goldens: 1, onions: 1, milk: 1 }, 80, 'vigor', { secret: 1 })
  ];
  const BASE = { stew: ['cosy', 'bowl', 1], pie: ['forager', 'pie', 1], pottage: ['vigor', 'bowl', 1], supper: ['angler', 'plate', 1], pasty: ['fieldhand', 'loaf', 0] };
  for (const r of RECIPES) { const b = BASE[r.k]; r.buff = b[0]; r.ic = b[1]; r.known = b[2] }
  const dishSvg = (ic, c) => ({
    bowl: `<path d="M2 9 h16 Q17 17 10 17 Q3 17 2 9z" fill="#A87A4A"/><ellipse cx="10" cy="9" rx="8" ry="2.6" fill="${c}"/><path d="M7 6 Q5 4 7 2 M12 6 Q10 4 12 2" stroke="#fff8" stroke-width="1.2" fill="none"/>`,
    pie: `<path d="M2 14 Q2 6 10 6 Q18 6 18 14z" fill="#D8A85A"/><path d="M5 12 Q7 9 10 9 Q14 9 15 12z" fill="${c}"/><path d="M1 14 h18 v3 h-18z" fill="#A8783A"/>`,
    plate: `<ellipse cx="10" cy="14" rx="9" ry="4" fill="#E8E0D0"/><circle cx="7" cy="12" r="3.5" fill="${c}"/><circle cx="12.5" cy="12.5" r="3.5" fill="${c}"/><circle cx="10" cy="9.5" r="3" fill="${c}"/>`,
    cake: `<rect x="3" y="9" width="14" height="8" rx="2" fill="${c}"/><ellipse cx="10" cy="9" rx="7" ry="2.5" fill="#F4E8D0"/><circle cx="10" cy="7" r="2" fill="#8A2A4A"/>`,
    loaf: `<path d="M2 16 Q1 8 7 8 Q10 5 13 8 Q19 8 18 16z" fill="${c}"/><path d="M7 9 l2 4 M11 9 l2 4 M15 10 l1 3" stroke="#0004" stroke-width="1.2"/>`
  })[ic];
  for (const r of NEW) {
    ITEMS[r.k] = { n: [r.one, r.many], p: r.p, c: r.c, keep: 1 };
    RECIPES.push({ k: r.k, in: r.in, e: r.e, buff: r.buff, ic: r.ic, known: r.known || 0, secret: r.secret || 0 });
    DISHK.push(r.k); NEWICON[r.k] = dishSvg(r.ic, r.c);
    if (S[r.k] === undefined) S[r.k] = 0;
  }
  // the same chunky pixel look as the older icons
  if (window.PXI || typeof pixelate === 'function') for (const k of ['crabmeat', 'glowcap', 'gel', 'pearl', ...NEW.map(r => r.k)]) pixelate(iconSvg(k), 20).then(u => { if (u) PXI[k] = u }).catch(() => { });
  const byK = {}; for (const r of RECIPES) byK[r.k] = r;
  const SECRETS = RECIPES.filter(r => r.secret).map(r => r.k);
  // villagers enjoy the new dishes too (gifts; they never ask for one, see reqAvail below)
  VTASTE.wren.love.push('crantart', 'feast'); VTASTE.wren.like.push('porridge', 'hazelcake', 'pearl');
  VTASTE.ada.love.push('quenelles', 'pearl'); VTASTE.ada.like.push('crabcakes', 'fishpie');
  VTASTE.bram.love.push('tart', 'feast'); VTASTE.bram.like.push('roots', 'rolls', 'broth', 'cattailbread');
  const isNewThing = k => NEW.some(r => r.k === k) || /^(crabmeat|glowcap|gel|pearl)$/.test(k);
  const _ra = reqAvail; reqAvail = function (k) { return isNewThing(k) ? false : _ra(k) };

  // ---------- what the save keeps ----------
  const fill = () => {
    for (const k of ['cookbook', 'cookN', 'good', 'fine', 'pageFrom']) if (!S[k] || typeof S[k] !== 'object') S[k] = {};
    for (const r of RECIPES) if (r.known) S.cookbook[r.k] = 1;
    // anything cooked before this update is still known
    for (const k of DISHK) if (S.seen && S.seen[k]) S.cookbook[k] = 1;
  };
  S.cookbook = {}; S.cookN = {}; S.good = {}; S.fine = {}; S.pageFrom = {}; S.buff = null; fill();
  SAVEX.push({ save() { }, load(o) { if (o.S && !o.S.buff) S.buff = null; fill() } });

  const known = k => !!S.cookbook[k];
  const stockName = k => (ITEMS[k] ? ITEMS[k].n : [k, k]);
  const isFish = f => f !== 'carp';
  const haveIt = k => k === 'fish' ? FISHK.filter(isFish).reduce((a, f) => a + (S[f] || 0), 0) : (S[k] || 0);
  inTxt = r => Object.keys(r.in).map(k => { const n = r.in[k], h = haveIt(k); return `<span style="display:inline;font-size:inherit;color:${h >= n ? '#CDE8B0' : '#E59A8A'}">${k === 'fish' ? `${n} fish` : `${n} ${stockName(k)[n > 1 ? 1 : 0]}`} (${h})</span>` }).join(' · ');
  const can = r => Object.keys(r.in).every(k => haveIt(k) >= r.in[k]);
  const takeIn = r => {
    for (const k in r.in) {
      let n = r.in[k];
      if (k !== 'fish') { S[k] -= n; continue }
      // the cheapest fish go in the pot first
      for (const f of FISHK.filter(isFish).sort((a, b) => ITEMS[a].p - ITEMS[b].p)) { const t = Math.min(n, S[f] || 0); S[f] -= t; n -= t; if (!n) break }
    }
  };

  // ---------- learning recipes ----------
  const learn = (k, how) => {
    if (known(k)) return false; S.cookbook[k] = 1; S.jNew = true; $('bJour').classList.add('new');
    banner(how || 'A new recipe idea', `${dName(k)}: now in your cookbook`, '#E8C88A', icon(k, 34)); SND('find'); return true;
  };
  const ideas = () => { if (!S.pot) return; for (const r of RECIPES) if (!r.secret && !known(r.k) && can(r)) { learn(r.k, 'You have an idea for a dish'); break } };
  // a torn page: one of the secret dishes, if any are left
  window.__recipePage = (from) => {
    const left = SECRETS.filter(k => !known(k)); if (!left.length) return null;
    const k = left[Math.floor(Math.random() * left.length)]; learn(k, from || 'A torn recipe page'); return k;
  };
  const friendPages = () => { for (const id in S.fr) if (S.fr[id] >= 5 && !S.pageFrom[id]) { const v = VILL.find(v => v.id === id); S.pageFrom[id] = 1; window.__recipePage(`${v ? v.name.split(' ')[0] === 'Old' ? 'Old Wren' : v.name.split(' ')[0] : 'A friend'} shares a family recipe`) } };

  // ---------- making a dish ----------
  const QN = ['', 'Plain', 'Good', 'Delicious'], QE = [1, 1, 1.15, 1.3];
  const serve = (r, q) => {
    S[r.k] = (S[r.k] || 0) + 1; if (q === 3) S.fine[r.k] = (S.fine[r.k] || 0) + 1; else if (q === 2) S.good[r.k] = (S.good[r.k] || 0) + 1;
    S.cooked = (S.cooked || 0) + 1; S.cookN[r.k] = (S.cookN[r.k] || 0) + 1; ev('cook', 1);
    if (/^(stew|pie|pottage|supper|pasty)$/.test(r.k)) { if (discover(r.k)) banner(`New recipe: ${dName(r.k)}`, 'Added to your journal', '#E8C88A', icon(r.k, 34)) }
    gainXP('forage', 4); sparkle({ x: FIRE.x, y: .8, z: FIRE.z }, q === 3 ? 34 : 16, q === 3 ? '#FFE07A' : '#FFD08A', { r: .4, h: 1, up: 1, life: 1.2, size: .08 });
    if (S.cookN[r.k] === 3) toast(`You know ${dName(r.k)} by heart now: Quick cook is open`, 4);
    hud();
  };
  const ready = r => S.pot && known(r.k) && can(r);
  cookIt = function (i) { // plain, instant: kept for scripts and the old hook
    const r = RECIPES[i]; if (!r || !can(r)) return false; takeIn(r); S.cookbook[r.k] = 1; S.min += 20; serve(r, 1); SND('warm', FIRE); if (S.dlg === 'cook') renderCook(); return true;
  };
  const quickCook = k => { const r = byK[k]; if (!ready(r) || (S.cookN[k] || 0) < 3) return; takeIn(r); S.min += 20; serve(r, 2); SND('sizzle', FIRE); toast(`A good ${ITEMS[k].n[0]}`); renderCook() };

  // the counts of fine and good plates can never exceed what is in the bag (gifts, the chest and the crate take from it)
  const trim = k => { S.fine[k] = Math.min(S.fine[k] || 0, S[k] || 0); S.good[k] = Math.min(S.good[k] || 0, (S[k] || 0) - S.fine[k]) };

  // ---------- eating ----------
  const _eat = eatIt;
  let keepBuff = false;
  eatIt = function (k) {
    const r = byK[k];
    if (!r) return _eat(k);
    if (!(S[k] > 0)) return false;
    trim(k);
    const top = window.__cap ? window.__cap() : 100;
    const newBuff = !S.buff || (!keepBuff && S.buff.k !== r.buff);
    // full up, and nothing to gain from it: leave the plate
    if (S.energy >= top && !newBuff && !(window.__canFeed && __canFeed())) { toast('You are full, and this would add nothing new'); return false }
    const q = S.fine[k] > 0 ? 3 : S.good[k] > 0 ? 2 : 1;
    const E = S.energy; if (E >= 100) S.energy = 99.9;
    // the effect starts with the first mouthful, so a Vigour dish can fill the higher bar at once
    const had = S.buff; if (newBuff) S.buff = { k: r.buff, from: k };
    const ok = _eat(k); if (E >= 100) S.energy = E;
    if (!ok) { S.buff = had; return false }
    if (q === 3) S.fine[k]--; else if (q === 2) S.good[k]--;
    const extra = Math.max(0, Math.min((window.__cap ? window.__cap() : 100) - S.energy, Math.round(r.e * (QE[q] - 1)))); S.energy += extra;
    toast(`${q > 1 ? QN[q] + '! ' : ''}You ate the ${ITEMS[k].n[0]}.${newBuff ? ` ${BUFF[r.buff].n}: ${BUFF[r.buff].d}, until you sleep.` : ''}`, newBuff ? 5 : 2.4);
    hud(); paintBuff(); if (S.dlg === 'cook') renderCook(); return true;
  };
  // the quick-eat key never throws away an effect you already have
  eatBest = function () {
    const top = window.__cap ? window.__cap() : 100, need = top - S.energy;
    if (need <= 0 && !(window.__canFeed && __canFeed())) { toast('You are full of energy'); return }
    keepBuff = true;
    try {
      const own = RECIPES.filter(r => S[r.k] > 0);
      const raw = Object.keys(RAW).find(k => S[k] > 0);
      if (!own.length) { if (raw) eatIt(raw); else toast('Nothing to eat. Gather berries or nuts, or cook at the fire'); return }
      own.sort((a, b) => ((a.k === 'feast') - (b.k === 'feast')) || Math.abs(a.e - need) - Math.abs(b.e - need));
      if (need <= 8 && raw) eatIt(raw); else eatIt(own[0].k);
    } finally { keepBuff = false }
  };

  // ---------- the effects ----------
  const _cold = coldNeed; coldNeed = function (d) { const n = _cold(d); return buffIs('cosy') ? Math.max(0, n - 1) : n };
  const _cap = window.__cap; if (_cap) window.__cap = () => _cap() + (buffIs('vigor') ? 20 : 0);
  const _ov = overnight; overnight = function (f) { const r = _ov(f); S.buff = null; paintBuff(); return r };
  const _fa = finishAct;
  finishAct = function (A) {
    const T = A.T;
    if (T && buffIs('strong')) {
      const o = T.kind === 'tree' ? T.t : T.kind === 'rock' ? T.r : null;
      if (o && o.alive && o.hp > 1) o.hp -= Math.max(1, Math.round((o.max || o.hp) * .12));
      if (o && o.hp < 1) o.hp = 1;
    }
    if (T && T.kind === 'tile' && buffIs('fieldhand')) T.cost = 0;
    let before = null, k = null;
    if (T && T.kind === 'spot' && T.s.kind !== 'dig' && buffIs('forager')) { k = T.s.kind; before = S[k] }
    const r = _fa(A);
    if (before !== null && S[k] > before && Math.random() < .45) { S[k]++; popText(player.position, 'Keen eyes: +1', '#BFE8A0', true); hud() }
    return r;
  };
  // brisk: a little extra stride on top of the walk that just happened
  const last = { x: 0, z: 0, on: false };
  const stride = () => {
    const p = player.position;
    if (buffIs('brisk') && last.on && !S.dlg && !fading && !CINE.on && !S.act) {
      const dx = p.x - last.x, dz = p.z - last.z, d = Math.hypot(dx, dz);
      if (d > .001 && d < .5) { if (!collide(p.x + dx * .25, p.z)) p.x += dx * .25; if (!collide(p.x, p.z + dz * .25)) p.z += dz * .25 }
    }
    last.x = p.x; last.z = p.z; last.on = true;
  };

  // ---------- the status pill ----------
  const css = document.createElement('style');
  css.textContent = `#buffPill{display:none;border-radius:6px;padding:1px 6px;margin-left:4px;background:#4E7A4A;color:#FFF3DC;font:600 12px/1.3 system-ui,sans-serif;cursor:pointer;pointer-events:auto;white-space:nowrap}
#cook .ord{align-items:flex-start}#cook .ord .ckb{display:flex;flex-direction:column;gap:5px;flex:0 0 auto!important}#cook .ord .ckb button{min-width:78px;padding:5px 8px}
.ckh{margin:10px 0 6px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#C9B58F}
.ck1{display:flex;gap:8px;align-items:center}.ckfx{color:#BFE8A0!important;font-size:12px!important}.ord.unk{opacity:.65}
#cookg{text-align:center}#cgCv{width:230px;height:230px;max-width:70vw;max-height:70vw;touch-action:none;cursor:pointer}
#cgStars{font-size:26px;letter-spacing:6px;color:#F6D24A;min-height:32px}#cgGo{font-size:18px;padding:12px 28px}
.book .ord b{font-size:14px}
#jrBooks{position:sticky;bottom:-16px;z-index:2;background:#3A261C;padding:6px 0}
#cook .close,#cookbook .close,#fishlog .close{position:sticky;bottom:-16px;background:#6A4A34;z-index:2}
.ord.unk{padding:5px 10px}`;
  document.head.appendChild(css);
  const pill = document.createElement('span'); pill.id = 'buffPill'; pill.setAttribute('role', 'button'); $('en').appendChild(pill);
  pill.onclick = () => S.buff && toast(`${BUFF[S.buff.k].n}: ${BUFF[S.buff.k].d}. Lasts until you sleep.`, 5);
  const paintBuff = () => { const on = !!S.buff; pill.style.display = on ? 'inline-block' : 'none'; if (on && pill.textContent !== BUFF[S.buff.k].n) { pill.textContent = BUFF[S.buff.k].n; pill.title = BUFF[S.buff.k].d } };

  // ---------- the cooking pot ----------
  const row = r => {
    const k = r.k, n = S[k] || 0; trim(k);
    const q = [S.fine[k] ? `${S.fine[k]} delicious` : '', S.good[k] ? `${S.good[k]} good` : ''].filter(Boolean).join(', ');
    const mastered = (S.cookN[k] || 0) >= 3;
    return `<div class="ord"><div><div class="ck1">${icon(k, 32)}<b>${dName(k)}</b></div><span>+${r.e} energy · you have ${n}${q ? ` (${q})` : ''}</span><small class="ckfx">${BUFF[r.buff].n}: ${BUFF[r.buff].d}</small><br><small>${inTxt(r)}</small></div><div class="ckb"><button data-mk="${k}" ${ready(r) ? '' : 'disabled'}>Cook</button>${mastered ? `<button data-quick="${k}" ${ready(r) ? '' : 'disabled'}>Quick cook</button>` : ''}<button data-eat="${k}" ${n > 0 ? '' : 'disabled'}>Eat</button></div></div>`;
  };
  const unknownHint = r => r.secret ? 'A torn page: look in bottles, miners’ satchels and among good friends' : `Gather ${Object.keys(r.in).map(k => k === 'fish' ? 'fish' : stockName(k)[1]).join(', ')} and the idea will come`;
  const unkHtml = unk => {
    if (!unk.length) return '';
    const open = unk.filter(r => !r.secret), sec = unk.length - open.length;
    return '<p class="ckh">Not yet discovered</p>' + open.map(r => `<div class="ord unk"><div><b>? ? ?</b><small>${unknownHint(r)}</small></div></div>`).join('') +
      (sec ? `<div class="ord unk"><div><b>${sec} secret recipe${sec > 1 ? 's' : ''}</b><small>${unknownHint({ secret: 1 })}</small></div></div>` : '');
  };
  renderCook = function () {
    ideas();
    const kn = RECIPES.filter(r => known(r.k)), now = kn.filter(can), later = kn.filter(r => !can(r)), unk = RECIPES.filter(r => !known(r.k));
    const sec = (t, l) => l.length ? `<p class="ckh">${t}</p>` + l.map(row).join('') : '';
    $('ckBody').innerHTML = `<p><small>Cookbook: ${kn.length} of ${RECIPES.length} dishes. An effect lasts until you sleep, one at a time.</small></p>` + sec('Ready to cook', now) + sec('Missing ingredients', later) +
      unkHtml(unk) +
      `<p><small>Meals in your bag can be eaten anywhere${PAD.con ? ' (R3 eats a quick bite)' : matchMedia('(pointer:coarse)').matches ? '' : ' (F eats a quick bite)'}.</small></p>`;
  };
  $('ckBody').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.mk) startGame(b.dataset.mk); else if (b.dataset.quick) quickCook(b.dataset.quick); else if (b.dataset.eat) { eatIt(b.dataset.eat); renderCook() }
  });
  openCook = function () { openDlg('cook') };

  // ---------- the stirring game ----------
  const dlg = document.createElement('div'); dlg.id = 'cookg'; dlg.className = 'p dlg'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-label', 'At the pot');
  dlg.innerHTML = '<h2 id="cgTitle"></h2><p id="cgTxt"></p><canvas id="cgCv" width="230" height="230"></canvas><div id="cgStars"></div><div class="row2"><button class="close" id="cgBack">Back</button><button id="cgGo">Now!</button></div>';
  $('cook').after(dlg);
  const cv = $('cgCv'), cx = cv.getContext('2d');
  const STEPS = [['Chop', 'Chop'], ['Stir', 'Stir'], ['Season', 'Sprinkle']];
  let G = null, raf = 0;
  const TAU = Math.PI * 2, SPEED = TAU / 2.6;
  const newBeat = () => { G.a = 0; G.wait = .45; G.arc = { at: 0, w: S.cookN[G.r.k] ? 1.15 : 1.45 }; G.arc.at = 1.9 + Math.random() * (TAU - 1.9 - G.arc.w - .35); G.done = false };
  function startGame(k) {
    const r = byK[k]; if (!ready(r)) return; takeIn(r); S.min += 20;
    G = { r, beat: 0, hits: [], over: false }; newBeat(); openDlg('cookg'); SND('sizzle', FIRE);
    $('cgTitle').textContent = dName(k); $('cgStars').textContent = '☆☆☆'; $('cgBack').style.display = 'none'; paintText(); let t0 = performance.now();
    cancelAnimationFrame(raf);
    const loop = t => { if (!G || G.over) return; const dt = Math.min(.05, (t - t0) / 1000); t0 = t; tick(dt); raf = requestAnimationFrame(loop) };
    raf = requestAnimationFrame(loop); draw();
    setTimeout(() => { if (S.dlg === 'cookg') $('cgGo').focus() }, 30);
  }
  const btn = () => PAD.con ? 'Cross' : matchMedia('(pointer:coarse)').matches ? 'the button' : 'Space';
  const paintText = msg => { $('cgTxt').textContent = msg || `${STEPS[G.beat][0]}: press ${btn()} while the spoon is in the golden band.`; $('cgGo').textContent = G.over ? 'Done' : STEPS[G.beat][1] + '!' };
  function tick(dt) {
    if (G.wait > 0) { G.wait -= dt; draw(); return }
    if (!G.done) { G.a += SPEED * dt; if (G.a > G.arc.at + G.arc.w + .12) press(true) }
    else { G.hold -= dt; if (G.hold <= 0) next() }
    draw();
  }
  function press(late) {
    if (!G || G.over || G.done || G.wait > 0) return;
    const hit = !late && G.a >= G.arc.at - .1 && G.a <= G.arc.at + G.arc.w + .1;
    G.hits.push(hit); G.done = true; G.hold = .5;
    SND(hit ? 'perfect' : 'chopk', FIRE); paintText(hit ? 'Just right!' : 'A little off. No matter.');
    $('cgStars').textContent = G.hits.map(h => h ? '★' : '☆').join('') + '☆'.repeat(3 - G.hits.length);
  }
  function next() { G.beat++; if (G.beat >= 3) return finish(); newBeat(); paintText() }
  function finish() {
    const n = G.hits.filter(Boolean).length, q = n >= 3 ? 3 : n === 2 ? 2 : 1;
    G.over = true; G.overAt = performance.now(); G.q = q; serve(G.r, q); SND(q === 3 ? 'level' : 'warm', FIRE);
    $('cgTitle').textContent = q === 3 ? 'Delicious!' : q === 2 ? 'Good!' : 'Done';
    paintText(`${QN[q]} ${ITEMS[G.r.k].n[0]}${q > 1 ? `, worth ${Math.round((QE[q] - 1) * 100)}% more energy` : ''}. It is in your bag.`);
    $('cgGo').textContent = 'Done'; draw();
  }
  function draw() {
    const c = 115, R = 92; cx.clearRect(0, 0, 230, 230);
    cx.lineWidth = 16; cx.strokeStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.arc(c, c, R, 0, TAU); cx.stroke();
    const arc = (a, w, col) => { cx.strokeStyle = col; cx.beginPath(); cx.arc(c, c, R, a - TAU / 4, a + w - TAU / 4); cx.stroke() };
    if (G && !G.over) arc(G.arc.at, G.arc.w, G.done ? (G.hits[G.hits.length - 1] ? '#8FD18A' : '#8A6A5A') : '#F3B85A');
    // the pot, drawn in chunky pixels, with the dish's colour in it
    const px = (x, y, w, h, col) => { cx.fillStyle = col; cx.fillRect(x, y, w, h) };
    px(62, 108, 106, 56, '#3A3236'); px(70, 164, 90, 10, '#2A2428'); px(56, 98, 118, 14, '#54484E'); px(68, 100, 94, 8, G ? ITEMS[G.r.k].c : '#888');
    px(46, 110, 12, 14, '#54484E'); px(172, 110, 12, 14, '#54484E');
    const t = performance.now() / 1000;
    for (let i = 0; i < 5; i++) { const y = 92 - ((t * 26 + i * 17) % 44); px(84 + i * 14 + Math.sin(t * 2 + i) * 4, y, 6, 6, `rgba(255,248,230,${.15 + (y - 48) / 140})`) }
    for (let i = 0; i < 4; i++) px(78 + i * 24, 180 + ((t * 9 + i) % 2) * 3, 10, 14, i % 2 ? '#FFB040' : '#E0602A');
    if (G && !G.over) { const a = G.a - TAU / 4; px(c + Math.cos(a) * R - 8, c + Math.sin(a) * R - 8, 16, 16, '#FCEBD0'); px(c + Math.cos(a) * R - 4, c + Math.sin(a) * R - 4, 8, 8, '#8A5A3A') }
    if (G && G.over) { cx.fillStyle = '#FCEBD0'; cx.font = '600 26px Fredoka,sans-serif'; cx.textAlign = 'center'; cx.fillText(QN[G.q], c, 60) }
  }
  const done = () => { openDlg('cook') };
  $('cgGo').addEventListener('pointerdown', e => { if (G && !G.over) { e.preventDefault(); press() } });
  cv.addEventListener('pointerdown', e => { e.preventDefault(); press() });
  $('cgGo').addEventListener('click', e => { if (!G) return; if (G.over) { if (performance.now() - (G.overAt || 0) > 300) done() } else if (e.detail === 0) press() });
  $('cgBack').onclick = done;
  addEventListener('keydown', e => {
    if (S.dlg !== 'cookg') return; const k = e.key.toLowerCase();
    if (k !== ' ' && k !== 'enter' && k !== BIND.use && k !== 'escape') return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
    if (k === 'escape') { closeDlg(); return }
    if (G && !G.over) press(); else if (G && performance.now() - (G.overAt || 0) > 300) done();
  }, true);
  // walking away mid-recipe still gives you a plain dish: nothing is ever lost
  { const _cd = closeDlg; closeDlg = function () { if (S.dlg === 'cookg' && G && !G.over) { G.over = true; cancelAnimationFrame(raf); serve(G.r, 1); toast(`A plain ${ITEMS[G.r.k].n[0]} goes in your bag`) } return _cd() } }

  // ---------- the cookbook, from the journal ----------
  const book = document.createElement('div'); book.id = 'cookbook'; book.className = 'p dlg book'; book.setAttribute('role', 'dialog'); book.setAttribute('aria-label', 'Cookbook');
  book.innerHTML = '<h2>Cookbook</h2><div id="cbBody"></div><button class="close" id="cbClose">Close</button>';
  $('journal').after(book);
  $('cbClose').onclick = () => closeDlg();
  const openBook = () => {
    ideas(); openDlg('cookbook');
    const kn = RECIPES.filter(r => known(r.k));
    $('cbBody').innerHTML = `<p>${kn.length} of ${RECIPES.length} dishes. Cook at the fire once you have the pot.</p>` +
      RECIPES.filter(r => known(r.k)).map(r => `<div class="ord"><div><div class="ck1">${icon(r.k, 32)}<b>${dName(r.k)}</b></div><span>+${r.e} energy · cooked ${S.cookN[r.k] || 0}×${(S.cookN[r.k] || 0) >= 3 ? ' · mastered' : ''}</span><small class="ckfx">${BUFF[r.buff].n}: ${BUFF[r.buff].d}</small><br><small>${inTxt(r)}</small></div></div>`).join('') + unkHtml(RECIPES.filter(r => !known(r.k)));
  };
  window.__openCookbook = openBook;
  const jc = $('jrClose'), bar = document.createElement('div'); bar.id = 'jrBooks'; bar.className = 'row2';
  jc.parentNode.insertBefore(bar, jc);
  const bb = document.createElement('button'); bb.id = 'jrCook'; bb.textContent = 'Cookbook'; bb.onclick = openBook; bar.append(bb, jc);

  // ---------- every frame ----------
  let tt = 0;
  const _fh = window.__fh;
  window.__fh = function (dt, time) {
    if (_fh) _fh(dt, time);
    stride();
    tt -= dt; if (tt > 0) return; tt = 1.2;
    paintBuff();
    if (running && !S.dlg && !CINE.on && !S.day0) { ideas(); friendPages() }
  };
  window.__cooking = { BUFF, QN, start: startGame, press: () => press(), state: () => G, poke: a => { if (G) { G.a = a; G.wait = 0 } }, step: tick, known, learn, byK, quickCook };
});
