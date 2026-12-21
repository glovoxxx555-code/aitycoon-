/* === CYBER TYCOON: ЖИДКОЕ КОЛЬЦО КОМБО + ЭФФЕКТ ЗАТЕМНЕНИЯ ЭКРАНА === */
(function() {
  const st = document.createElement('style');
  st.innerHTML = `
    #ctBlackout {
      position:fixed; inset:0; background:rgba(2, 4, 10, 0.94);
      opacity:0; pointer-events:none; z-index:900;
      transition:opacity 0.45s ease-out;
    }
    #ctBlackout.active { opacity:1; }
    .ct-focus-item {
      position:relative !important; z-index:910 !important;
    }
    #ctLiquidRingWrap {
      position:absolute; inset:-18px; pointer-events:none; z-index:912;
      display:flex; align-items:center; justify-content:center;
    }
    #ctLiquidSvg {
      width:100%; height:100%; transform:rotate(-90deg);
      filter:drop-shadow(0 0 12px rgba(0, 240, 255, 0.85));
    }
    #ctLiquidCircle {
      fill:none; stroke:url(#ctWaterGrad); stroke-width:9;
      stroke-linecap:round; transition:stroke-dashoffset 0.12s linear;
    }
    @keyframes ctWaterPulse {
      0%, 100% { stroke-width:8.5; filter:drop-shadow(0 0 10px #00f0ff); }
      50% { stroke-width:11; filter:drop-shadow(0 0 22px #38bdf8); }
    }
    .ct-water-flowing { animation: ctWaterPulse 0.9s infinite ease-in-out; }
    #ctComboBadge {
      position:absolute; top:-34px; left:50%; transform:translateX(-50%);
      background:rgba(6, 12, 26, 0.9); border:1.5px solid #00f0ff;
      padding:4px 14px; border-radius:99px; font-size:13px; font-weight:900;
      color:#38bdf8; letter-spacing:1.2px; white-space:nowrap; z-index:915;
      box-shadow:0 0 18px rgba(0, 240, 255, 0.45);
      opacity:0; transition:opacity 0.25s, transform 0.15s, border-color 0.2s, color 0.2s;
      pointer-events:none;
    }
    #ctComboBadge.show { opacity:1; }
  `;
  document.head.appendChild(st);

  let charge = 0; // 0..100
  let lastTap = 0;
  let lastTier = 1;

  function getTier(val) {
    if (val >= 95) return { mult: 5, label: '🔥 OVERDRIVE ×5.0', col: '#ef4444' };
    if (val >= 70) return { mult: 3, label: '⚡ ПОТОК ×3.0', col: '#f59e0b' };
    if (val >= 45) return { mult: 2, label: '🌊 ВОЛНА ×2.0', col: '#00f0ff' };
    if (val >= 18) return { mult: 1.5, label: '💧 ЗАРЯД ×1.5', col: '#38bdf8' };
    return { mult: 1, label: '×1.0', col: '#38bdf8' };
  }

  window.addEventListener('DOMContentLoaded', () => {
    const coin = document.querySelector('#scr-mine .coin-inner, #scr-mine .coin, #coinBtn');
    const balEl = document.querySelector('#scr-mine .balance, #balance, [id*="bal"]');
    if (!coin) return;

    // Тёмный занавес для режима концентрации
    const blackout = document.createElement('div');
    blackout.id = 'ctBlackout';
    document.body.appendChild(blackout);

    const parent = coin.parentElement;
    if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';

    const R = 140;
    const C = 2 * Math.PI * R;

    const ringWrap = document.createElement('div');
    ringWrap.id = 'ctLiquidRingWrap';
    ringWrap.innerHTML = `
      <div id="ctComboBadge">💧 ЗАРЯД ×1.5</div>
      <svg id="ctLiquidSvg" viewBox="0 0 300 300">
        <defs>
          <linearGradient id="ctWaterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#00f0ff"/>
            <stop offset="50%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#0284c7"/>
          </linearGradient>
        </defs>
        <circle cx="150" cy="150" r="${R}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="9"/>
        <circle id="ctLiquidCircle" cx="150" cy="150" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C}"/>
      </svg>
    `;
    parent.appendChild(ringWrap);

    const circleEl = document.getElementById('ctLiquidCircle');
    const badgeEl = document.getElementById('ctComboBadge');

    document.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('#scr-mine .coin-inner, #scr-mine .coin, #coinBtn')) return;
      lastTap = Date.now();
      charge = Math.min(100, charge + 2.5);

      const tier = getTier(charge);
      if (tier.mult > 1 && typeof balance !== 'undefined') {
        const base = typeof tapPower !== 'undefined' ? tapPower : 1;
        const extra = Math.round(base * (tier.mult - 1));
        if (extra > 0) {
          balance += extra;
          if (typeof updateUI === 'function') updateUI();
        }
      }

      if (tier.mult > lastTier) {
        lastTier = tier.mult;
        badgeEl.style.transform = 'translateX(-50%) scale(1.25)';
        setTimeout(() => { badgeEl.style.transform = 'translateX(-50%) scale(1)'; }, 150);
        if (window.Telegram?.WebApp?.HapticFeedback) {
          window.Telegram.WebApp.HapticFeedback.impactOccurred(tier.mult >= 3 ? 'heavy' : 'medium');
        } else if (navigator.vibrate) {
          navigator.vibrate(tier.mult >= 3 ? 90 : 45);
        }
      } else if (tier.mult >= 2 && window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
      }
    });

    setInterval(() => {
      const idle = Date.now() - lastTap;
      if (idle > 950 && charge > 0) {
        charge = Math.max(0, charge - 4.0);
      }

      const tier = getTier(charge);
      if (tier.mult < lastTier) lastTier = tier.mult;

      // Заполнение круга голубой жидкостью
      const offset = C - (charge / 100) * C;
      circleEl.style.strokeDashoffset = offset;

      if (charge > 12) {
        // Выключаем свет вокруг монеты и подсвечиваем только героя + баланс
        blackout.classList.add('active');
        coin.classList.add('ct-focus-item');
        if (balEl) balEl.classList.add('ct-focus-item');
        circleEl.classList.add('ct-water-flowing');
        badgeEl.classList.add('show');
        badgeEl.innerText = tier.label;
        badgeEl.style.color = tier.col;
        badgeEl.style.borderColor = tier.col;
      } else {
        // Игрок остановился — плавно включаем свет обратно
        blackout.classList.remove('active');
        coin.classList.remove('ct-focus-item');
        if (balEl) balEl.classList.remove('ct-focus-item');
        circleEl.classList.remove('ct-water-flowing');
        badgeEl.classList.remove('show');
      }
    }, 90);
  });
})();
