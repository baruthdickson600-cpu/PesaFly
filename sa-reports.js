// ═══════════════════════════════════════════════════════════
// PESAFLY — SA Reports
// ═══════════════════════════════════════════════════════════
import { APP, MONTHLY_FEE } from './config.js';
import { fmt_short } from './ui.js';

function renderSAReports() {
  const all = APP.allStaff;
  const mapato = all.filter(s => s.status === 'active').length * MONTHLY_FEE;
  document.getElementById('sa-rep-stats').innerHTML = `
    <div class="stat green"><div class="stat-icon">💰</div><div class="stat-val">${fmt_short(mapato)}</div><div class="stat-label">Mapato/Mwezi</div></div>
    <div class="stat purple"><div class="stat-icon">🏢</div><div class="stat-val">${all.length}</div><div class="stat-label">Staff Wote</div></div>
    <div class="stat amber"><div class="stat-icon">🔑</div><div class="stat-val">${APP.tokens.filter(t => t.status === 'active').length}</div><div class="stat-label">Tokeni Hai</div></div>
    <div class="stat red"><div class="stat-icon">🔒</div><div class="stat-val">${all.filter(s => s.status === 'locked').length}</div><div class="stat-label">Waliofungwa</div></div>`;

  setTimeout(() => {
    const ctx = document.getElementById('sa-monthly-chart');
    if (!ctx) return;
    if (APP.charts['sa-mo']) APP.charts['sa-mo'].destroy();
    APP.charts['sa-mo'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun'],
        datasets: [{
          label: 'Mapato', data: [65000, 78000, 91000, 104000, 117000, mapato],
          borderColor: '#2ECC71', backgroundColor: 'rgba(46,204,113,.1)',
          tension: .4, fill: true, pointBackgroundColor: '#2ECC71'
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#64748b' } } },
        scales: {
          y: { ticks: { color: '#64748b', callback: v => fmt_short(v) }, grid: { color: 'rgba(0,0,0,.04)' } },
          x: { ticks: { color: '#64748b' }, grid: { display: false } }
        }
      }
    });
  }, 100);
}

export { renderSAReports };
