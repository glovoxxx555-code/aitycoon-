/* === CYBER TYCOON: ЖИДКОЕ КОЛЬЦО КОМБО + ЭФФЕКТ ЗАТЕМНЕНИЯ (ТОЧНАЯ ПРИВЯЗКА) === */
(function() {
  const st = document.createElement('style');
  st.innerHTML = `
    #ctBlackout {
      position:fixed; inset:0; background:rgba(2, 4, 10, 0.94);
      opacity:0; pointer-events:none; z-index:9500;
      transition:opacity 0.4s ease-out;
    }
    #ctBlackout.active { opacity:1; }
    .ct-focus-top {
      position:relative !important; z-index:9510 !important;
    }
    #ctLiquidOverlay {
      position:fixed; pointer-events:none; z-index:9515;
      display:flex; align-items:center; justify-content:center;
      opacity:0; transition:opacity 0.25s;
    }
    #ctLiquidOverlay.show { opacity:1; }
    #ctLiquidSvg {
      width:100%; height:100%; transform:rotate(-90deg);
      filter:drop-shadow(0 0 14px rgba(0, 240, 255, 0.9));
    }
    #ctLiquidCircle {
      fill:none; stroke:url(#ctWaterGrad); stroke-width:10;
      stroke-linecap:round; transition:stroke-dashoffset 0.1s linear;
    }
    #ctComboBadge {
      position:absolute; top:-36px; left:50%; transform:translateX(-50%);
      background:rgba(6, 12, 26, 0.95); border:1.5px solid #00f0ff;
      padding:4px 14px; border-radius:99px; font-size:13px; font-weight:900;
      color:#38bdf8; letter-spacing:1.2px; white-space:nowrap;
      box-shadow:0 0 18px rgba(0, 240, 255, 0.5);
    }
  `;
  document.head.appendChild(st);

  let charge = 0;
  let lastTap = 0;
  let lastTier = 1;

  function getTier(val) {
    if (val >= 95) return { mult: 5, label: '🔥 OVERDRIVE ×5.0', col: '#ef4444' };
    if (val >= 70) return { mult: 3, label: '⚡ ПОТОК ×3.0', col: '#f59e0b' };
    if (val >= 45) return { mult: 2, label: '🌊 ВОЛНА ×2.0', col: '#00f0ff' };
    if (val >= 15) return { mult: 1.5, label: '💧 ЗАРЯД ×1.5', col: '#38bdf8' };
    return { mult: 1, label: '×1.0', col: '#38bdf8' };
  }

  function findCoinEl() {
    return document.querySelector('#scr-mine .coin-inner, #scr-mine .coin, #coinBtn, #scr-mine [onclick*="tap"], #scr-mine img[src*="hero_"]');
  }

  function initCombo() {
    if (document.getElementById('ctBlackout')) return;

    const blackout = document.createElement('div');
    blackout.id = 'ctBlackout';
    document.body.appendChild(blackout);

    const R = 140;
    const C = 2 * Math.PI * R;

    const overlay = document.createElement('div');
    overlay.id = 'ctLiquidOverlay';
    overlay.innerHTML = `
      <div id="ctComboBadge">💧 ЗАРЯД ×1.5</div>
      <svg id="ctLiquidSvg" viewBox="0 0 300 300">
        <defs>
          <linearGradient id="ctWaterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#00f0ff"/>
            <stop offset="50%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#0284c7"/>
          </linearGradient>
        </defs>
        <circle cx="150" cy="150" r="${R}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10"/>
        <circle id="ctLiquidCircle" cx="150" cy="150" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C}"/>
      </svg>
    `;
    document.body.appendChild(overlay);

    const circleEl = document.getElementById('ctLiquidCircle');
    const badgeEl = document.getElementById('ctComboBadge');

    document.addEventListener('pointerdown', (e) => {
      const mine = document.getElementById('scr-mine');
      if (!mine || mine.style.display === 'none') return;
      if (e.target.closest('button, .ct-pill, .ct-modal, .nav, [class*="nav"]')) return;

      lastTap = Date.now();
      charge = Math.min(100, charge + 0.62);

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
        if (window.Telegram?.WebApp?.HapticFeedback) {
          window.Telegram.WebApp.HapticFeedback.impactOccurred(tier.mult >= 3 ? 'heavy' : 'medium');
        } else if (navigator.vibrate) {
          navigator.vibrate(tier.mult >= 3 ? 90 : 45);
        }
      }
    });

    setInterval(() => {
      const idle = Date.now() - lastTap;
      if (idle > 550 && charge > 0) charge = Math.max(0, charge - 1.4);

      const tier = getTier(charge);
      if (tier.mult < lastTier) lastTier = tier.mult;

      const offset = C - (charge / 100) * C;
      circleEl.style.strokeDashoffset = offset;

      const coin = findCoinEl();
      const balEl = document.querySelector('#scr-mine .balance, #balance, [id*="bal"]');

      if (charge > 6 && coin) {
        const r = coin.getBoundingClientRect();
        const pad = 18;
        overlay.style.left = `${r.left - pad}px`;
        overlay.style.top = `${r.top - pad}px`;
        overlay.style.width = `${r.width + pad * 2}px`;
        overlay.style.height = `${r.height + pad * 2}px`;

        blackout.classList.add('active');
        overlay.classList.add('show');
        coin.classList.add('ct-focus-top');
        if (balEl) balEl.classList.add('ct-focus-top');

        badgeEl.innerText = tier.label;
        badgeEl.style.color = tier.col;
        badgeEl.style.borderColor = tier.col;
      } else {
        blackout.classList.remove('active');
        overlay.classList.remove('show');
        if (coin) coin.classList.remove('ct-focus-top');
        if (balEl) balEl.classList.remove('ct-focus-top');
      }
    }, 80);
  }

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', initCombo);
  else initCombo();
})();
