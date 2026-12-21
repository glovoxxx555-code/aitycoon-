/* === CYBER TYCOON: КЕЙС + УНИКАЛЬНЫЕ ЭФФЕКТЫ ДЛЯ ВСЕХ 8 ГЕРОЕВ === */
(function() {
  const GLOW = {
    tramp: '#94a3b8', courier: '#38bdf8', mechanic: '#f59e0b',
    robodog: '#3b82f6', hacker: '#00f0ff',
    neko: '#f472b6', dragon: '#e2e8f0', cybertron: '#ef4444'
  };
  const IMGS = {
    tramp: 'hero_tramp.png', courier: 'hero_courier.png', mechanic: 'hero_mechanic.png',
    robodog: 'hero_robodog.png', hacker: 'hero_hacker.png',
    neko: 'hero_neko.png', dragon: 'hero_dragon.png', cybertron: 'hero_cybertron.png'
  };
  const TITLES = {
    tramp: 'УЛИЧНЫЙ СКИТАЛЕЦ', courier: 'ПРИЗРАК НОЧНЫХ ТРАСС',
    mechanic: 'МАСТЕР ПЛАЗМЫ И СТАЛИ', robodog: 'ОХОТНИК ПЕРИМЕТРА',
    hacker: 'ВЗЛОМЩИК НЕЙРОСЕТЕЙ', neko: 'ХРАНИТЕЛЬНИЦА ХРАМА',
    dragon: 'ВЛАДЫКА ГРОЗОВЫХ БАШЕН', cybertron: 'ТЁМНЫЙ ТИТАН БЕЗДНЫ'
  };

  const st = document.createElement('style');
  st.innerHTML = `
    #ctFxOverlay{display:none;position:fixed;inset:0;background:#000;z-index:10000;align-items:center;justify-content:center;flex-direction:column;overflow:hidden}
    #ctFxCanvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .ct-case{position:relative;width:170px;height:145px;animation:ctDrop .5s cubic-bezier(.2,1,.3,1)}
    @keyframes ctDrop{0%{transform:translateY(-250px) scale(.5);opacity:0}100%{transform:translateY(0) scale(1);opacity:1}}
    .ct-shake{animation:ctShk .12s infinite}
    @keyframes ctShk{0%,100%{transform:rotate(0)}25%{transform:rotate(-5deg)}75%{transform:rotate(5deg)}}
    .ct-lid{position:absolute;top:0;left:0;width:170px;height:46px;background:#1e293b;border:2px solid #475569;border-bottom:3px solid var(--g);border-radius:14px 14px 4px 4px;transition:transform .6s,opacity .4s;z-index:3;display:flex;align-items:center;justify-content:center}
    .ct-lid.open{transform:translateY(-45px) scale(.9);opacity:0}
    .ct-body{position:absolute;top:44px;left:4px;width:162px;height:96px;background:#090d1a;border:2px solid #334155;border-radius:4px 4px 16px 16px;box-shadow:0 0 35px var(--g);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;color:#64748b;letter-spacing:2px}
    .ct-sil-box{position:relative;width:255px;height:360px;margin:0 auto;animation:ctZoom 3.4s ease-out forwards;-webkit-mask-image:radial-gradient(ellipse 46% 48% at 50% 50%,#000 58%,transparent 96%);mask-image:radial-gradient(ellipse 46% 48% at 50% 50%,#000 58%,transparent 96%)}
    @keyframes ctZoom{0%{transform:scale(.85);opacity:0}25%{opacity:1}100%{transform:scale(1.06);opacity:1}}
    .ct-scan{position:absolute;left:0;right:0;height:3px;background:#94a3b8;box-shadow:0 0 16px #fff;animation:ctScan 1.5s infinite alternate ease-in-out}
    @keyframes ctScan{0%{top:8%}100%{top:90%}}
  `;
  document.head.appendChild(st);

  const ov = document.createElement('div');
  ov.id = 'ctFxOverlay';
  ov.innerHTML = `<canvas id="ctFxCanvas"></canvas><div id="ctFxStage" style="position:relative;z-index:2;text-align:center;"></div>`;
  document.body.appendChild(ov);

  window.ctPlayHeroCutscene = function(id, onDone) {
    const g = GLOW[id] || '#00f0ff';
    const stage = document.getElementById('ctFxStage');
    const cvs = document.getElementById('ctFxCanvas');
    const ctx = cvs.getContext('2d');
    cvs.width = window.innerWidth; cvs.height = window.innerHeight;
    ov.style.display = 'flex';

    stage.innerHTML = `<div id="ctCBox" class="ct-case" style="--g:${g}"><div id="ctCLid" class="ct-lid"><div style="width:26px;height:8px;background:${g};box-shadow:0 0 12px ${g}"></div></div><div class="ct-body">CYBER CASE</div></div><div id="ctCHint" style="color:#94a3b8;font-size:11px;margin-top:18px;font-weight:900;letter-spacing:2px">ВЗЛОМ ЗАМКА...</div>`;

    setTimeout(() => { const b = document.getElementById('ctCBox'); if (b) b.classList.add('ct-shake'); }, 500);
    setTimeout(() => {
      const b = document.getElementById('ctCBox'), l = document.getElementById('ctCLid'), h = document.getElementById('ctCHint');
      if (b) b.classList.remove('ct-shake');
      if (l) l.classList.add('open');
      if (h) { h.innerText = 'СИГНАЛ ПОЛУЧЕН!'; h.style.color = g; }
    }, 1500);

    setTimeout(() => {
      let extra = '';
      if (id === 'tramp') extra = `<div class="ct-scan"></div>`;
      if (id === 'robodog') extra = `<div id="ctEyes" style="opacity:0;transition:opacity .4s;position:absolute;top:37%;left:54%;width:9px;height:9px;border-radius:50%;background:#ff1e1e;box-shadow:0 0 16px #ff0000"></div>`;
      if (id === 'cybertron') extra = `<div id="ctEyes" style="opacity:0;transition:opacity .4s;position:absolute;top:27%;left:0;right:0;display:flex;justify-content:center;gap:22px"><div style="width:16px;height:4px;background:#ff1e1e;box-shadow:0 0 18px #ff0000;transform:rotate(12deg)"></div><div style="width:16px;height:4px;background:#ff1e1e;box-shadow:0 0 18px #ff0000;transform:rotate(-12deg)"></div></div>`;

      stage.innerHTML = `<div class="ct-sil-box"><img id="ctArt" src="${IMGS[id]}" style="width:100%;height:100%;object-fit:cover;filter:brightness(.05) contrast(3.2) drop-shadow(0 0 18px ${g});transition:filter .7s">${extra}</div><div style="color:${g};font-size:11px;letter-spacing:3px;margin-top:10px;font-weight:900">${TITLES[id] || ''}</div>`;

      const pts = Array.from({ length: 48 }, () => ({
        x: Math.random() * cvs.width, y: Math.random() * cvs.height,
        vx: id === 'mechanic' ? (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * 1.6,
        vy: id === 'dragon' ? 15 : (id === 'hacker' ? 7 : (id === 'neko' ? 1.8 : -1.2)),
        r: id === 'cybertron' ? 50 + Math.random() * 50 : 3 + Math.random() * 4, rot: Math.random() * 6
      }));

      let raf, flash = 0;
      const loop = () => {
        ctx.clearRect(0, 0, cvs.width, cvs.height);
        if (flash > 0.01) { ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, cvs.width, cvs.height); flash *= 0.82; }
        if (id === 'courier' && Math.random() < 0.2) {
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.beginPath();
          let lx = Math.random() * cvs.width, ly = 0; ctx.moveTo(lx, ly);
          while (ly < cvs.height) { lx += (Math.random() - 0.5) * 70; ly += 45; ctx.lineTo(lx, ly); }
          ctx.stroke();
        }
        if (id === 'robodog') {
          ctx.strokeStyle = 'rgba(239,68,68,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath();
          ctx.moveTo(0, cvs.height * 0.42); ctx.lineTo(cvs.width, cvs.height * 0.42); ctx.stroke();
        }
        pts.forEach(p => {
          p.x += p.vx; p.y += p.vy; p.rot += 0.04;
          if (id === 'mechanic') p.vy += 0.25;
          if (p.y > cvs.height + 50) { p.y = -30; if (id === 'mechanic') p.vy = -4 - Math.random() * 5; }
          if (p.y < -60) p.y = cvs.height + 30;
          if (id === 'cybertron') {
            const gr = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r);
            gr.addColorStop(0, 'rgba(70,10,10,0.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
          } else if (id === 'neko') {
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, 6.28); ctx.fill(); ctx.restore();
          } else if (id === 'dragon') {
            ctx.strokeStyle = 'rgba(226,232,240,0.4)'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 3, p.y + 16); ctx.stroke();
          } else if (id === 'hacker') {
            ctx.fillStyle = '#00f0ff'; ctx.font = '12px monospace'; ctx.fillText(Math.random() > 0.5 ? '1' : '0', p.x, p.y);
          } else {
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, 6.28); ctx.fill();
          }
        });
        raf = requestAnimationFrame(loop);
      };
      loop();

      setTimeout(() => { const a = document.getElementById('ctArt'); if (a) a.style.filter = `brightness(.22) contrast(2.2) drop-shadow(0 0 22px ${g})`; if (id === 'dragon') flash = 0.6; }, 700);
      setTimeout(() => {
        const a = document.getElementById('ctArt'), e = document.getElementById('ctEyes');
        if (a) a.style.filter = `brightness(.55) contrast(1.5) drop-shadow(0 0 26px ${g})`;
        if (e) e.style.opacity = '1';
        if (id === 'dragon') flash = 0.85;
      }, 1800);
      setTimeout(() => { const a = document.getElementById('ctArt'); if (a) a.style.filter = `brightness(1) contrast(1.1) drop-shadow(0 0 30px ${g})`; flash = 0.8; }, 2700);
      setTimeout(() => { cancelAnimationFrame(raf); ov.style.display = 'none'; onDone(); }, 3500);
    }, 2200);
  };
})();
