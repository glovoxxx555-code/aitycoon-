/* === CYBER TYCOON: КЕЙС + РЕАЛИСТИЧНЫЕ ЧАСТИЦЫ И КИНЕМАТОГРАФИЧНЫЙ ВЫХОД ИЗ ТЕНИ === */
(function() {
  const RARITY_COLOR = {
    tramp: '#94a3b8', courier: '#38bdf8', mechanic: '#94a3b8',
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
    @keyframes ctCinematicZoom {
      0% { transform:scale(0.84); opacity:0; }
      30% { opacity:1; }
      100% { transform:scale(1.06); opacity:1; }
    }
    .ct-cinematic-wrap {
      position:relative; width:260px; height:365px; margin:0 auto;
      animation: ctCinematicZoom 3.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      -webkit-mask-image:radial-gradient(ellipse 47% 49% at 50% 50%, #000 58%, transparent 96%);
      mask-image:radial-gradient(ellipse 47% 49% at 50% 50%, #000 58%, transparent 96%);
    }
    .ct-slam { animation: ctSlamAnim 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    @keyframes ctSlamAnim {
      0% { transform:scale(2.2); opacity:0; filter:brightness(2.8); }
      70% { transform:scale(0.96); opacity:1; filter:brightness(1.25); }
      100% { transform:scale(1); opacity:1; filter:brightness(1); }
    }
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
        tramp: 'УЛИЧНЫЙ СКИТАЛЕЦ',
        courier: 'ПРИЗРАК НОЧНЫХ ТРАСС',
        mechanic: 'МАСТЕР ПЛАЗМЫ И СТАЛИ',
        robodog: 'ОХОТНИК ПЕРИМЕТРА',
        hacker: 'ВЗЛОМЩИК НЕЙРОСЕТЕЙ',
        neko: 'ХРАНИТЕЛЬНИЦА КИБЕР-ХРАМА',
        dragon: 'ВЛАДЫКА ГРОЗОВЫХ БАШЕН',
        cybertron: 'ТЁМНЫЙ ТИТАН БЕЗДНЫ'
      };

      // Точечная подсветка глаз ТОЛЬКО для Робо-Добермана и Кибертрона
      let specialEyesHtml = '';
      if (heroId === 'robodog') {
        specialEyesHtml = `<div id="ctHeroSpecialEyes" style="opacity:0;transition:opacity 0.4s;position:absolute;top:37%;left:54%;width:9px;height:9px;border-radius:50%;background:#ff1e1e;box-shadow:0 0 14px #ff0000, 0 0 28px #ff0000;"></div>`;
      } else if (heroId === 'cybertron') {
        specialEyesHtml = `<div id="ctHeroSpecialEyes" style="opacity:0;transition:opacity 0.4s;position:absolute;top:27%;left:0;right:0;display:flex;justify-content:center;gap:22px;">
          <div style="width:16px;height:4px;background:#ff1e1e;box-shadow:0 0 16px #ff0000, 0 0 32px #ff0000;transform:rotate(12deg);"></div>
          <div style="width:16px;height:4px;background:#ff1e1e;box-shadow:0 0 16px #ff0000, 0 0 32px #ff0000;transform:rotate(-12deg);"></div>
        </div>`;
      }

      overlay.style.background = '#000';
      stage.innerHTML = `
        <div class="ct-cinematic-wrap">
          <img id="ctRealArtImg" src="${imgFile}" style="width:100%;height:100%;object-fit:cover;filter:brightness(0.05) contrast(3.2) drop-shadow(0 0 18px ${glow});transition:filter 0.7s ease-out;">
          ${specialEyesHtml}
        </div>
        <div style="color:${glow};font-size:11px;letter-spacing:3px;margin-top:10px;font-weight:900;text-shadow:0 0 14px ${glow};">${labels[heroId] || ''}</div>
      `;

      // Реалистичные физические частицы под конкретную стихию
      const pts = Array.from({ length: heroId === 'cybertron' ? 35 : 55 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: heroId === 'neko' ? (Math.random() - 0.5) * 2.2 : (heroId === 'mechanic' ? (Math.random() - 0.5) * 5 : (Math.random() - 0.5) * 0.8),
        vy: heroId === 'dragon' ? 16 : (heroId === 'hacker' ? 6.5 : (heroId === 'neko' ? 1.6 + Math.random() : -0.9 - Math.random() * 1.4)),
        r: heroId === 'cybertron' ? 45 + Math.random() * 65 : 2 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.06,
        a: 0.14 + Math.random() * 0.22
      }));

      let animId, flashAlpha = 0;
      const renderFx = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (flashAlpha > 0.01) {
          ctx.fillStyle = `rgba(255,255,255,${flashAlpha})`;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          flashAlpha *= 0.82;
        }

        // Реалистичные молнии дрифта для Курьера
        if (heroId === 'courier' && Math.random() < 0.18) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
          ctx.lineWidth = 2;
          ctx.shadowBlur = 14;
          ctx.shadowColor = '#38bdf8';
          ctx.beginPath();
          let lx = Math.random() * canvas.width, ly = 0;
          ctx.moveTo(lx, ly);
          while (ly < canvas.height) { lx += (Math.random() - 0.5) * 65; ly += 42; ctx.lineTo(lx, ly); }
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        pts.forEach(p => {
          p.x += p.vx; p.y += p.vy; p.rot += p.vRot;
          if (heroId === 'mechanic') p.vy += 0.22;
          if (p.y > canvas.height + 60) { p.y = -30; if (heroId === 'mechanic') p.vy = -4 - Math.random() * 5; }
          if (p.y < -70) p.y = canvas.height + 40;
          if (p.x > canvas.width + 60) p.x = -40;
          if (p.x < -60) p.x = canvas.width + 40;

          if (heroId === 'cybertron') {
            // Объёмный клубящийся дым через радиальный градиент
            const grad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r);
            grad.addColorStop(0, `rgba(65, 10, 10, ${p.a})`);
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          } else if (heroId === 'neko') {
            // Реалистичные вращающиеся лепестки сакуры
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.scale(1, Math.sin(p.rot * 1.5) * 0.6 + 0.5);
            const pGrad = ctx.createLinearGradient(-6, -3, 6, 3);
            pGrad.addColorStop(0, '#fbcfe8');
            pGrad.addColorStop(1, '#f472b6');
            ctx.fillStyle = pGrad;
            ctx.beginPath();
            ctx.moveTo(0, -5);
            ctx.bezierCurveTo(6, -5, 8, 2, 0, 6);
            ctx.bezierCurveTo(-8, 2, -6, -5, 0, -5);
            ctx.fill();
            ctx.restore();
          } else if (heroId === 'dragon') {
            // Косые струи дождя
            ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 3, p.y + 18); ctx.stroke();
          } else if (heroId === 'hacker') {
            ctx.fillStyle = 'rgba(0, 240, 255, 0.55)';
            ctx.font = '12px monospace';
            ctx.fillText(Math.random() > 0.5 ? '1' : '0', p.x, p.y);
          } else {
            // Мягкие пылинки/искры со свечением
            const sGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 1.6);
            sGrad.addColorStop(0, glow);
            sGrad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = sGrad;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.6, 0, Math.PI * 2); ctx.fill();
          }
        });
        animId = requestAnimationFrame(renderFx);
      };
      renderFx();

      // Плавное проявление настоящего арта из темноты без дерганья
      setTimeout(() => {
        const img = document.getElementById('ctRealArtImg');
        if (img) img.style.filter = `brightness(0.18) contrast(2.4) drop-shadow(0 0 22px ${glow})`;
        if (heroId === 'dragon') flashAlpha = 0.65;
        playFxTone(heroId === 'cybertron' ? 52 : 95, 0.35, 'sine', 0.2);
      }, 650);

      setTimeout(() => {
        const img = document.getElementById('ctRealArtImg');
        const eyes = document.getElementById('ctHeroSpecialEyes');
        if (img) img.style.filter = `brightness(0.45) contrast(1.7) drop-shadow(0 0 26px ${glow})`;
        if (eyes) eyes.style.opacity = '1';
        if (heroId === 'dragon') flashAlpha = 0.85;
        playFxTone(heroId === 'cybertron' ? 175 : 320, 0.6, 'triangle', 0.14);
        if (navigator.vibrate) navigator.vibrate([80, 40, 140]);
      }, 1850);

      setTimeout(() => {
        const img = document.getElementById('ctRealArtImg');
        if (img) img.style.filter = `brightness(0.95) contrast(1.1) drop-shadow(0 0 30px ${glow})`;
        flashAlpha = 0.9;
        if (navigator.vibrate) navigator.vibrate(180);
      }, 2800);

      setTimeout(() => {
        cancelAnimationFrame(animId);
        overlay.style.display = 'none';
        onDone();
      }, 3650);
    });
  };
})();
