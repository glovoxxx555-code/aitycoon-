/* === CYBER TYCOON: КЕЙС + 8 ПОДВИЖНЫХ СИЛУЭТОВ ПЕРСОНАЖЕЙ (6 СЕК) === */
(function() {
  const RARITY_COLOR = {
    tramp: '#94a3b8', courier: '#38bdf8', mechanic: '#f59e0b',
    robodog: '#3b82f6', hacker: '#00f0ff',
    neko: '#f472b6', dragon: '#e2e8f0', cybertron: '#ef4444'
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
    @keyframes ctWalkBob { 0%,100% { transform:translateY(0) rotate(-1.5deg); } 50% { transform:translateY(-8px) rotate(1.5deg); } }
    @keyframes ctLegL { 0%,100% { transform:rotate(-22deg); } 50% { transform:rotate(22deg); } }
    @keyframes ctLegR { 0%,100% { transform:rotate(22deg); } 50% { transform:rotate(-22deg); } }
    @keyframes ctWingFlap { 0%,100% { transform:scaleX(1) skewY(0deg); } 50% { transform:scaleX(0.65) skewY(-12deg); } }
    @keyframes ctBikeRide { 0% { transform:translateX(-160px) scale(0.55) skewX(-10deg); opacity:0; } 70% { transform:translateX(12px) scale(1.05) skewX(4deg); opacity:1; } 100% { transform:translateX(0) scale(1.1) skewX(0deg); opacity:1; } }
    .ct-walk-body { animation: ctWalkBob 0.55s infinite ease-in-out; }
    .ct-leg-l { transform-origin: 100px 155px; animation: ctLegL 0.55s infinite ease-in-out; }
    .ct-leg-r { transform-origin: 100px 155px; animation: ctLegR 0.55s infinite ease-in-out; }
    .ct-wing { transform-origin: 100px 110px; animation: ctWingFlap 0.65s infinite ease-in-out; }
    .ct-bike-anim { animation: ctBikeRide 2.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .ct-slam { animation: ctSlamAnim 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    @keyframes ctSlamAnim {
      0% { transform:scale(2.4); opacity:0; filter:brightness(3.5); }
      70% { transform:scale(0.94); opacity:1; filter:brightness(1.4); }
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

  function getAnimatedSilhouette(id, glow) {
    const f = `drop-shadow(0 0 10px ${glow})`;
    if (id === 'mechanic') {
      return `<svg viewBox="0 0 200 260" width="220" height="270" class="ct-walk-body" style="filter:${f}">
        <g fill="#070a12" stroke="${glow}" stroke-width="2.2">
          <rect x="88" y="152" width="11" height="72" rx="5" class="ct-leg-l"/>
          <rect x="103" y="152" width="11" height="72" rx="5" class="ct-leg-r"/>
          <path d="M76 82 L124 82 L118 156 L82 156 Z" rx="8"/>
          <circle cx="100" cy="54" r="18"/>
          <rect x="84" y="42" width="32" height="9" rx="3" fill="#070a12"/>
          <path d="M118 92 L152 44 L162 50 L126 104 Z"/>
          <path d="M148 30 C162 22, 178 34, 170 48 L158 42 L152 48 L142 40 Z"/>
        </g>
        <g id="ctHeroGlowEyes" style="opacity:0;transition:opacity 0.3s">
          <rect x="87" y="44" width="11" height="5" rx="2" fill="${glow}"/>
          <rect x="102" y="44" width="11" height="5" rx="2" fill="${glow}"/>
        </g>
      </svg>`;
    }
    if (id === 'robodog') {
      return `<svg viewBox="0 0 240 200" width="240" height="200" class="ct-walk-body" style="filter:${f}">
        <g fill="#070a12" stroke="${glow}" stroke-width="2.2">
          <path d="M65 115 L55 168 L67 168 L78 122 Z" class="ct-leg-l"/>
          <path d="M145 115 L138 168 L150 168 L158 118 Z" class="ct-leg-r"/>
          <path d="M52 95 L155 82 L175 56 L205 64 L198 82 L172 86 L160 120 L62 122 L32 102 Z"/>
          <polygon points="168,58 164,34 178,52"/>
          <polygon points="178,56 178,32 188,54"/>
        </g>
        <circle id="ctHeroGlowEyes" cx="192" cy="65" r="4.5" fill="#ff1e1e" style="opacity:0;transition:opacity 0.25s;filter:drop-shadow(0 0 10px #ff0000)"/>
      </svg>`;
    }
    if (id === 'courier') {
      return `<svg viewBox="0 0 260 200" width="260" height="200" class="ct-bike-anim" style="filter:${f}">
        <g fill="#070a12" stroke="${glow}" stroke-width="2.4">
          <circle cx="58" cy="145" r="28"/><circle cx="58" cy="145" r="14" fill="none"/>
          <circle cx="198" cy="145" r="28"/><circle cx="198" cy="145" r="14" fill="none"/>
          <path d="M58 145 L112 102 L175 105 L198 145 L138 145 Z"/>
          <path d="M95 104 L115 62 L148 75 L135 106 Z"/>
          <rect x="78" y="64" width="18" height="32" rx="5"/>
          <circle cx="136" cy="46" r="16"/>
        </g>
        <path id="ctHeroGlowEyes" d="M138 42 L152 45 L140 50 Z" fill="${glow}" style="opacity:0;transition:opacity 0.25s"/>
      </svg>`;
    }
    if (id === 'dragon') {
      return `<svg viewBox="0 0 260 230" width="250" height="230" class="ct-walk-body" style="filter:${f}">
        <g fill="#070a12" stroke="${glow}" stroke-width="2.2">
          <path d="M115 105 L25 45 L55 115 L15 130 L95 140 Z" class="ct-wing"/>
          <path d="M145 105 L235 45 L205 115 L245 130 L165 140 Z" class="ct-wing"/>
          <path d="M115 195 L110 110 L122 58 L146 66 L136 80 L145 110 L142 195 Z"/>
          <polygon points="122,58 112,36 128,54"/>
        </g>
        <g id="ctHeroGlowEyes" style="opacity:0;transition:opacity 0.25s">
          <circle cx="136" cy="65" r="3.5" fill="#38bdf8"/>
          <polygon points="128,118 136,132 128,146 120,132" fill="#38bdf8"/>
        </g>
      </svg>`;
    }
    if (id === 'neko') {
      return `<svg viewBox="0 0 200 260" width="220" height="260" class="ct-walk-body" style="filter:${f}">
        <g fill="#070a12" stroke="${glow}" stroke-width="2.2">
          <path d="M72 225 L82 95 L118 95 L128 225 Z"/>
          <path d="M82 102 L54 155 L74 162 L85 120 Z"/>
          <path d="M118 102 L146 155 L126 162 L115 120 Z"/>
          <circle cx="100" cy="62" r="20"/>
          <polygon points="82,48 76,24 94,42"/>
          <polygon points="118,48 124,24 106,42"/>
        </g>
        <g id="ctHeroGlowEyes" style="opacity:0;transition:opacity 0.3s" stroke="${glow}" stroke-width="2.5" fill="none">
          <path d="M88 62 Q93 56 98 62"/><path d="M102 62 Q107 56 112 62"/>
        </g>
      </svg>`;
    }
    if (id === 'cybertron') {
      return `<svg viewBox="0 0 220 270" width="235" height="275" class="ct-walk-body" style="filter:${f}">
        <g fill="#050508" stroke="${glow}" stroke-width="2.4">
          <path d="M78 160 L68 245 L88 245 L96 165 Z" class="ct-leg-l"/>
          <path d="M124 160 L134 245 L114 245 L106 165 Z" class="ct-leg-r"/>
          <polygon points="56,78 164,78 144,165 76,165"/>
          <polygon points="42,74 72,64 64,148 40,140"/>
          <polygon points="178,74 148,64 156,148 180,140"/>
          <polygon points="88,36 132,36 126,74 94,74"/>
          <polygon points="88,38 82,18 96,36"/><polygon points="132,38 138,18 124,36"/>
        </g>
        <g id="ctHeroGlowEyes" style="opacity:0;transition:opacity 0.25s">
          <polygon points="94,50 107,54 95,57" fill="#ff1e1e" style="filter:drop-shadow(0 0 12px #ff0000)"/>
          <polygon points="126,50 113,54 125,57" fill="#ff1e1e" style="filter:drop-shadow(0 0 12px #ff0000)"/>
        </g>
      </svg>`;
    }
    return `<svg viewBox="0 0 200 260" width="220" height="260" class="ct-walk-body" style="filter:${f}">
      <g fill="#070a12" stroke="${glow}" stroke-width="2.2">
        <rect x="86" y="155" width="11" height="72" rx="5" class="ct-leg-l"/>
        <rect x="103" y="155" width="11" height="72" rx="5" class="ct-leg-r"/>
        <path d="M68 85 L100 40 L132 85 L142 185 L58 185 Z"/>
      </g>
      <g id="ctHeroGlowEyes" style="opacity:0;transition:opacity 0.3s">
        <rect x="89" y="64" width="22" height="5" rx="2" fill="${glow}"/>
      </g>
    </svg>`;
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
        <div id="ctSilApproach" style="transform:scale(0.58);transition:transform 0.45s ease-out;">
          ${getAnimatedSilhouette(heroId, glow)}
        </div>
        <div style="color:${glow};font-size:11px;letter-spacing:2.5px;margin-top:12px;font-weight:900;text-shadow:0 0 12px ${glow};">${labels[heroId] || 'ПРОБУЖДЕНИЕ...'}</div>
      `;

      const pts = Array.from({ length: 65 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: heroId === 'neko' ? (Math.random() - 0.5) * 3.5 : (heroId === 'mechanic' ? (Math.random() - 0.5) * 7 : (Math.random() - 0.5) * 1.5),
        vy: heroId === 'dragon' ? 16 : (heroId === 'hacker' ? 8 : (heroId === 'neko' ? 2.5 : -1.5 - Math.random() * 2)),
        sz: heroId === 'cybertron' ? 24 + Math.random() * 32 : 2 + Math.random() * 4,
        a: 0.28 + Math.random() * 0.4
      }));

      let animId, flashAlpha = 0;
      const renderFx = () => {
        ctx.fillStyle = heroId === 'hacker' ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.34)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (flashAlpha > 0.01) {
          ctx.fillStyle = `rgba(255,255,255,${flashAlpha})`;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          flashAlpha *= 0.82;
        }

        if (heroId === 'courier' && Math.random() < 0.25) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          let lx = Math.random() * canvas.width, ly = 0;
          ctx.moveTo(lx, ly);
          while (ly < canvas.height) { lx += (Math.random() - 0.5) * 75; ly += 45; ctx.lineTo(lx, ly); }
          ctx.stroke();
        }

        pts.forEach(p => {
          p.x += p.vx; p.y += p.vy;
          if (heroId === 'mechanic') p.vy += 0.28;
          if (p.y > canvas.height) { p.y = 0; if (heroId === 'mechanic') p.vy = -5 - Math.random() * 6; }
          if (p.y < 0) p.y = canvas.height;
          if (p.x > canvas.width) p.x = 0;
          if (p.x < 0) p.x = canvas.width;

          ctx.fillStyle = heroId === 'cybertron' ? `rgba(55,5,5,${p.a})` : glow;
          if (heroId === 'dragon') ctx.fillRect(p.x, p.y, 1.5, 18);
          else if (heroId === 'hacker') { ctx.font = '13px monospace'; ctx.fillText(Math.random() > 0.5 ? '1' : '0', p.x, p.y); }
          else { ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, Math.PI * 2); ctx.fill(); }
        });
        animId = requestAnimationFrame(renderFx);
      };
      renderFx();

      const step = (sc) => {
        const w = document.getElementById('ctSilApproach');
        if (w && heroId !== 'courier') w.style.transform = `scale(${sc})`;
        if (heroId === 'dragon') flashAlpha = 0.8;
        playFxTone(heroId === 'cybertron' ? 50 : 90, 0.28, 'sine', 0.22);
        if (navigator.vibrate) navigator.vibrate(85);
      };

      setTimeout(() => step(0.75), 550);
      setTimeout(() => step(0.95), 1450);
      setTimeout(() => {
        step(1.15);
        flashAlpha = 0.95;
        const eyes = document.getElementById('ctHeroGlowEyes');
        if (eyes) eyes.style.opacity = '1';
        playFxTone(heroId === 'cybertron' ? 185 : 380, 0.6, 'sawtooth', 0.14);
        if (navigator.vibrate) navigator.vibrate([120, 50, 200]);
      }, 2350);

      setTimeout(() => {
        cancelAnimationFrame(animId);
        overlay.style.display = 'none';
        onDone();
      }, 3650);
    });
  };
})();
