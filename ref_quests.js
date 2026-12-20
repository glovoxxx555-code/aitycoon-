/* === CYBER TYCOON: ЛЕСТНИЦА ЗАДАНИЙ ЗА ДРУЗЕЙ === */
(function() {
  let botUntil = Number(localStorage.getItem('ct_bot_until') || 0);

  function initRefQuests() {
    const tasksScr = document.getElementById('scr-tasks');
    if (!tasksScr) return;

    const claimed = JSON.parse(localStorage.getItem('ct_ref_quests') || '[]');
    const tiers = [
      { id: 'r1', req: 1, reward: 15000, botHrs: 0, title: 'Пригласи 1 друга', desc: '+15,000 монет' },
      { id: 'r5', req: 5, reward: 60000, botHrs: 3, title: 'Пригласи 5 друзей', desc: '+60,000 монет + 🤖 Автокликер на 3 часа' },
      { id: 'r10', req: 10, reward: 150000, botHrs: 6, title: 'Пригласи 10 друзей', desc: '+150,000 монет + 🤖 Автокликер на 6 часов' }
    ];

    const box = document.createElement('div');
    box.style.cssText = 'background:#0d1326;border:1.5px solid #38bdf8;border-radius:16px;padding:12px;margin:10px 0;';

    const render = () => {
      const refs = Number(window.refCount || window.myRefCount || 0);
      box.innerHTML = `<div style="font-weight:900;font-size:13px;color:#38bdf8;margin-bottom:8px;">👥 Награды за приглашённых друзей (Твои друзья: ${refs})</div>` +
        tiers.map(t => {
          const isDone = claimed.includes(t.id);
          const ready = refs >= t.req && !isDone;
          return `<div style="display:flex;justify-content:space-between;align-items:center;background:#141c36;padding:9px 10px;border-radius:10px;margin-bottom:6px;font-size:12px;color:#fff;">
            <div><b>${t.title}</b><div style="font-size:10px;color:#94a3b8;margin-top:2px;">${t.desc}</div></div>
            <button onclick="window.ctClaimRef('${t.id}',${t.req},${t.reward},${t.botHrs})" style="padding:7px 11px;border-radius:8px;border:none;font-weight:800;font-size:11px;cursor:pointer;background:${isDone ? '#1e293b' : (ready ? '#22c55e' : '#334155')};color:${isDone ? '#64748b' : '#fff'};">
              ${isDone ? '✅ Забрано' : (ready ? 'Забрать' : `${refs}/${t.req}`)}
            </button>
          </div>`;
        }).join('');
    };

    window.ctClaimRef = function(id, req, reward, botHrs) {
      const refs = Number(window.refCount || window.myRefCount || 0);
      if (claimed.includes(id)) return;
      if (refs < req) {
        alert(`Нужно пригласить ещё ${req - refs} др.! Возьми свою ссылку во вкладке «Друзья».`);
        return;
      }
      claimed.push(id);
      localStorage.setItem('ct_ref_quests', JSON.stringify(claimed));
      if (typeof balance !== 'undefined') {
        balance += reward;
        if (typeof updateUI === 'function') updateUI();
      }
      if (botHrs > 0) {
        botUntil = Math.max(Date.now(), botUntil) + botHrs * 3600000;
        localStorage.setItem('ct_bot_until', botUntil);
      }
      alert(`🎉 Награда получена: +${reward.toLocaleString()} монет${botHrs ? ` и Автокликер на ${botHrs} ч.!` : '!'}`);
      render();
    };

    render();
    tasksScr.insertBefore(box, tasksScr.firstChild);
  }

  setInterval(() => {
    if (Date.now() < botUntil && typeof balance !== 'undefined') {
      balance += 10;
      if (typeof updateUI === 'function') updateUI();
    }
  }, 1000);

  window.addEventListener('DOMContentLoaded', initRefQuests);
})();
