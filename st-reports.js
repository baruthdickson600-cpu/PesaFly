// ═══════════════════════════════════════════════════════════
// PESAFLY — Staff Reports
// ═══════════════════════════════════════════════════════════
import { APP } from './config.js';
import { fmt, fmt_short } from './ui.js';

function renderSTReports() {
  const clients = APP.clients;
  const payments = APP.payments;
  const totalLoaned = clients.reduce((s, c) => s + (c.loan_amount || 0), 0);
  const totalRepaid = payments.reduce((s, p) => s + (p.amount || 0), 0);
  const interest = clients.reduce((s, c) => s + ((c.loan_amount || 0) * 0.15), 0);
  const overdue = clients.filter(c => c.days_remaining < 0 && c.status !== 'locked')
    .reduce((s, c) => s + Math.max(0, (c.total_repayable || c.loan_amount * 1.15) - (c.amount_paid || 0)), 0);
  const mtaji = APP.mtaji || 0;
  const faida = totalRepaid - totalLoaned + interest;
  const trendColor = faida >= 0 ? 'var(--primary)' : 'var(--r1)';

  const trendBadge = document.getElementById('rep-trend-badge');
  if (trendBadge) trendBadge.innerHTML = `<span class="badge" style="background:${faida >= 0 ? 'var(--g2)' : 'var(--r2)'};color:${trendColor};">${faida >= 0 ? '↑ Faida' : '↓ Hasara'}</span>`;
  const trendSub = document.getElementById('rep-trend-sub');
  if (trendSub) trendSub.textContent = `${faida >= 0 ? '+' : ''}${fmt(faida)}`;

  document.getElementById('st-rep-stats').innerHTML = `
    <div class="stat green"><div class="stat-icon">💰</div><div class="stat-val">${fmt_short(interest)}</div><div class="stat-label">Riba</div></div>
    <div class="stat blue"><div class="stat-icon">📤</div><div class="stat-val">${fmt_short(totalLoaned)}</div><div class="stat-label">Mikopo</div></div>
    <div class="stat amber"><div class="stat-icon">📥</div><div class="stat-val">${fmt_short(totalRepaid)}</div><div class="stat-label">Cash</div></div>
    <div class="stat red"><div class="stat-icon">⚠️</div><div class="stat-val">${fmt_short(overdue)}</div><div class="stat-label">Madeni</div></div>`;

  const mtajiPct = mtaji > 0 ? Math.round(totalLoaned / mtaji * 100) : 0;
  const mtajiStatusBadge = document.getElementById('rep-mtaji-status-badge');
  if (mtajiStatusBadge) mtajiStatusBadge.innerHTML = faida >= 0 ? '<span class="badge badge-green">✅ Faida</span>' : '<span class="badge badge-red">⚠️ Hasara</span>';
  
  document.getElementById('rep-mtaji-content').innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:14px;">
      <div class="rep-trend-card"><div class="lbl">Mtaji</div><div class="val" style="color:var(--b1);">${fmt_short(mtaji)}</div></div>
      <div class="rep-trend-card"><div class="lbl">Imekwenda</div><div class="val" style="color:var(--r1);">${fmt_short(totalLoaned)}</div></div>
      <div class="rep-trend-card"><div class="lbl">Imerudishwa</div><div class="val" style="color:var(--primary);">${fmt_short(totalRepaid)}</div></div>
      <div class="rep-trend-card"><div class="lbl">${faida >= 0 ? 'Faida' : 'Hasara'}</div><div class="val" style="color:${trendColor};">${faida >= 0 ? '+' : ''}${fmt_short(faida)}</div></div>
    </div>
    <div style="margin-bottom:6px;display:flex;justify-content:space-between;font-size:12px;"><span>Uliotumika</span><strong>${mtajiPct}%</strong></div>
    <div class="prog-bar" style="height:10px;"><div class="prog-fill" style="width:${Math.min(100, mtajiPct)}%;background:${mtajiPct > 90 ? 'var(--r1)' : mtajiPct > 70 ? 'var(--o1)' : 'var(--primary)'};"></div></div>`;

  const wanaolipa = clients.filter(c => c.status === 'active').length;
  const waliofungwa = clients.filter(c => c.status === 'locked').length;
  document.getElementById('rep-wateja-summary').innerHTML = `
    <div style="display:flex;flex-direction:column;gap:8px;">
      <div style="display:flex;justify-content:space-between;padding:10px;background:var(--g2);border-radius:9px;"><span style="font-size:13px;font-weight:600;">✅ Hai</span><span class="bold c-green">${wanaolipa}</span></div>
      <div style="display:flex;justify-content:space-between;padding:10px;background:var(--r2);border-radius:9px;"><span style="font-size:13px;font-weight:600;">🔒 Waliofungwa</span><span class="bold c-red">${waliofungwa}</span></div>
      <div style="display:flex;justify-content:space-between;padding:10px;background:var(--o2);border-radius:9px;"><span style="font-size:13px;font-weight:600;">⚠️ Chelewa</span><span class="bold c-amber">${clients.filter(c => c.status === 'overdue').length}</span></div>
      <div style="display:flex;justify-content:space-between;padding:10px;background:var(--c3);border-radius:9px;"><span style="font-size:13px;font-weight:600;">👥 Jumla</span><span class="bold">${clients.length}</span></div>
    </div>`;

  document.getElementById('rep-malipo-tbody').innerHTML = payments.slice(0, 8).map(p =>
    `<tr><td class="bold" style="font-size:12px;">${p.client_name}</td><td class="mono c-green">${fmt(p.amount)}</td><td style="font-size:11px;color:var(--t3);">${p.date || ''}</td></tr>`
  ).join('') || '<tr><td colspan="3" style="text-align:center;color:var(--t3);padding:16px;">Hakuna</td></tr>';

  const medals = ['🥇', '🥈', '🥉', '🏅', '⭐'];
  const top = [...clients].sort((a, b) => (b.amount_paid || 0) - (a.amount_paid || 0)).slice(0, 5);
  document.getElementById('top-clients-list').innerHTML = top.map((c, i) =>
    `<div style="display:flex;align-items:center;gap:10px;padding:10px;background:var(--c3);border-radius:9px;margin-bottom:6px;"><span style="font-size:18px;">${medals[i] || '⭐'}</span><div style="flex:1;"><div class="bold" style="font-size:13px;">${c.name}</div><div style="font-size:11px;color:var(--t3);">Amelipa: ${fmt(c.amount_paid || 0)}</div></div></div>`
  ).join('') || '<div style="color:var(--t3);text-align:center;padding:16px;">Bado hakuna</div>';

  const wasiwasi = clients.filter(c => c.status === 'overdue' || c.status === 'locked').slice(0, 5);
  document.getElementById('rep-wasiwasi-list').innerHTML = wasiwasi.length === 0
    ? '<div style="text-align:center;color:var(--t3);padding:16px;">🎉 Safi!</div>'
    : wasiwasi.map(c => `<div style="display:flex;align-items:center;gap:10px;padding:10px;background:var(--r2);border-radius:9px;margin-bottom:6px;"><span style="font-size:18px;">${c.status === 'locked' ? '🔒' : '⚠️'}</span><div style="flex:1;"><div class="bold" style="font-size:13px;color:var(--r1);">${c.name}</div><div style="font-size:11px;color:var(--t3);">Deni: ${fmt(Math.max(0, (c.total_repayable || c.loan_amount * 1.15) - (c.amount_paid || 0)))}</div></div></div>`).join('');

  setTimeout(() => {
    const ctx1 = document.getElementById('st-loan-chart');
    if (ctx1) {
      if (APP.charts['st-ln']) APP.charts['st-ln'].destroy();
      APP.charts['st-ln'] = new Chart(ctx1, {
        type: 'bar',
        data: { labels: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun'], datasets: [
          { label: 'Mikopo', data: [200000, 400000, 300000, 600000, 500000, totalLoaned], backgroundColor: 'rgba(59,130,246,.75)', borderRadius: 6 },
          { label: 'Malipo', data: [100000, 200000, 250000, 300000, 400000, totalRepaid], backgroundColor: 'rgba(46,204,113,.75)', borderRadius: 6 }
        ]},
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#64748b', boxWidth: 12 } } },
          scales: { y: { ticks: { color: '#64748b', callback: v => fmt_short(v) }, grid: { color: 'rgba(0,0,0,.04)' } }, x: { ticks: { color: '#64748b' }, grid: { display: false } } } }
      });
    }
    const ctx2 = document.getElementById('st-pie-chart');
    if (ctx2) {
      if (APP.charts['st-pi']) APP.charts['st-pi'].destroy();
      APP.charts['st-pi'] = new Chart(ctx2, {
        type: 'doughnut',
        data: { labels: ['Kilicholipwa', 'Kinachobaki', 'Riba'], datasets: [{
          data: [totalRepaid, Math.max(0, totalLoaned - totalRepaid), interest],
          backgroundColor: ['rgba(46,204,113,.85)', 'rgba(239,68,68,.75)', 'rgba(245,158,11,.8)'], borderWidth: 2, borderColor: '#fff'
        }]},
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#334155', boxWidth: 14 } } } }
      });
    }
  }, 150);
}

export { renderSTReports };
