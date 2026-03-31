// ═══════════════════════════════════════════════════════════
// PESAFLY — Super Admin Dashboard
// ═══════════════════════════════════════════════════════════
import { APP, MONTHLY_FEE } from './config.js';
import { fmt, fmt_short, statusBadge } from './ui.js';
import { goPage } from './nav.js';

function renderSADash() {
  const all = APP.allStaff;
  const hai = all.filter(s => s.status === 'active').length;
  const lock = all.filter(s => s.status === 'locked').length;
  const trial = all.filter(s => s.status === 'trial').length;
  const mapato = hai * MONTHLY_FEE;
  const totalWateja = (APP.allClients || []).length;

  const lockNb = document.getElementById('sa-lock-nb');
  if (lockNb) lockNb.textContent = lock || '';
  const cnb = document.getElementById('sa-clients-nb');
  if (cnb) cnb.textContent = totalWateja || '';

  document.getElementById('sa-stats-grid').innerHTML = `
    <div class="stat purple"><div class="stat-icon">🏢</div><div class="stat-val">${all.length}</div><div class="stat-label">Staff Wote</div><div class="stat-trend up">↑ ${trial} trial</div></div>
    <div class="stat green"><div class="stat-icon">✅</div><div class="stat-val">${hai}</div><div class="stat-label">Staff Hai</div></div>
    <div class="stat blue"><div class="stat-icon">👥</div><div class="stat-val">${totalWateja}</div><div class="stat-label">Wateja (Platform)</div></div>
    <div class="stat amber"><div class="stat-icon">💵</div><div class="stat-val">${fmt_short(mapato)}</div><div class="stat-label">Mapato/Mwezi</div><div class="stat-trend up">TZS 13K × ${hai}</div></div>`;

  document.getElementById('sa-staff-mini').innerHTML = all.slice(0, 5).map(s => `<tr>
    <td><div class="bold" style="font-size:12px;">${s.biz_name}</div><div style="font-size:11px;color:var(--t3);">${s.owner_name}</div></td>
    <td>${statusBadge(s.status)}</td>
    <td style="font-size:11px;color:${s.license_days_left < 7 ? 'var(--r1)' : 'var(--t3)'};">${s.license_days_left || 0} siku</td>
    <td><button class="btn btn-ghost btn-xs" onclick="window._showStaffDetail('${s.id}')">👁️</button></td>
  </tr>`).join('');

  const jm = all.length || 1;
  document.getElementById('sa-platform-health').innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div><div style="display:flex;justify-content:space-between;margin-bottom:5px;font-size:12px;"><span>✅ Hai (${hai})</span><span class="c-green bold">${Math.round(hai / jm * 100)}%</span></div><div class="prog-bar"><div class="prog-fill" style="width:${Math.round(hai / jm * 100)}%;background:var(--primary);"></div></div></div>
      <div><div style="display:flex;justify-content:space-between;margin-bottom:5px;font-size:12px;"><span>🔑 Trial (${trial})</span><span class="c-amber bold">${Math.round(trial / jm * 100)}%</span></div><div class="prog-bar"><div class="prog-fill" style="width:${Math.round(trial / jm * 100)}%;background:var(--o1);"></div></div></div>
      <div><div style="display:flex;justify-content:space-between;margin-bottom:5px;font-size:12px;"><span>🔒 Waliofungwa (${lock})</span><span class="c-red bold">${Math.round(lock / jm * 100)}%</span></div><div class="prog-bar"><div class="prog-fill" style="width:${Math.round(lock / jm * 100)}%;background:var(--r1);"></div></div></div>
    </div>`;

  document.getElementById('sa-timeline').innerHTML = [
    { i: '🏢', t: 'Staff mpya amesajiliwa', d: 'Hivi karibuni', c: 'var(--p2)' },
    { i: '💵', t: 'Ada imepokelewa: TZS 13,000', d: 'Jana', c: 'var(--g2)' }
  ].map(x => `<div class="tl-item"><div class="tl-dot" style="background:${x.c};">${x.i}</div><div class="tl-body"><div class="tl-title">${x.t}</div><div class="tl-time">${x.d}</div></div></div>`).join('');

  // Revenue chart
  setTimeout(() => {
    const ctx = document.getElementById('sa-revenue-chart');
    if (!ctx) return;
    if (APP.charts['sa-rev']) APP.charts['sa-rev'].destroy();
    APP.charts['sa-rev'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun'],
        datasets: [{
          label: 'Mapato (TZS)', data: [65000, 78000, 91000, 104000, 117000, hai * MONTHLY_FEE],
          backgroundColor: 'rgba(46,204,113,.7)', borderRadius: 6
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { ticks: { color: '#64748b', callback: v => fmt_short(v) }, grid: { color: 'rgba(0,0,0,.04)' } },
          x: { ticks: { color: '#64748b' }, grid: { display: false } }
        }
      }
    });
  }, 100);
}

export { renderSADash };
