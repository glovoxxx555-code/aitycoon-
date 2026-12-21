/* === CYBER TYCOON: СТИЛЬНЫЕ УВЕДОМЛЕНИЯ В СТАЛЬНОМ МИНИМАЛИЗМЕ === */
(function() {
  const st = document.createElement('style');
  st.innerHTML = `
    #ctAlertBack {
      display:none; position:fixed; inset:0; background:rgba(6,9,16,0.78);
      backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px);
      z-index:20000; align-items:center; justify-content:center; padding:20px;
      font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    #ctAlertBox {
      width:100%; max-width:325px;
      background:linear-gradient(180deg, #161d2c 0%, #0d111a 100%);
      border:1px solid rgba(255,255,255,0.14);
      border-top:2px solid var(--a-col, #cbd5e1);
      border-radius:20px; padding:24px 20px 18px;
      text-align:center; color:#f8fafc; position:relative;
      box-shadow:0 24px 48px rgba(0,0,0,0.75);
      animation: ctSteelPop 0.28s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes ctSteelPop {
      0% { transform:scale(0.88) translateY(12px); opacity:0; }
      100% { transform:scale(1) translateY(0); opacity:1; }
    }
    #ctAlertIcon {
      width:50px; height:50px; margin:0 auto 14px; border-radius:14px;
      background:linear-gradient(145deg, #1e2638, #111622);
      border:1px solid rgba(255,255,255,0.1);
      display:flex; align-items:center; justify-content:center; font-size:24px;
    }
    #ctAlertTitle {
      font-size:13px; font-weight:800; letter-spacing:1.4px; text-transform:uppercase;
      color:var(--a-col, #e2e8f0); margin-bottom:8px;
    }
    #ctAlertText {
      font-size:13px; line-height:1.5; color:#cbd5e1; font-weight:600; margin-bottom:20px;
    }
    #ctAlertBtn {
      width:100%; padding:13px; border:1px solid rgba(255,255,255,0.12); border-radius:12px;
      font-family:inherit; font-size:12px; font-weight:800; letter-spacing:1.2px;
      text-transform:uppercase; cursor:pointer;
      background:var(--a-btn, linear-gradient(180deg, #334155, #1e293b));
      color:var(--a-btxt, #fff);
    }
    #ctAlertBtn:active { transform:scale(0.97); }
  `;
  document.head.appendChild(st);

  const modal = document.createElement('div');
  modal.id = 'ctAlertBack';
  modal.innerHTML = `
    <div id="ctAlertBox">
      <div id="ctAlertIcon">🛡️</div>
      <div id="ctAlertTitle">УВЕДОМЛЕНИЕ</div>
      <div id="ctAlertText"></div>
      <button id="ctAlertBtn">ПРОДОЛЖИТЬ</button>
    </div>
  `;
  document.body.appendChild(modal);

  const queue = [];
  let isOpen = false;

  function showNext() {
    if (isOpen || queue.length === 0) return;
    isOpen = true;
    const raw = String(queue.shift() || '');
    const box = document.getElementById('ctAlertBox');
    const iconEl = document.getElementById('ctAlertIcon');
    const titleEl = document.getElementById('ctAlertTitle');
    const textEl = document.getElementById('ctAlertText');

    let col = '#e2e8f0', btn = 'linear-gradient(180deg,#334155,#1e293b)', btxt = '#f8fafc', icon = '🛡️', title = 'УВЕДОМЛЕНИЕ';

    if (/🎉|ПОЗДРАВЛЯЕМ|ПОБЕД|ВЫИГР|ПОЛУЧЕН|АКТИВИРОВАНЫ|ВКЛЮЧЕНЫ|👑/i.test(raw)) {
      col = '#f59e0b'; btn = 'linear-gradient(180deg,#f59e0b,#d97706)'; btxt = '#090d16'; icon = '🏆'; title = 'НАГРАДА ПОЛУЧЕНА';
    } else if (/❌|ОШИБКА|НЕИЗВЕСТН|НЕ ХВАТАЕТ|НУЖНО|ПРОИГР|СБРОШЕН/i.test(raw)) {
      col = '#f87171'; btn = 'linear-gradient(180deg,#dc2626,#991b1b)'; btxt = '#fff'; icon = '⚠️'; title = 'ВНИМАНИЕ';
    } else if (/ЭНЕРГИ|РЕКЛАМ|🚫|📺/i.test(raw)) {
      col = '#94a3b8'; btn = 'linear-gradient(180deg,#475569,#334155)'; btxt = '#fff'; icon = '⚙️'; title = 'СТАТУС';
    }

    const cleanText = raw.replace(/^[🎉👑🔄🚫📺❌⚠️✅]+\s*/g, '');
    box.style.setProperty('--a-col', col);
    box.style.setProperty('--a-btn', btn);
    box.style.setProperty('--a-btxt', btxt);
    iconEl.innerText = icon;
    titleEl.innerText = title;
    textEl.innerText = cleanText;

    modal.style.display = 'flex';
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred(col === '#f87171' ? 'error' : 'success');
    }
  }

  const close = () => {
    modal.style.display = 'none';
    isOpen = false;
    setTimeout(showNext, 120);
  };

  document.getElementById('ctAlertBtn').onclick = close;
  modal.onclick = e => { if (e.target === modal) close(); };

  window.alert = function(msg) {
    queue.push(msg);
    showNext();
  };
    setTimeout(async () => {
    try {
      const uid = window.Telegram?.WebApp?.initDataUnsafe?.user?.id;
      if (uid && typeof sbFetch === 'function') {
        await sbFetch(`players?user_id=eq.${uid}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
          body: JSON.stringify({ last_seen: new Date().toISOString() })
        });
      }
    } catch (e) {}
  }, 2500);
  
})();
