/* === CYBER TYCOON: АНИМАЦИЯ КЕЙСА CS-STYLE + КАТ-СЦЕНЫ ВСЕХ 8 ГЕРОЕВ === */
(function() {
  const RARITY_COLOR = {
    tramp: '#94a3b8', courier: '#38bdf8', mechanic: '#94a3b8',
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
    .ct-case-wrap { position:relative; width:170px; height:145px; perspective:800px; }
    .ct-case-drop { animation: ctCaseDrop 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    @keyframes ctCaseDrop {
      0% { transform:translateY(-260px) scale(0.6); opacity:0; }
      75% { transform:translateY(10px) scale(1.05); opacity:1; }
      100% { transform:translateY(0) scale(1); opacity:1; }
    }
    .ct-case-shake { animation: ctCaseShake 0.14s infinite; }
    @keyframes ctCaseShake {
      0%,100% { transform:rotate(0deg) scale(1.03); }
      25% { transform:rotate(-4deg) translate(-3px, 2px); }
      75% { transform:rotate(4deg) translate(3px, -2px); }
    }
    .ct-case-lid {
      position:absolute; top:0; left:0; width:170px; height:46px;
      background:linear-gradient(180deg, #1e293b, #090d1a);
      border:2px solid #475569; border-bottom:3px solid var(--c-glow, #00f0ff);
      border-radius:14px 14px 4px 4px; transform-origin:top center;
      transition:transform 0.55s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s;
      z-index:3; display:flex; align-items:center; justify-content:center;
    }
    .ct-case-lid.open { transform:rotateX(125deg) translateY(-25px); opacity:0.2; }
    .ct-case-body {
      position:absolute; top:44px; left:4px; width:162px; height:96px;
      background:linear-gradient(180deg, #060913, #111827);
      border:2px solid #334155; border-top:none; border-radius:4px 4px 16px 16px;
      box-shadow:0 18px 45px rgba(0,0,0,0.95), 0 0 25px var(--c-glow, rgba(0,240,255,0.25));
      z-index:2; display:flex; align-items:center; justify-content:center;
      font-size:11px; font-weight:900; letter-spacing:2px; color:#64748b;
    }
    .ct-case-beam {
      position:absolute; top:38px; left:15px; width:140px; height:10px;
      background:var(--c-glow, #00f0ff); border-radius:50%;
      filter:blur(12px); opacity:0; transition:all 0.4s; z-index:1;
    }
    .ct-case-beam.flash { opacity:1; transform:scale(2.8, 16); }
    .ct-shake { animation: ctShakeAnim 0.25s ease-in-out; }
    @keyframes ctShakeAnim {
      0%,100% { transform:translate(0,0) scale(1); }
      25% { transform:translate(-6px,4px) scale(1.02); }
      50% { transform:translate(6px,-4px) scale(1.03); }
      75% { transform:translate(-4px,-3px) scale(1.01); }
    }
    .ct-slam { animation: ctSlamAnim 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    @keyframes ctSlamAnim {
      0% { transform:scale(2.4); opacity:0; filter:brightness(3); }
      70% { transform:scale(0.94); opacity:1; filter:brightness(1.4); }
      100% { transform:scale(1); opacity:1; filter:brightness(1); }
    }
    .ct-aura-cybertron { box-shadow:0 0 35px #ef4444, inset 0 0 25px rgba(239,68,68,0.6) !important; }
    .ct-aura-dragon { box-shadow:0 0 30px #e2e8f0, inset 0 0 20px rgba(56,189,248,0.5) !important; }
    .ct-aura-neko { box-shadow:0 0 30px #f472b6, inset 0 0 20px rgba(244,114,182,0.5) !important; }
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
          <div style="width:26px;height:10px;border-radius:4px;background:${glow};box-shadow:0 0 12px ${glow};"></div>
        </div>
        <div class="ct-case-body">CYBER CASE</div>
      </div>
      <div id="ctCaseHint" style="color:#94a3b8;font-size:11px;letter-spacing:2px;margin-top:18px;font-weight:800;">ВЗЛОМ ЗАМКА...</div>
    `;
    playFxTone(90, 0.35, 'sine', 0.2);

    setTimeout(() => {
      const box = document.getElementById('ctCaseBox');
      if (box) { box.classList.remove('ct-case-drop'); box.classList.add('ct-case-shake'); }
      playFxTone(150, 0.7, 'sawtooth', 0.06);
      if (navigator.vibrate) navigator.vibrate([60, 40, 60, 40, 90]);
    }, 450);

    setTimeout(() => {
      const box = document.getElementById('ctCaseBox');
      const lid = document.getElementById('ctCaseLid');
      const beam = document.getElementById('ctCaseBeam');
      if (box) box.classList.remove('ct-case-shake');
      if (lid) lid.classList.add('open');
      if (beam) beam.classList.add('flash');
      playFxTone(480, 0.5, 'triangle', 0.14);
      if (navigator.vibrate) navigator.vibrate(150);
    }, 1250);

    setTimeout(nextStep, 1850);
  }
  window.ctPlayHeroCutscene = function(heroId, onDone) {
    playCaseOpening(heroId, () => {
      const overlay = document.getElementById('ctFxOverlay');
      const stage = document.getElementById('ctFxStage');
      const canvas = document.getElementById('ctFxCanvas');
      const ctx = canvas.getContext('2d');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      stage.innerHTML = '';

      let particles = [];
      let animId;

      if (heroId === 'cybertron') {
        overlay.style.background = '#000';
        stage.innerHTML = `
          <div id="ctTitanSilhouette" style="width:180px;height:260px;margin:0 auto;border-radius:90px 90px 20px 20px;background:radial-gradient(circle at 50% 35%, #1a0505, #000 75%);border:2px solid rgba(239,68,68,0.45);box-shadow:0 0 40px rgba(239,68,68,0.3);position:relative;transform:scale(0.65);transition:transform 0.35s ease-out;">
            <div id="ctTitanEyes" style="opacity:0;transition:opacity 0.25s;position:absolute;top:58px;left:0;right:0;display:flex;justify-content:center;gap:28px;">
              <div style="width:22px;height:6px;background:#ff1e1e;box-shadow:0 0 18px #ff0000, 0 0 35px #ff0000;transform:rotate(14deg);"></div>
              <div style="width:22px;height:6px;background:#ff1e1e;box-shadow:0 0 18px #ff0000, 0 0 35px #ff0000;transform:rotate(-14deg);"></div>
            </div>
          </div>
          <div style="color:#ef4444;font-size:11px;letter-spacing:3px;margin-top:16px;font-weight:900;">ОБНАРУЖЕНА АНОМАЛИЯ...</div>
        `;

        for (let i = 0; i < 45; i++) {
          particles.push({
            x: canvas.width / 2 + (Math.random() - 0.5) * 220,
            y: canvas.height / 2 + 80 + Math.random() * 80,
            r: 18 + Math.random() * 35,
            vy: -0.8 - Math.random() * 1.5,
            vx: (Math.random() - 0.5) * 1.2,
            a: 0.25 + Math.random() * 0.25
          });
        }

        const drawSmoke = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          particles.forEach(p => {
            p.x += p.vx; p.y += p.vy;
            if (p.y < canvas.height * 0.2) p.y = canvas.height * 0.7;
            ctx.beginPath();
            ctx.fillStyle = `rgba(30, 5, 5, ${p.a})`;
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          });
          animId = requestAnimationFrame(drawSmoke);
        };
        drawSmoke();

        const step = (sc) => {
          const sil = document.getElementById('ctTitanSilhouette');
          if (sil) sil.style.transform = `scale(${sc})`;
          overlay.classList.remove('ct-shake');
          void overlay.offsetWidth;
          overlay.classList.add('ct-shake');
          playFxTone(55, 0.3, 'sine', 0.25);
          if (navigator.vibrate) navigator.vibrate(90);
        };

        setTimeout(() => step(0.82), 400);
        setTimeout(() => step(1.02), 950);
        setTimeout(() => {
          step(1.2);
          const eyes = document.getElementById('ctTitanEyes');
          if (eyes) eyes.style.opacity = '1';
          playFxTone(190, 0.6, 'sawtooth', 0.14);
          if (navigator.vibrate) navigator.vibrate([120, 50, 200]);
        }, 1500);
        setTimeout(() => {
          cancelAnimationFrame(animId);
          overlay.style.display = 'none';
          onDone();
        }, 2350);
        return;
      }

      const themes = {
        dragon: { c: '#e2e8f0', txt: '⚡ ГРОЗОВОЙ РАЗРЯД...', mode: 'rain' },
        neko: { c: '#f472b6', txt: '🌸 ПРОБУЖДЕНИЕ ДУХА...', mode: 'petals' },
        courier: { c: '#38bdf8', txt: '⚡ ВЫСОКОЕ НАПРЯЖЕНИЕ...', mode: 'sparks' },
        hacker: { c: '#00f0ff', txt: '💻 ВЗЛОМ СИСТЕМЫ...', mode: 'matrix' },
        robodog: { c: '#3b82f6', txt: '🎯 ЦЕЛЬ ЗАХВАЧЕНА...', mode: 'laser' },
        mechanic: { c: '#f59e0b', txt: '🔥 ПЛАЗМЕННАЯ СВАРКА...', mode: 'sparks' },
        tramp: { c: '#94a3b8', txt: '📡 СКАНИРОВАНИЕ...', mode: 'sparks' }
      };
      const th = themes[heroId] || themes.tramp;
      overlay.style.background = 'radial-gradient(circle, #0f172a 0%, #02040a 100%)';
      stage.innerHTML = `<div style="color:${th.c};font-size:13px;font-weight:900;letter-spacing:2px;text-shadow:0 0 15px ${th.c};">${th.txt}</div>`;
      playFxTone(320, 0.45, 'triangle', 0.1);

      for (let i = 0; i < 55; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: th.mode === 'petals' ? (Math.random() - 0.5) * 3 : 0,
          vy: th.mode === 'rain' ? 14 : (th.mode === 'matrix' ? 8 : (Math.random() - 0.5) * 10),
          sz: 2 + Math.random() * 4
        });
      }

      const drawTheme = () => {
        ctx.fillStyle = 'rgba(2, 4, 10, 0.25)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = th.c;
        particles.forEach(p => {
          p.x += p.vx; p.y += p.vy;
          if (p.y > canvas.height) p.y = 0;
          if (p.x > canvas.width) p.x = 0;
          if (th.mode === 'rain') ctx.fillRect(p.x, p.y, 1.5, 18);
          else if (th.mode === 'matrix') { ctx.font = '12px monospace'; ctx.fillText(Math.random() > 0.5 ? '1' : '0', p.x, p.y); }
          else { ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, Math.PI * 2); ctx.fill(); }
        });
        animId = requestAnimationFrame(drawTheme);
      };
      drawTheme();

      setTimeout(() => {
        cancelAnimationFrame(animId);
        overlay.style.display = 'none';
        onDone();
      }, 1150);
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
