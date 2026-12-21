// mod: finish. Last pieces of the six points: people not hearts, scenes at the mill, bells, a bar that gets out of the way, a pixel voice.
DEMESNE_MODS.push(function finishMod() {
  // ---- 3. villagers as people: a remembered trust, not a meter
  heartsHtml = function (fr) {
    const L = ['a stranger', 'a stranger', 'wary of you', 'wary of you', 'warming to you', 'warming to you', 'a friend', 'a friend', 'a friend', 'like family', 'like family'][Math.max(0, Math.min(10, Math.floor(fr)))];
    return '<i style="opacity:.85;font-size:.9em">' + L + '</i>';
  };

  // ---- 2. scenes at the mill instead of a progress bar
  const _ms = millStage;
  millStage = function (P) {
    const st = S.mill, need = MSTAGE[st];
    _ms(P);
    if (S.mill === st + 1 && S.mill < 4 && window.__playScene && window.__orbit) {
      const caps = {
        2: 'The wheel dipped into the river, shuddered, and turned. Bram stood watching it for a long time without saying anything.',
        3: 'The gears took. For the first time in years the old mill ground its teeth. Someone down the valley will hear that.'
      };
      setTimeout(() => {
        const sc = [window.__orbit(MILL.x, MILL.z, { r: 8, h: 3.6, a0: 3.9, a1: 4.4, d: 5, ly: 1.6, cap: caps[S.mill] || '' })];
        window.__playScene(sc, () => { try { window.__mem('bram', 'mill' + S.mill, 'stood with you when the mill turned'); S.fr.bram = Math.min(10, (S.fr.bram || 0) + 1) } catch (e) { } });
      }, 900);
    }
  };

  // ---- 6. bells: dawn, and three strokes at dusk
  let ac = null;
  function bell(n, vol = .09) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      for (let k = 0; k < n; k++) {
        const t0 = ac.currentTime + k * 1.9, g = ac.createGain(), lp = ac.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 2200; g.connect(lp); lp.connect(ac.destination);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + 4.5);
        [[1, 1], [2.76, .45], [5.4, .25], [8.93, .12]].forEach(([r, a]) => { const o = ac.createOscillator(), og = ac.createGain(); o.frequency.value = 196 * r; og.gain.value = a; o.connect(og); og.connect(g); o.start(t0); o.stop(t0 + 4.6) });
      }
    } catch (e) { }
  }
  let lastDay = S.day, lastMin = S.min;
  setInterval(() => {
    if (!running) { lastDay = S.day; lastMin = S.min; return }
    if (S.day !== lastDay) { setTimeout(() => bell(1, .07), 1500); }
    else if (lastMin < 1080 && S.min >= 1080 && S.min < 1200) bell(3, .06);
    else if (lastMin < 360 && S.min >= 360) bell(1, .07);
    lastDay = S.day; lastMin = S.min;
  }, 700);
  window.__bell = bell;

  // ---- 5. a bar that gets out of the way, and a pixel voice
  const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = 'https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&display=swap'; document.head.appendChild(link);
  const st = document.createElement('style');
  st.textContent = `
#top{transition:opacity .6s}
#top.idle{opacity:.3}
#top:hover{opacity:1!important}
.kb{position:absolute;right:-3px;bottom:-5px;min-width:15px;height:15px;padding:0 3px;border-radius:4px;background:#F3B85A;color:#1A110C;font:700 10px/15px 'Pixelify Sans',monospace;text-align:center;pointer-events:none;box-shadow:0 1px 2px #000}
#snd button{position:relative}
#keyhints{position:fixed;left:10px;bottom:10px;z-index:5;display:flex;flex-direction:column;gap:3px;pointer-events:none;font:12px/1.2 'Pixelify Sans',Georgia,serif;color:#FFF3DC;background:rgba(20,12,9,.72);padding:7px 10px;border-radius:8px;transition:opacity .5s}
#keyhints b{display:inline-block;min-width:16px;padding:0 4px;margin-right:6px;border-radius:4px;background:#F3B85A;color:#1A110C;text-align:center}
#keyhints.fade{opacity:.35}
#top,#thought,#snd,.banner,#cap,.cap{font-family:'Pixelify Sans',Georgia,serif}
.dlg h2{font-family:'Pixelify Sans',Georgia,serif;letter-spacing:.03em}`;
  document.head.appendChild(st);
  const top = document.getElementById('top'); let idleT = 0;
  const wake = () => { idleT = 0; top && top.classList.remove('idle') };
  ['mousemove', 'keydown', 'pointerdown', 'touchstart'].forEach(e => addEventListener(e, wake, { passive: true }));
  setInterval(() => { if (!top) return; idleT++; const low = S.energy < 25 || S.dlg; if (idleT > 6 && !low && running) top.classList.add('idle'); else if (low) top.classList.remove('idle') }, 1000);

  // ---- the title card tells the story, not a checklist
  const p = document.querySelector('#start p');
  if (p) p.innerHTML = 'Hollins End Farm, autumn in the year 1348. Gran left you a farm, a note, and a book you have not opened yet. A sickness is moving up from the coast. Keep the valley fed, keep a fire lit, and be careful who sees what you can do.';

  // ---- button prompts: key badges on the top bar, and a key list that stays in the corner
  const badges = { bBag: 'B', bMap: 'M', bJour: 'J', bSet: 'Esc' };
  Object.keys(badges).forEach(id => { const b = document.getElementById(id); if (!b) return; const k = document.createElement('span'); k.className = 'kb'; k.textContent = badges[id]; b.appendChild(k); b.title = (b.title || b.getAttribute('aria-label') || '').replace(/ \(.*\)$/, '') + ' (' + badges[id] + ')'; });
  const kh = document.createElement('div'); kh.id = 'keyhints';
  kh.innerHTML = '<div><b>WASD</b>Move</div><div><b>Space</b>Use / act</div><div><b>1-6</b>Tools</div><div><b>J</b>Journal &nbsp;<b>B</b>Bag &nbsp;<b>M</b>Map</div><div class="kgrim"><b>G</b>Grimoire &nbsp;<b>V</b>Second Sight</div><div><b>F</b>Eat &nbsp;<b>Esc</b>Settings</div>';
  document.body.appendChild(kh);
  setInterval(() => { kh.style.display = (running && !CINE.on) ? 'flex' : 'none'; kh.classList.toggle('fade', idleT > 10) }, 700);
});
DEMESNE_MODS.push(function hideHintsOnTouch() { if (matchMedia('(pointer:coarse)').matches) { const k = document.getElementById('keyhints'); if (k) k.remove() } });
