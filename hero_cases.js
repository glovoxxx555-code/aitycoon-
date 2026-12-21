/* === CYBER TYCOON: КЕЙСЫ, 3D-КАРТЫ, VIP ($10/30д), БОТ ($3/7д) И ТИТУЛЫ В ТОП-100 === */
(function() {
  const HEROES = [
    { id: 'tramp', img: 'hero_tramp.png', name: 'БРОДЯГА', tag: '🏚️ Скиталец', sub: 'Уличный скиталец', rarity: 'ОБЫЧНЫЙ', need: 5, color: '#94a3b8', tapAdd: 0, mult: 1.0 },
    { id: 'courier', img: 'hero_courier.png', name: 'КИБЕР-КУРЬЕР', tag: '🏍️ Призрак трасс', sub: 'Призрак ночных трасс', rarity: 'ОБЫЧНЫЙ', need: 5, color: '#38bdf8', tapAdd: 1, mult: 1.1 },
    { id: 'mechanic', img: 'hero_mechanic.png', name: 'МЕХАНИК', tag: '🔧 Мастер стали', sub: 'Мастер плазмы и стали', rarity: 'ОБЫЧНЫЙ', need: 5, color: '#94a3b8', tapAdd: 1, mult: 1.15 },
    { id: 'robodog', img: 'hero_robodog.png', name: 'РОБО-ДОБЕРМАН', tag: '🐕 Кибер-Пёс', sub: 'Охотник периметра', rarity: 'РЕДКИЙ', need: 10, color: '#3b82f6', tapAdd: 2, mult: 1.25 },
    { id: 'hacker', img: 'hero_hacker.png', name: 'НЕОН-ХАКЕР', tag: '💻 Взломщик', sub: 'Взломщик нейросетей', rarity: 'РЕДКИЙ', need: 10, color: '#00f0ff', tapAdd: 3, mult: 1.3 },
    { id: 'neko', img: 'hero_neko.png', name: 'НЕКО-МИКО', tag: '🐱 Неко-Мико', sub: 'Хранительница кибер-храма', rarity: 'ЭПИК', need: 30, color: '#f472b6', tapAdd: 5, mult: 1.5 },
    { id: 'dragon', img: 'hero_dragon.png', name: 'ХРОМ-ДРАКОН', tag: '🐉 Хром-Дракон', sub: 'Владыка грозовых башен', rarity: 'ЭПИК', need: 30, color: '#e2e8f0', tapAdd: 7, mult: 1.75 },
    { id: 'cybertron', img: 'hero_cybertron.png', name: 'КИБЕРТРОН', tag: '😈 КИБЕРТРОН', sub: 'Тёмный титан бездны', rarity: 'ЛЕГЕНДА', need: 50, color: '#ef4444', tapAdd: 15, mult: 2.0 }
  ];

  let shards = JSON.parse(localStorage.getItem('ct_shards') || '{"tramp":5}');
  if ((shards.tramp || 0) < 5) shards.tramp = 5;
  let active = localStorage.getItem('ct_active_hero') || 'tramp';
  let vipUntil = Number(localStorage.getItem('ct_vip_until') || 0);
  let botPaidUntil = Number(localStorage.getItem('ct_paid_bot_until') || 0);

  const isVipNow = () => Date.now() < vipUntil;
  const isUnlocked = h => (shards[h.id] || 0) >= h.need;
  const unlockedCount = () => HEROES.filter(isUnlocked).length;

  async function syncProfileToDB() {
    try {
      const uid = window.Telegram?.WebApp?.initDataUnsafe?.user?.id;
      if (!uid || typeof sbFetch !== 'function') return;
      await sbFetch(`players?user_id=eq.${uid}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        body: JSON.stringify({ skin: active, is_vip: isVipNow() })
      });
    } catch (e) {}
  }

  function initCasesUI() {
    const st = document.createElement('style');
    st.innerHTML = `
      .ct-bar{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}
      .ct-pill{background:linear-gradient(135deg,rgba(0,240,255,.15),rgba(168,85,247,.2));border:1px solid rgba(0,240,255,.4);border-radius:12px;padding:8px 4px;color:#fff;font-size:11px;font-weight:800;text-align:center;cursor:pointer}
      .ct-pill.vip{background:linear-gradient(135deg,rgba(239,68,68,.25),rgba(245,158,11,.25));border-color:#f59e0b;color:#fde68a}
      .ct-modal{display:none;position:fixed;inset:0;background:rgba(4,7,17,.95);z-index:9999;align-items:center;justify-content:center;padding:12px}
      .ct-box{background:#0b1021;border:1.5px solid #00f0ff;border-radius:18px;width:100%;max-width:390px;padding:14px;max-height:88vh;overflow-y:auto;color:#fff}
      .ct-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
      .ct-mini{position:relative;height:190px;border-radius:14px;overflow:hidden;border:2px solid #334155;cursor:pointer;background:#060913}
      .ct-mini img{width:100%;height:100%;object-fit:cover;display:block}
      .ct-mini-cap{position:absolute;inset:auto 0 0 0;background:linear-gradient(to top,rgba(5,8,18,.98) 62%,transparent);padding:26px 6px 6px;text-align:center}
      .ct-pbar{height:5px;background:rgba(255,255,255,.15);border-radius:4px;overflow:hidden;margin-top:4px}
      .ct-pfill{height:100%;transition:width .3s}
      .ct-btn{width:100%;padding:11px;border-radius:11px;border:none;font-weight:800;font-size:13px;cursor:pointer;margin-top:8px}
    `;
    document.head.appendChild(st);

    const mine = document.getElementById('scr-mine');
    if (mine) {
      const bar = document.createElement('div');
      bar.className = 'ct-bar';
      bar.innerHTML = `
        <div class="ct-pill" onclick="window.ctOpenHeroes()">🎭 3D Карты (<span id="ctHeroCnt">${unlockedCount()}</span>/8)</div>
        <div class="ct-pill" onclick="window.ctOpenWheel()">🎡 Рулетка</div>
        <div class="ct-pill vip" onclick="window.ctOpenVip()">👑 VIP / Stars</div>
      `;
      mine.insertBefore(bar, mine.children[1] || mine.firstChild);
    }

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div id="ctModalHeroes" class="ct-modal"><div class="ct-box">
        <div style="display:flex;justify-content:space-between;align-items:center;"><b>🎭 3D-Герои и Кейсы</b><span onclick="this.closest('.ct-modal').style.display='none'" style="font-size:20px;cursor:pointer;">✕</span></div>
        <button class="ct-btn" style="background:linear-gradient(90deg,#a855f7,#ec4899);color:#fff;" onclick="window.ctRollPack()">📦 Открыть Кибер-Кейс (🎬 +1 фрагмент)</button>
        <div style="font-size:10px;color:#94a3b8;text-align:center;margin-top:5px;">Шансы: <span style="color:#cbd5e1;">Обычный 60%</span> • <span style="color:#38bdf8;">Редкий 27%</span> • <span style="color:#f472b6;">Эпик 11%</span> • <span style="color:#ef4444;font-weight:800;">Легенда 2%</span></div>
        <div id="ctHeroesList" class="ct-grid"></div>
      </div></div>

      <div id="ct3DModal" class="ct-modal"><div style="text-align:center;width:100%;max-width:310px;perspective:1000px;">
        <div style="color:#94a3b8;font-size:11px;margin-bottom:8px;">👆 Поводи пальцем по карте для 3D-вращения</div>
        <div id="ct3DCard" style="width:265px;height:395px;margin:0 auto;border-radius:20px;border:3px solid #00f0ff;position:relative;overflow:hidden;transform-style:preserve-3d;transition:transform .1s ease-out;background:#050812;touch-action:none;">
          <img id="ct3DImg" src="" style="width:100%;height:100%;object-fit:cover;display:block;">
          <div id="ct3DGlare" style="position:absolute;inset:0;pointer-events:none;mix-blend-mode:overlay;"></div>
          <div id="ct3DRarity" style="position:absolute;top:10px;left:10px;padding:3px 9px;border-radius:8px;background:rgba(5,8,18,.88);font-size:10px;font-weight:900;letter-spacing:1px;border:1px solid currentColor;"></div>
          <div id="ct3DShardsBadge" style="position:absolute;top:10px;right:10px;padding:3px 8px;border-radius:8px;background:rgba(5,8,18,.88);font-size:10px;font-weight:900;color:#fff;"></div>
          <div style="position:absolute;inset:auto 0 0 0;background:linear-gradient(to top,rgba(4,7,17,.98) 64%,transparent);padding:38px 12px 14px;text-align:center;">
            <div id="ct3DName" style="font-size:20px;font-weight:900;letter-spacing:1.5px;color:#fff;text-shadow:0 0 12px rgba(0,240,255,.7);"></div>
            <div id="ct3DSub" style="font-size:11px;color:#cbd5e1;margin-top:2px;"></div>
            <div id="ct3DBonus" style="font-size:12px;font-weight:800;margin-top:5px;"></div>
          </div>
        </div>
        <button id="ct3DBtn" class="ct-btn" style="max-width:265px;background:linear-gradient(90deg,#00f0ff,#3b82f6);color:#000;margin-top:12px;"></button>
        <div onclick="document.getElementById('ct3DModal').style.display='none'" style="color:#94a3b8;font-size:13px;margin-top:10px;cursor:pointer;">Закрыть</div>
      </div></div>
      <div id="ctModalWheel" class="ct-modal"><div class="ct-box" style="text-align:center;">
        <div style="display:flex;justify-content:space-between;align-items:center;"><b>🎡 Кибер-Рулетка</b><span onclick="this.closest('.ct-modal').style.display='none'" style="font-size:20px;cursor:pointer;">✕</span></div>
        <div id="ctWheelBox" style="margin:16px auto;width:160px;height:160px;border-radius:50%;border:4px solid #00f0ff;display:flex;align-items:center;justify-content:center;font-size:44px;background:radial-gradient(circle,#1e293b,#090d1a);">🎰</div>
        <div id="ctWheelRes" style="font-size:13px;color:#38bdf8;min-height:20px;">Выигрывай до 75,000 монет!</div>
        <button class="ct-btn" style="background:linear-gradient(90deg,#00f0ff,#3b82f6);color:#000;" onclick="window.ctSpinWheel()">🎲 КРУТИТЬ (FREE / 🎬 Реклама)</button>
      </div></div>

      <div id="ctModalVip" class="ct-modal"><div class="ct-box">
        <div style="display:flex;justify-content:space-between;align-items:center;"><b style="color:#fbbf24;">👑 VIP-МАГАЗИН И STARS</b><span onclick="this.closest('.ct-modal').style.display='none'" style="font-size:20px;cursor:pointer;">✕</span></div>
        <div id="ctVipTimer" style="font-size:11px;color:#4ade80;margin-top:6px;"></div>
                <div style="background:rgba(239,68,68,.12);border:1px solid #ef4444;border-radius:12px;padding:10px;margin:10px 0;font-size:12px;">
          <b>😈 VIP на 30 дней + Кибертрон ($9.99 / 499 Stars)</b><br>• x2 к доходу на 30 дней + Корона 👑 VIP в Топ-100<br>• Легендарный 3D-герой Кибертрон (50/50) навсегда
          <button class="ct-btn" style="background:linear-gradient(90deg,#ef4444,#f59e0b);color:#fff;" onclick="window.ctBuyVip('vip')">⚡ Купить VIP — $9.99 (499 Stars)</button>
        </div>
        <div style="background:rgba(0,240,255,.1);border:1px solid #00f0ff;border-radius:12px;padding:10px;margin:10px 0;font-size:12px;">
          <b>🤖 Авто-кликер 24/7 на 7 дней ($2.99 / 149 Stars)</b><br>• Сам фармит +10 тапов/сек целую неделю
          <button class="ct-btn" style="background:linear-gradient(90deg,#00f0ff,#0284c7);color:#000;" onclick="window.ctBuyVip('autobot')">🤖 Включить Авто-бота — $2.99 (149 Stars)</button>
        </div>

        <div style="display:flex;gap:6px;margin-top:8px;">
          <input id="ctPromoInput" placeholder="Введи код после оплаты..." style="flex:1;padding:8px;border-radius:8px;border:1px solid #334155;background:#090d1a;color:#fff;font-size:12px;">
          <button onclick="window.ctActivateCode()" style="padding:8px 12px;border-radius:8px;border:none;background:#22c55e;color:#000;font-weight:800;font-size:12px;">ОК</button>
        </div>
      </div></div>
    `;
    document.body.appendChild(wrap);

    const card = document.getElementById('ct3DCard');
    const glare = document.getElementById('ct3DGlare');
    const tilt = (cx, cy) => {
      const r = card.getBoundingClientRect();
      const x = (cx - r.left) / r.width - 0.5;
      const y = (cy - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${x * 36}deg) rotateX(${-y * 36}deg)`;
      glare.style.background = `radial-gradient(circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, rgba(255,255,255,0.45), transparent 60%)`;
    };
    card.addEventListener('touchmove', e => { e.preventDefault(); tilt(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
    card.addEventListener('mousemove', e => tilt(e.clientX, e.clientY));
    card.addEventListener('touchend', () => { card.style.transform = 'rotateY(0deg) rotateX(0deg)'; });
  }

  window.ctInspect3D = function(id) {
    const h = HEROES.find(x => x.id === id);
    if (!h) return;
    const have = shards[h.id] || 0;
    const ready = have >= h.need;
    const card = document.getElementById('ct3DCard');
    card.style.borderColor = h.color;
    card.style.boxShadow = `0 18px 45px ${h.color}66`;
    document.getElementById('ct3DImg').src = h.img;
    document.getElementById('ct3DRarity').innerText = h.rarity;
    document.getElementById('ct3DRarity').style.color = h.color;
    document.getElementById('ct3DShardsBadge').innerText = `🧩 ${Math.min(have, h.need)}/${h.need}`;
    document.getElementById('ct3DName').innerText = h.name;
    document.getElementById('ct3DSub').innerText = h.sub;
    document.getElementById('ct3DBonus').innerText = `+${h.tapAdd} к тапу • ×${h.mult} доход`;
    document.getElementById('ct3DBonus').style.color = h.color;
    const btn = document.getElementById('ct3DBtn');
    if (ready) {
      btn.innerText = active === h.id ? '✅ НАДЕТО (ТИТУЛ В ТОПЕ)' : '⚡ НАДЕТЬ ГЕРОЯ И ТИТУЛ';
      btn.onclick = () => { window.ctEquipHero(h.id); document.getElementById('ct3DModal').style.display = 'none'; };
    } else {
      btn.innerText = `🧩 СОБРАНО ${have} ИЗ ${h.need} ФРАГМЕНТОВ`;
      btn.onclick = () => { document.getElementById('ct3DModal').style.display = 'none'; };
    }
    document.getElementById('ct3DModal').style.display = 'flex';
  };

  window.ctOpenHeroes = function() {
    document.getElementById('ctHeroesList').innerHTML = HEROES.map(h => {
      const have = shards[h.id] || 0;
      const ready = have >= h.need;
      const pct = Math.min(100, Math.round((have / h.need) * 100));
      return `<div class="ct-mini" onclick="window.ctInspect3D('${h.id}')" style="border-color:${active === h.id ? '#00f0ff' : h.color};">
        <img src="${h.img}" alt="${h.name}" style="filter:${ready ? 'none' : 'grayscale(45%) brightness(0.8)'};">
        <div style="position:absolute;top:6px;left:6px;background:rgba(4,7,17,.88);color:${h.color};font-size:9px;font-weight:900;padding:2px 6px;border-radius:6px;">${h.rarity}</div>
        <div class="ct-mini-cap">
          <div style="font-size:12px;font-weight:900;color:#fff;">${h.name}</div>
          <div style="font-size:10px;color:${ready ? '#4ade80' : '#cbd5e1'};font-weight:800;">${ready ? (active === h.id ? '★ Надет в Топе' : '✅ Собран! Нажми') : `🧩 Фрагменты: ${have}/${h.need}`}</div>
          <div class="ct-pbar"><div class="ct-pfill" style="width:${pct}%;background:${h.color};"></div></div>
        </div>
      </div>`;
    }).join('');
    document.getElementById('ctModalHeroes').style.display = 'flex';
  };

    window.ctEquipHero = function(id, silent) {
    const h = HEROES.find(x => x.id === id);
    if (!h || !isUnlocked(h)) return;
    active = id;
    localStorage.setItem('ct_active_hero', id);
    const coinEl = document.querySelector('#scr-mine .coin-inner, #scr-mine .coin, #coinBtn');
    if (coinEl) {
      coinEl.style.backgroundImage = `url('${h.img}')`;
      coinEl.style.backgroundSize = 'cover';
      coinEl.style.backgroundPosition = 'center';
    }
    syncProfileToDB();
    if (document.getElementById('ctEnhancedTop')) enhanceTopList();
    if (!silent) window.ctOpenHeroes();
  };


  window.ctRollPack = function() {
    const run = () => {
      const weights = [
        { id: 'courier', w: 30 }, { id: 'mechanic', w: 30 },
        { id: 'robodog', w: 14 }, { id: 'hacker', w: 13 },
        { id: 'neko', w: 6 }, { id: 'dragon', w: 5 }, { id: 'cybertron', w: 2 }
      ];
      let roll = Math.random() * 100, wonId = 'courier';
      for (const item of weights) { if (roll < item.w) { wonId = item.id; break; } roll -= item.w; }
      const h = HEROES.find(x => x.id === wonId);
      shards[wonId] = (shards[wonId] || 0) + 1;
      localStorage.setItem('ct_shards', JSON.stringify(shards));
      document.getElementById('ctHeroCnt').innerText = unlockedCount();
      const finish = () => {
        window.ctOpenHeroes();
        window.ctInspect3D(wonId);
        const card = document.getElementById('ct3DCard');
        if (card) { card.classList.remove('ct-slam'); void card.offsetWidth; card.classList.add('ct-slam'); }
             if (shards[wonId] === h.need && typeof window.ctPlayUnlockEvolution === 'function') {
       document.getElementById('ct3DModal').style.display = 'none';
       window.ctPlayUnlockEvolution(h, () => window.ctOpenHeroes());
     } else if (shards[wonId] === h.need) {
       alert(`🎉 ПОЗДРАВЛЯЕМ! Ты собрал все ${h.need}/${h.need} фрагментов и открыл «${h.name}»!`);
             }
        
      };
      if (typeof window.ctPlayHeroCutscene === 'function') window.ctPlayHeroCutscene(wonId, finish);
      else finish();
 };
        if (localStorage.getItem('ct_admin_noads') === 'true') run();
    else if (typeof showRewardedCascade === 'function') showRewardedCascade(run);
    else run();
    
  };

  window.ctOpenWheel = () => { document.getElementById('ctModalWheel').style.display = 'flex'; };
  window.ctSpinWheel = function() {
    const spin = () => {
      const box = document.getElementById('ctWheelBox');
      box.style.transition = 'transform 2.5s cubic-bezier(0.15,0.85,0.2,1)';
      box.style.transform = `rotate(${1440 + Math.floor(Math.random() * 360)}deg)`;
      const prizes = [5000, 12000, 25000, 75000];
      const win = prizes[Math.floor(Math.random() * prizes.length)];
      setTimeout(() => {
        if (typeof balance !== 'undefined') { balance += win; if (typeof updateUI === 'function') updateUI(); }
        document.getElementById('ctWheelRes').innerText = `🎉 Выигрыш: +${win.toLocaleString()} монет!`;
      }, 2550);
    };
    const last = Number(localStorage.getItem('ct_free_spin') || 0);
    if (Date.now() - last > 14400000) { localStorage.setItem('ct_free_spin', Date.now()); spin(); }
    else if (typeof showRewardedCascade === 'function') showRewardedCascade(spin); else spin();
  };

  window.ctOpenVip = () => {
    const t = document.getElementById('ctVipTimer');
    const daysVip = Math.max(0, Math.ceil((vipUntil - Date.now()) / 86400000));
    const daysBot = Math.max(0, Math.ceil((botPaidUntil - Date.now()) / 86400000));
    t.innerText = (daysVip ? `👑 VIP активен: ещё ${daysVip} дн. ` : '') + (daysBot ? `🤖 Бот активен: ещё ${daysBot} дн.` : '');
    document.getElementById('ctModalVip').style.display = 'flex';
  };

    window.ctBuyVip = async function(type) {
    const tg = window.Telegram && window.Telegram.WebApp;
    const workerUrl = ["https://", "aged-art-23c0.akov3239.workers.dev", "/invoice?type=", type].join("");
    try {
      const res = await fetch(workerUrl);
      const data = await res.json();
      if (!data.ok || !data.result) {
        alert('Ошибка создания счёта. Попробуй через пару секунд.');
        return;
      }
      if (tg && tg.openInvoice) {
        tg.openInvoice(data.result, function(status) {
          if (status === 'paid') {
            if (type === 'vip') {
              vipUntil = Math.max(Date.now(), vipUntil) + 30 * 86400000;
              localStorage.setItem('ct_vip_until', vipUntil);
              shards.cybertron = 50;
              localStorage.setItem('ct_shards', JSON.stringify(shards));
              if (typeof syncProfileToDB === 'function') syncProfileToDB();
              alert('🎉 Оплата прошла! VIP на 30 дней и 3D-карта Кибертрона (50/50) активированы!');
            } else {
              botPaidUntil = Math.max(Date.now(), botPaidUntil) + 7 * 86400000;
              localStorage.setItem('ct_paid_bot_until', botPaidUntil);
              alert('🎉 Оплата прошла! Авто-кликер 24/7 активирован на 7 дней!');
            }
            window.ctOpenVip();
          }
        });
      } else {
        window.open(data.result, '_blank');
      }
    } catch (e) {
      alert('Ошибка соединения со шлюзом оплаты.');
    }
  };


    window.ctActivateCode = function() {
    const code = (document.getElementById('ctPromoInput').value || '').trim().toUpperCase();
    if (code === 'VIPON') {
      vipUntil = Date.now() + 30 * 86400000;
      localStorage.setItem('ct_vip_until', vipUntil);
      shards.cybertron = 50;
      localStorage.setItem('ct_shards', JSON.stringify(shards));
      document.getElementById('ctHeroCnt').innerText = unlockedCount();
      syncProfileToDB();
      if (document.getElementById('ctEnhancedTop')) enhanceTopList();
      alert('👑 VIP на 30 дней и Кибертрон (50/50) ВКЛЮЧЕНЫ!');
      window.ctOpenVip();
    } else if (code === 'VIPOFF') {
      vipUntil = 0;
      botPaidUntil = 0;
      delete shards.cybertron;
      active = 'tramp';
      localStorage.setItem('ct_vip_until', '0');
      localStorage.setItem('ct_paid_bot_until', '0');
      localStorage.setItem('ct_shards', JSON.stringify(shards));
      localStorage.setItem('ct_active_hero', 'tramp');
      document.getElementById('ctHeroCnt').innerText = unlockedCount();
      window.ctEquipHero('tramp', true);
      alert('🔄 VIP, Авто-бот и Кибертрон ПОЛНОСТЬЮ СБРОШЕНЫ до нуля!');
      window.ctOpenVip();
    } else if (code === 'RESETCARDS') {
      shards = { tramp: 5 };
      active = 'tramp';
      localStorage.setItem('ct_shards', JSON.stringify(shards));
      localStorage.setItem('ct_active_hero', 'tramp');
      document.getElementById('ctHeroCnt').innerText = '1';
      window.ctEquipHero('tramp', true);
      alert('🔄 Все карты сброшены до стартового Бродяги!');
    } else if (code === 'NOADS') {
      localStorage.setItem('ct_admin_noads', 'true');
      alert('🚫 Реклама на кейсах ОТКЛЮЧЕНА!');
    } else if (code === 'ADSON') {
      localStorage.removeItem('ct_admin_noads');
      alert('📺 Реклама снова ВКЛЮЧЕНА!');
    } else alert('❌ Неизвестная команда');
  };


      async function enhanceTopList() {
    try {
      if (typeof sbFetch !== 'function') return;
      const uid = String(window.Telegram?.WebApp?.initDataUnsafe?.user?.id || '');
      const rows = await sbFetch('players?select=*&order=balance.desc&limit=100');
      const scrTop = document.getElementById('scr-top');
      if (!rows || !scrTop) return;

      rows.forEach(p => {
        if (uid && (String(p.user_id) === uid || String(p.id) === uid)) {
          p.skin = active;
          p.is_vip = isVipNow();
          if (typeof balance !== 'undefined') p.balance = Math.max(Number(p.balance || 0), Number(balance));
        }
      });
      rows.sort((a, b) => Number(b.balance || 0) - Number(a.balance || 0));

      let topBox = document.getElementById('ctEnhancedTop');
      if (!topBox) {
        topBox = document.createElement('div');
        topBox.id = 'ctEnhancedTop';
        topBox.style.marginTop = '10px';
        const oldList = scrTop.querySelector('[id*="top"], [id*="list"], [class*="list"]');
        if (oldList) oldList.style.display = 'none';
        scrTop.appendChild(topBox);
      }

      topBox.innerHTML = rows.map((p, i) => {
        const h = HEROES.find(x => x.id === (p.skin || 'tramp')) || HEROES[0];
        const medal = i === 0 ? '🥇' : (i === 1 ? '🥈' : (i === 2 ? '🥉' : `#${i + 1}`));
        return `<div style="display:flex;align-items:center;justify-content:space-between;background:#0d1326;border:1.5px solid ${p.is_vip ? '#f59e0b' : 'rgba(255,255,255,.1)'};border-radius:12px;padding:8px 10px;margin-bottom:6px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <b style="width:26px;font-size:12px;color:#94a3b8;">${medal}</b>
            <img src="${h.img}" style="width:40px;height:40px;border-radius:10px;object-fit:cover;border:2px solid ${h.color};">
            <div>
              <div style="font-size:13px;font-weight:800;color:${p.is_vip ? '#fbbf24' : '#fff'};">${p.is_vip ? '👑 ' : ''}${p.name || 'Игрок'}</div>
              <div style="font-size:10px;color:${h.color};font-weight:700;">${h.tag}</div>
            </div>
          </div>
          <b style="font-size:12px;color:#38bdf8;">${Number(p.balance || 0).toLocaleString()}</b>
        </div>`;
      }).join('');
    } catch (e) {}
  }

  setInterval(() => {
    if (Date.now() < botPaidUntil && typeof balance !== 'undefined') { balance += 10; if (typeof updateUI === 'function') updateUI(); }
  }, 1000);

  window.addEventListener('DOMContentLoaded', () => {
    initCasesUI();
    syncProfileToDB();
    if (active !== 'tramp') window.ctEquipHero(active, true);
    setInterval(() => {
      const topScr = document.getElementById('scr-top');
      if (topScr && topScr.style.display !== 'none') enhanceTopList();
    }, 3000);
  });
})();
