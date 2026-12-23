// mod: polish. One column for messages (toast, banner, tip card never sit on each other), feedback that stays
// visible while a dialog is open, a purse in the trading menus, and footers that stay in reach in long lists.
DEMESNE_MODS.push(function polishMod() {
  const zoomOf = e => parseFloat(getComputedStyle(e).zoom) || 1;
  const inMenu = () => !!(S.dlg || S.boardOpen);

  // ---- where messages go. Event driven, plus a slow check while something is showing: nothing per frame ----
  const _pt = placeToast;
  placeToast = function () {
    const el = $('toast');
    // over an open menu a message goes to the very top, above the dialog, so buying and selling can be heard and read
    if (inMenu()) { el.style.top = '4px'; el.style.bottom = 'auto'; return }
    el.style.bottom = ''; _pt();
  };
  // the banner is centred on its top value, so it only ever gets pushed further down, past whatever it would cover
  function placeBanner(fresh) {
    const el = $('banner'); if (!bOn) return;
    if (fresh) el.style.removeProperty('top');
    const z = zoomOf(el), w = el.offsetWidth * z, h = el.offsetHeight * z; if (!h) return;
    const left = (innerWidth - w) / 2, right = left + w;
    const was = (parseFloat(getComputedStyle(el).top) || 0) * z;
    let top = was - h / 2;
    const clear = [];
    if (+$('toast').style.opacity > 0) clear.push($('toast'));
    if ($('tut').style.display === 'block') clear.push($('tut'));
    clear.push($('top'));
    for (let pass = 0; pass < 2; pass++) for (const o of clear) {
      const r = o.getBoundingClientRect();
      if (r.height && left < r.right && right > r.left && top < r.bottom + 8 && top + h > r.top - 8) top = r.bottom + 10;
    }
    top = Math.min(top, innerHeight - h - 8);
    if (top > was - h / 2 + 1) el.style.setProperty('top', (top + h / 2) / z + 'px', 'important');
  }
  const _nb = nextBanner;
  nextBanner = function () { _nb(); placeBanner(true) };
  const _toast = toast;
  toast = function (s, d) { _toast(s, d); placeBanner(false) };

  // ---- menus: quieten the world prompts behind them ----
  const mark = () => {
    const on = inMenu(); if (document.body.classList.contains('dlgopen') === on) return;
    document.body.classList.toggle('dlgopen', on);
    if (toastT > 0) placeToast();
  };
  const _od = openDlg; openDlg = function (id) { _od(id); mark() };
  const _cd = closeDlg; closeDlg = function () { _cd(); mark() };
  const _ob = openBoard; openBoard = function () { _ob(); mark() };
  const _cb = closeBoard; closeBoard = function () { _cb(); mark() };
  setInterval(() => { mark(); if (bOn) placeBanner(false) }, 300);

  // ---- your purse, beside the heading of every place money changes hands (the top bar is hidden behind them) ----
  function purse(id) {
    const h = document.querySelector('#' + id + ' h2'); if (!h) return;
    let p = h.querySelector('.purse');
    if (!p) { p = document.createElement('span'); p.className = 'purse'; h.appendChild(p) }
    const t = S.coins.toLocaleString() + ' pennies';
    if (p.textContent !== t) { const spent = p.textContent; p.textContent = t; if (spent) { p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump') } }
  }
  const _rsh = renderShop; renderShop = function () { _rsh(); purse('shop') };
  const _rsl = renderSell; renderSell = function () { _rsl(); purse('sell') };
  const _rbd = renderBoard; renderBoard = function () { _rbd(); purse('board') };

  // ---- a tired farmer's energy bar says so ----
  const _hud = hud;
  hud = function () { _hud(); const low = S.energy < 25, e = $('eb'); if (e.classList.contains('low') !== low) e.classList.toggle('low', low) };

  const css = document.createElement('style');
  css.textContent = `
@media (min-width:761px){#top{width:max-content}}
#banner{width:max-content}
body.dlgopen #toast{z-index:22}
body.dlgopen #prompt{visibility:hidden}
body.dlgopen #use{opacity:0;pointer-events:none}
/* Close stays at the foot of a long list, and a focused row is never hidden under it */
.dlg>.close,.dlg>.row2{position:sticky;bottom:-16px;z-index:2}
.dlg>.close,.dlg>.row2>button{box-shadow:0 0 0 6px rgb(26,17,12)}
#sell .close{bottom:-16px}
.dlg button,.dlg input,.dlg .isl{scroll-margin:8px 0 66px}
.dlg button:not(:disabled):active,#board button:not(:disabled):active{transform:scale(.95);filter:brightness(1.15)}
.purse{float:right;font:600 15px 'Fredoka',system-ui,sans-serif;letter-spacing:0;color:#FFF3DC;margin-top:4px}
.purse.bump{display:inline-block}
#eb.low{background:linear-gradient(90deg,#C8563A,#E8964A)}
#hot button{transition:transform .12s,background .12s,box-shadow .12s}
@media (prefers-reduced-motion:no-preference){
 .dlg,#board{animation:uiIn .16s ease-out}
 #prompt{animation:uiIn .14s ease-out}
}
@keyframes uiIn{from{opacity:0;translate:0 7px}}
/* the satchel fits a phone */
@media (max-width:700px){#bgBody .igrid,#bgBody .itools{grid-template-columns:repeat(auto-fill,minmax(42px,1fr))}#bgBody .isl{width:100%;height:auto;aspect-ratio:1}}`;
  document.head.appendChild(css);

  // ----- a faint outline of her through anything that stands in front: trunks, low branches, walls -----
  // drawn after the world and before her, so it only shows where something else is nearer, never over her own body
  { const meshes = []; player.traverse(o => { if (o.isMesh) meshes.push(o) });
    const ghost = skin => new THREE.MeshBasicMaterial({ color: 0xFFE2B0, opacity: .34, skinning: skin, depthWrite: false,
      depthFunc: THREE.GreaterDepth, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fog: false });
    for (const m of meshes) {
      const g = m.isSkinnedMesh ? new THREE.SkinnedMesh(m.geometry, ghost(true)) : new THREE.Mesh(m.geometry, ghost(false));
      if (m.isSkinnedMesh) g.bind(m.skeleton, m.bindMatrix);
      g.renderOrder = 1; m.renderOrder = 2; g.frustumCulled = false; g.name = 'ghost'; m.add(g);
    }
  }
});
