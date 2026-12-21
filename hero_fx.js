/* === CYBER TYCOON: КЕЙС + 8 УНИКАЛЬНЫХ КАТ-СЦЕН (5.8 СЕК) === */
(function() {
  const RARITY_COLOR = {
    tramp: '#94a3b8', courier: '#38bdf8', mechanic: '#f59e0b',
    robodog: '#3b82f6', hacker: '#00f0ff',
    neko: '#f472b6', dragon: '#e2e8f0', cybertron: '#ef4444'
  };
  const HERO_IMG_MAP = {
    tramp: 'hero_tramp.png', courier: 'hero_courier.png', mechanic: 'hero_mechanic.png',
    robodog: 'hero_robodog.png', hacker: 'hero_hacker.png',
    neko: 'hero_neko.png', dragon: 'hero_dragon.png', cybertron: 'hero_cybertron.png'
  };

  const st = document.createElement('style');
  st.innerHTML = `
    #ctFxOverlay {
      display:none; position:fixed; inset:0; background:#000; z-index:10000;
      align-items:center; justify-content:center; flex-direction:column; overflow:hidden;
    }
    #ctFxCanvas { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
    .ct-case-wrap { position:relative; width:175px; height:150px; perspective:800px; }
    .ct-case-drop { animation: ctCaseDrop 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    @keyframes ctCaseDrop {
      0% { transform:translateY(-280px) scale(0.5); opacity:0; }
      75% { transform:translateY(12px) scale(1.06); opacity:1; }
      100% { transform:translateY(0) scale(1); opacity:1; }
    }
    .ct-case-shake { animation: ctCaseShake 0.12s infinite; }
    @keyframes ctCaseShake {
      0%,100% { transform:rotate(0deg) scale(1.04); }
      25% { transform:rotate(-5deg) translate(-4px, 2px); }
      75% { transform:rotate(5deg) translate(4px, -2px); }
    }
    .ct-case-lid {
      position:absolute; top:0; left:0; width:175px; height:48px;
      background:linear-gradient(180deg, #1e293b, #090d1a);
      border:2px solid #475569; border-bottom:3px solid var(--c-glow, #00f0ff);
      border-radius:14px 14px 4px 4px; transform-origin:top center;
      transition:transform 0.65s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.5s;
      z-index:3; display:flex; align-items:center; justify-content:center;
    }
    .ct-case-lid.open { transform:rotateX(130deg) translateY(-30px); opacity:0.15; }
    .ct-case-body {
      position:absolute; top:46px; left:4px; width:167px; height:98px;
      background:linear-gradient(180deg, #060913, #111827);
      border:2px solid #334155; border-top:none; border-radius:4px 4px 16px 16px;
      box-shadow:0 20px 50px rgba(0,0,0,0.95), 0 0 30px var(--c-glow, rgba(0,240,255,0.3));
      z-index:2; display:flex; align-items:center; justify-content:center;
      font-size:11px; font-weight:900; letter-spacing:2px; color:#64748b;
    }
    .ct-case-beam {
      position:absolute; top:38px; left:15px; width:145px; height:12px;
      background:var(--c-glow, #00f0ff); border-radius:50%;
      filter:blur(14px); opacity:0; transition:all 0.5s; z-index:1;
    }
    .ct-case-beam.flash { opacity:1; transform:scale(3.2, 20); }
    .ct-scan-line {
      position:absolute; left:0; right:0; height:3px; background:#00f0ff;
      box-shadow:0 0 15px #00f0ff, 0 0 30px #00f0ff; animation: ctScanMove 1.4s infinite alternate ease-in-out;
    }
    @keyframes ctScanMove { 0% { top:5%; } 100% { top:92%; } }
    .ct-shake { animation: ctShakeAnim 0.28s ease-in-out; }
    @keyframes ctShakeAnim {
      0%,100% { transform:translate(0,0) scale(1); }
      25% { transform:translate(-7px,5px) scale(1.02); }
      50% { transform:translate(7px,-5px) scale(1.03); }
      75% { transform:translate(-5px,-3px) scale(1.01); }
    }
    .ct-slam { animation: ctSlamAnim 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    @keyframes ctSlamAnim {
      0% { transform:scale(2.5); opacity:0; filter:brightness(3.2); }
      70% { transform:scale(0.93); opacity:1; filter:brightness(1.4); }
      100% { transform:scale(1); opacity:1; filter:brightness(1); }
    }
    .ct-aura-cybertron { box-shadow:0 0 38px #ef4444, inset 0 0 28px rgba(239,68,68,0.65) !important; }
    .ct-aura-dragon { box-shadow:0 0 34px #e2e8f0, inset 0 0 22px rgba(56,189,248,0.55) !important; }
    .ct-aura-neko { box-shadow:0 0 34px #f472b6, inset 0 0 22px rgba(244,114,182,0.55) !important; }
  `;
  document.head.appendChild(st);

  const ov = document.createElement('div');
  ov.id = 'ctFxOverlay';
  ov.innerHTML = `<canvas id="ctFxCanvas"></canvas><div id="ctFxStage" style="position:relative;z-index:2;text-align:center;"></div>`;
  document.body.appendChild(ov);

  function playFxTone(freq, dur, type = 'sawtooth', vol = 0.08) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, ctx.currentTime);
      g.gain.setValueAtTime(vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch (e) {}
  }

  function playCaseOpening(heroId, nextStep) {
    const overlay = document.getElementById('ctFxOverlay');
    const stage = document.getElementById('ctFxStage');
    const glow = RARITY_COLOR[heroId] || '#00f0ff';
    overlay.style.background = '#000';
    overlay.style.display = 'flex';
    stage.innerHTML = `
      <div id="ctCaseBox" class="ct-case-wrap ct-case-drop" style="--c-glow:${glow};">
        <div id="ctCaseBeam" class="ct-case-beam"></div>
        <div id="ctCaseLid" class="ct-case-lid">
          <div style="width:28px;height:10px;border-radius:4px;background:${glow};box-shadow:0 0 14px ${glow};"></div>
        </div>
        <div class="ct-case-body">CYBER CASE</div>
      </div>
      <div id="ctCaseHint" style="color:#94a3b8;font-size:11px;letter-spacing:2.5px;margin-top:20px;font-weight:900;">ВЗЛОМ ЗАМКА...</div>
    `;
    playFxTone(85, 0.4, 'sine', 0.22);

    setTimeout(() => {
      const box = document.getElementById('ctCaseBox');
      if (box) { box.classList.remove('ct-case-drop'); box.classList.add('ct-case-shake'); }
      playFxTone(140, 1.0, 'sawtooth', 0.06);
      if (navigator.vibrate) navigator.vibrate([70, 50, 70, 50, 100]);
    }, 550);

    setTimeout(() => {
      const box = document.getElementById('ctCaseBox');
      const lid = document.getElementById('ctCaseLid');
      const beam = document.getElementById('ctCaseBeam');
      const hint = document.getElementById('ctCaseHint');
      if (box) box.classList.remove('ct-case-shake');
      if (lid) lid.classList.add('open');
      if (beam) beam.classList.add('flash');
      if (hint) { hint.innerText = 'СИГНАЛ ПОЛУЧЕН!'; hint.style.color = glow; }
      playFxTone(520, 0.55, 'triangle', 0.14);
      if (navigator.vibrate) navigator.vibrate(160);
    }, 1550);

    setTimeout(nextStep, 2250);
  }
  window.ctPlayHeroCutscene = function(heroId, onDone) {
    playCaseOpening(heroId, () => {
      const overlay = document.getElementById('ctFxOverlay');
      const stage = document.getElementById('ctFxStage');
      const canvas = document.getElementById('ctFxCanvas');
      const ctx = canvas.getContext('2d');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const glow = RARITY_COLOR[heroId] || '#00f0ff';
      const imgFile = HERO_IMG_MAP[heroId] || 'hero_tramp.png';
      const labels = {
        tramp: '📡 СКАНИРОВАНИЕ ПЕРИМЕТРА...',
        courier: '⚡ ДРИФТ ВЫСОКОГО НАПРЯЖЕНИЯ...',
        mechanic: '🔥 ПЛАЗМЕННАЯ СВАРКА СТАЛИ...',
        robodog: '🎯 ЛАЗЕРНЫЙ ЗАХВАТ ЦЕЛИ...',
        hacker: '💻 ВЗЛОМ НЕЙРОСЕТИ...',
        neko: '🌸 ПРОБУЖДЕНИЕ ДУХА ХРАМА...',
        dragon: '⛈️ ГРОЗОВОЙ РАЗРЯД БАШНИ...',
        cybertron: '⚠️ ОБНАРУЖЕН ТЁМНЫЙ ТИТАН...'
      };

      overlay.style.background = '#000';
      stage.innerHTML = `
        <div id="ctSilWrap" style="width:215px;height:315px;margin:0 auto;border-radius:22px;position:relative;overflow:hidden;border:2px solid ${glow}77;box-shadow:0 0 45px ${glow}55;transform:scale(0.6);transition:transform 0.35s cubic-bezier(0.2, 0.9, 0.3, 1);background:#000;">
          <img id="ctSilImg" src="${imgFile}" style="width:100%;height:100%;object-fit:cover;filter:brightness(0) drop-shadow(0 0 10px ${glow});transition:filter 0.45s;">
          ${heroId === 'tramp' ? '<div class="ct-scan-line"></div>' : ''}
          ${heroId === 'robodog' ? '<div style="position:absolute;top:34%;left:52%;width:14px;height:14px;border:2px solid #ef4444;border-radius:50%;box-shadow:0 0 18px #ef4444;"></div>' : ''}
          <div id="ctSilEyes" style="opacity:0;transition:opacity 0.3s;position:absolute;top:${heroId === 'cybertron' ? '26%' : '32%'};left:0;right:0;display:flex;justify-content:center;gap:26px;pointer-events:none;">
            <div style="width:20px;height:5px;border-radius:3px;background:${heroId === 'cybertron' ? '#ff1e1e' : glow};box-shadow:0 0 18px ${heroId === 'cybertron' ? '#ff0000' : glow};transform:rotate(12deg);"></div>
            <div style="width:20px;height:5px;border-radius:3px;background:${heroId === 'cybertron' ? '#ff1e1e' : glow};box-shadow:0 0 18px ${heroId === 'cybertron' ? '#ff0000' : glow};transform:rotate(-12deg);"></div>
          </div>
        </div>
        <div style="color:${glow};font-size:11px;letter-spacing:2.5px;margin-top:16px;font-weight:900;text-shadow:0 0 12px ${glow};">${labels[heroId] || 'ПРОБУЖДЕНИЕ...'}</div>
      `;

      const pts = Array.from({ length: 60 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: heroId === 'neko' ? (Math.random() - 0.5) * 3.5 : (heroId === 'mechanic' ? (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * 1.5),
        vy: heroId === 'dragon' ? 15 : (heroId === 'hacker' ? 7 : (heroId === 'neko' ? 2.5 : -1.5 - Math.random() * 2)),
        sz: heroId === 'cybertron' ? 22 + Math.random() * 30 : 2 + Math.random() * 4,
        a: 0.25 + Math.random() * 0.4
      }));

      let animId, flashAlpha = 0;
      const renderFx = () => {
        ctx.fillStyle = heroId === 'hacker' ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.32)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (flashAlpha > 0.01) {
          ctx.fillStyle = `rgba(255,255,255,${flashAlpha})`;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          flashAlpha *= 0.82;
        }

        if (heroId === 'courier' && Math.random() < 0.22) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          let lx = Math.random() * canvas.width, ly = 0;
          ctx.moveTo(lx, ly);
          while (ly < canvas.height) { lx += (Math.random() - 0.5) * 70; ly += 45; ctx.lineTo(lx, ly); }
          ctx.stroke();
        }

        pts.forEach(p => {
          p.x += p.vx; p.y += p.vy;
          if (heroId === 'mechanic') p.vy += 0.25;
          if (p.y > canvas.height) { p.y = 0; if (heroId === 'mechanic') p.vy = -4 - Math.random() * 6; }
          if (p.y < 0) p.y = canvas.height;
          if (p.x > canvas.width) p.x = 0;
          if (p.x < 0) p.x = canvas.width;

          ctx.fillStyle = heroId === 'cybertron' ? `rgba(45,5,5,${p.a})` : glow;
          if (heroId === 'dragon') ctx.fillRect(p.x, p.y, 1.5, 18);
          else if (heroId === 'hacker') { ctx.font = '13px monospace'; ctx.fillText(Math.random() > 0.5 ? '1' : '0', p.x, p.y); }
          else { ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, Math.PI * 2); ctx.fill(); }
        });
        animId = requestAnimationFrame(renderFx);
      };
      renderFx();

      const step = (sc, reveal) => {
        const w = document.getElementById('ctSilWrap');
        const img = document.getElementById('ctSilImg');
        if (w) w.style.transform = `scale(${sc})`;
        if (reveal && img) img.style.filter = `brightness(${reveal}) contrast(1.4) drop-shadow(0 0 14px ${glow})`;
        if (heroId === 'dragon') flashAlpha = 0.75;
        overlay.classList.remove('ct-shake');
        void overlay.offsetWidth;
        overlay.classList.add('ct-shake');
        playFxTone(heroId === 'cybertron' ? 52 : 90, 0.3, 'sine', 0.22);
        if (navigator.vibrate) navigator.vibrate(90);
      };

      setTimeout(() => step(0.76, 0.08), 550);
      setTimeout(() => step(0.94, 0.18), 1400);
      setTimeout(() => {
        step(1.12, 0.35);
        const eyes = document.getElementById('ctSilEyes');
        if (eyes) eyes.style.opacity = '1';
        playFxTone(heroId === 'cybertron' ? 185 : 360, 0.6, 'sawtooth', 0.14);
        if (navigator.vibrate) navigator.vibrate([120, 50, 200]);
      }, 2250);

      setTimeout(() => {
        cancelAnimationFrame(animId);
        overlay.style.display = 'none';
        onDone();
      }, 3450);
    });
  };

  setTimeout(() => {
    const origInspect = window.ctInspect3D;
    if (typeof origInspect === 'function') {
      window.ctInspect3D = function(id, fromCase) {
        const showCard = () => {
          origInspect(id);
          const card = document.getElementById('ct3DCard');
          if (card) {
            card.classList.remove('ct-slam', 'ct-aura-cybertron', 'ct-aura-dragon', 'ct-aura-neko');
            void card.offsetWidth;
            card.classList.add('ct-slam');
            if (id === 'cybertron') card.classList.add('ct-aura-cybertron');
            if (id === 'dragon') card.classList.add('ct-aura-dragon');
            if (id === 'neko') card.classList.add('ct-aura-neko');
          }
        };
        if (fromCase && typeof window.ctPlayHeroCutscene === 'function') {
          window.ctPlayHeroCutscene(id, showCard);
        } else {
          showCard();
        }
      };
    }
  }, 400);
})();
