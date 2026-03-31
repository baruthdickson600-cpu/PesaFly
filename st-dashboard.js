// ═══════════════════════════════════════════════════════════
// PESAFLY — Staff Dashboard
// ═══════════════════════════════════════════════════════════
import { APP } from './config.js';
import { fmt, fmt_short } from './ui.js';
import { goPage } from './nav.js';

function renderSTDash() {
  const clients = APP.clients;
  const payments = APP.payments;
  const totalLoaned = clients.reduce((s, c) => s + (c.loan_amount || 0), 0);
  const totalRepaid = payments.reduce((s, p) => s + (p.amount || 0), 0);
  const overdue = clients.filter(c => c.days_remaining < 0 && c.status !== 'locked').length;
  const interest = clients.reduce((s, c) => s + ((c.loan_amount || 0) * 0.15), 0);

  // Stats
  document.getElementById('st-stats-grid').innerHTML = `
    <div class="stat green"><div class="stat-icon">👥</div><div class="stat-val">${clients.length}</div><div class="stat-label">Wateja</div><div class="stat-trend up">↑ ${clients.filter(c => c.status === 'active').length} hai</div></div>
    <div class="stat blue"><div class="stat-icon">💸</div><div class="stat-val">${fmt_short(totalLoaned)}</div><div class="stat-label">Mikopo Ilitolewa</div></div>
    <div class="stat red"><div class="stat-icon">⚠️</div><div class="stat-val">${overdue}</div><div class="stat-label">Chelewa</div></div>
    <div class="stat amber"><div class="stat-icon">💰</div><div class="stat-val">${fmt_short(interest)}</div><div class="stat-label">Riba</div></div>`;

  // License band
  const staff = APP.staff;
  const days = staff?.license_days_left || 0;
  const trial = staff?.status === 'trial';
  const band = document.getElementById('st-leseni-band');
  if (band) {
    band.style.border = days < 7 ? '1px solid rgba(239,68,68,.3)' : days < 14 ? '1px solid rgba(245,158,11,.3)' : '1px solid rgba(46,204,113,.2)';
    band.style.background = days < 7 ? 'rgba(239,68,68,.05)' : days < 14 ? 'rgba(245,158,11,.05)' : 'rgba(46,204,113,.05)';
  }
  document.getElementById('st-leseni-title').textContent = trial ? `🔑 Trial — Siku ${days}` : (days < 7 ? '🔴 Leseni Inakaribia Kuisha!' : '✅ Leseni Hai');
  document.getElementById('st-leseni-sub').textContent = `PesaFly Msingi · TZS 13,000/mwezi · ${staff?.biz_name || ''}`;
  document.getElementById('st-leseni-days').textContent = days;
  const pct = Math.min(100, Math.round(days / 30 * 100));
  const bar = document.getElementById('st-leseni-prog');
  if (bar) { bar.style.width = pct + '%'; bar.style.background = days < 7 ? 'var(--r1)' : days < 14 ? 'var(--o1)' : 'var(--g1)'; }

  // ══ SELCOM PAYMENT CARD ══
  const paymentArea = document.getElementById('st-payment-card');
  if (paymentArea) {
    paymentArea.innerHTML = `
      <div class="payment-card">
        <div class="payment-card-title">💳 Namba ya Malipo — Selcom</div>
        <div class="payment-card-name">BARUTH DICKSON THEO</div>
        <div class="payment-card-number">6113 4066</div>
        <div class="payment-card-fee">Ada: TZS 13,000/mwezi</div>
        <div class="payment-methods">
          <span class="payment-method-tag">M-Pesa</span>
          <span class="payment-method-tag">Airtel Money</span>
          <span class="payment-method-tag">T-Pesa</span>
          <span class="payment-method-tag">Selcom Pay</span>
          <span class="payment-method-tag">Halopesa</span>
          <span class="payment-method-tag">Mobile Banking</span>
        </div>
      </div>
      <div class="payment-image-wrap" style="margin-top:12px;">
        <img src="img/selcom-payment.png" alt="Selcom Payment" onerror="this.parentElement.style.display='none'">
      </div>`;
  }

  // Mtaji
  const mtaji = APP.mtaji || 0;
  document.getElementById('st-mtaji-awali').textContent = fmt(mtaji);
  document.getElementById('st-mtaji-toka').textContent = fmt(totalLoaned);
  document.getElementById('st-mtaji-ingia').textContent = fmt(totalRepaid);
  const mp = mtaji > 0 ? Math.min(100, Math.round(totalLoaned / mtaji * 100)) : 0;
  document.getElementById('st-mtaji-pct').textContent = mp + '%';
  const mpb = document.getElementById('st-mtaji-prog');
  if (mpb) { mpb.style.width = (100 - mp) + '%'; mpb.style.background = mp > 80 ? 'var(--r1)' : mp > 50 ? 'var(--o1)' : 'var(--g1)'; }

  // Timeline
  document.getElementById('st-timeline').innerHTML = [
    ...payments.slice(0, 3).map(p => ({ i: '💵', t: `${p.client_name} alilipa ${fmt(p.amount)}`, d: p.date || '', c: 'var(--g2)' })),
    { i: '👤', t: 'Mteja mpya amesajiliwa', d: 'Hivi karibuni', c: 'var(--b2)' }
  ].map(x => `<div class="tl-item"><div class="tl-dot" style="background:${x.c};">${x.i}</div><div class="tl-body"><div class="tl-title">${x.t}</div><div class="tl-time">${x.d}</div></div></div>`).join('');

  // Chart
  setTimeout(() => {
    const ctx = document.getElementById('st-growth-chart');
    if (!ctx) return;
    if (APP.charts['st-gr']) APP.charts['st-gr'].destroy();
    APP.charts['st-gr'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun'],
        datasets: [
          { label: 'Mikopo', data: [1, 2, 2, 3, 4, clients.length], borderColor: '#3b82f6', tension: .4, fill: false },
          { label: 'Hai', data: [1, 1, 2, 2, 3, clients.filter(c => c.status === 'active').length], borderColor: '#2ECC71', tension: .4, fill: true, backgroundColor: 'rgba(46,204,113,.08)' }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#64748b', boxWidth: 12 } } },
        scales: {
          y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(0,0,0,.04)' } },
          x: { ticks: { color: '#64748b' }, grid: { display: false } }
        }
      }
    });
  }, 100);
}

export { renderSTDash };
