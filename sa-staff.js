// ═══════════════════════════════════════════════════════════
// PESAFLY — SA Staff Management
// ═══════════════════════════════════════════════════════════
import { APP, MONTHLY_FEE, TRIAL_DAYS } from './config.js';
import { dbUpdate } from './db.js';
import { fmt, statusBadge, openDrawer, closeDrawer } from './ui.js';
import { goPage } from './nav.js';
import { renderSADash } from './sa-dashboard.js';

let staffFilter = '';

function filterStaff(f) {
  staffFilter = f;
  renderSAStaff();
}

function renderSAStaff() {
  const all = APP.allStaff;
  const filtered = staffFilter ? all.filter(s => {
    if (staffFilter === 'active') return s.status === 'active' || s.status === 'trial';
    if (staffFilter === 'locked') return s.status === 'locked';
    return true;
  }) : all;

  document.getElementById('sa-s-hai').textContent = all.filter(s => s.status === 'active').length + ' Hai';
  document.getElementById('sa-s-lock').textContent = all.filter(s => s.status === 'locked').length + ' Waliofungwa';
  document.getElementById('sa-s-trial').textContent = all.filter(s => s.status === 'trial').length + ' Trial';

  document.getElementById('sa-staff-tbody').innerHTML = filtered.map(s => `<tr>
    <td><div class="bold">${s.biz_name}</div><div style="font-size:11px;color:var(--t3);">${s.owner_name}</div></td>
    <td style="font-size:12px;">${s.email}</td><td><span class="badge badge-purple">Msingi</span></td>
    <td style="font-size:12px;color:${(s.license_days_left || 0) < 7 ? 'var(--r1)' : 'var(--t3)'};">${s.status === 'trial' ? `🔑 Trial (${s.trial_days_left || TRIAL_DAYS} siku)` : `${s.license_days_left || 0} siku`}</td>
    <td class="bold">${s.clients_count || 0}</td><td>${statusBadge(s.status)}</td>
    <td style="display:flex;gap:5px;flex-wrap:wrap;">
      ${s.status === 'locked' ? `<button class="btn btn-primary btn-xs" onclick="window._prepareToken('${s.id}')">🔓</button>` : `<button class="btn btn-danger btn-xs" onclick="window._saLockStaff('${s.id}')">🔒</button>`}
      <button class="btn btn-ghost btn-xs" onclick="window._showStaffDetail('${s.id}')">👁️</button>
      <button class="btn btn-xs" style="background:var(--o2);color:var(--o1);" onclick="window._prepareToken('${s.id}')">🔑</button>
    </td></tr>`).join('');
}

async function saLockStaff(id) {
  if (!confirm('Funga staff huyu?')) return;
  const s = APP.allStaff.find(x => x.id === id);
  if (s) { s.status = 'locked'; s.license_days_left = 0; }
  await dbUpdate('staff_profiles', id, { status: 'locked', license_days_left: 0 });
  renderSAStaff();
  renderSADash();
}

function prepareToken(id) {
  goPage('p-sa-tokens');
  setTimeout(() => {
    const sel = document.getElementById('tk-staff-sel');
    if (sel) sel.value = id;
  }, 100);
}

function showStaffDetail(id) {
  const s = APP.allStaff.find(x => x.id === id);
  if (!s) return;
  openDrawer(`
    <div style="margin-bottom:20px;"><div style="font-size:20px;font-weight:800;color:var(--p1);">${s.biz_name}</div><div style="font-size:13px;color:var(--t3);">${s.owner_name}</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px;">
      <div style="background:var(--c3);border:1px solid var(--c4);border-radius:9px;padding:12px;"><div style="font-size:10px;color:var(--t3);">Email</div><div class="bold" style="font-size:12px;">${s.email}</div></div>
      <div style="background:var(--c3);border:1px solid var(--c4);border-radius:9px;padding:12px;"><div style="font-size:10px;color:var(--t3);">Simu</div><div class="bold" style="font-size:13px;">${s.phone || '—'}</div></div>
      <div style="background:var(--c3);border:1px solid var(--c4);border-radius:9px;padding:12px;"><div style="font-size:10px;color:var(--t3);">Wateja</div><div class="bold" style="font-size:18px;">${s.clients_count || 0}</div></div>
      <div style="background:var(--c3);border:1px solid var(--c4);border-radius:9px;padding:12px;"><div style="font-size:10px;color:var(--t3);">Leseni</div><div class="bold" style="font-size:18px;color:${(s.license_days_left || 0) < 7 ? 'var(--r1)' : 'var(--g1)'};">${s.license_days_left || 0} siku</div></div>
      <div style="background:var(--c3);border:1px solid var(--c4);border-radius:9px;padding:12px;"><div style="font-size:10px;color:var(--t3);">Hali</div><div>${statusBadge(s.status)}</div></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;">
      <button class="btn btn-ghost btn-sm" onclick="window._extendLicense('${s.id}')">⏳ Ongeza Siku</button>
      ${s.status === 'locked' ? `<button class="btn btn-primary btn-sm" onclick="window._prepareToken('${s.id}');window._closeDrawer()">🔑 Toa Tokeni</button>` : `<button class="btn btn-danger btn-sm" onclick="window._saLockStaff('${s.id}');window._closeDrawer()">🔒 Funga</button>`}
    </div>`);
}

async function extendLicense(id) {
  const days = prompt('Ongeza siku ngapi?', '30');
  if (!days) return;
  const s = APP.allStaff.find(x => x.id === id);
  if (s) { s.license_days_left = (s.license_days_left || 0) + parseInt(days); s.status = 'active'; }
  await dbUpdate('staff_profiles', id, { license_days_left: s?.license_days_left, status: 'active' });
  renderSAStaff();
  renderSADash();
  closeDrawer();
  alert(`✅ Siku ${days} zimeongezwa kwa ${s?.biz_name}`);
}

// ── SA All Clients ──
function renderSAAllClients(list) {
  const all = list || (APP.allClients || []);
  const staffMap = {};
  (APP.allStaff || []).forEach(s => { staffMap[s.id] = s.biz_name; if (s.user_id) staffMap[s.user_id] = s.biz_name; });
  const sub = document.getElementById('sa-allc-sub');
  if (sub) sub.textContent = `Wateja ${all.length} wote wa platform`;
  const cnb = document.getElementById('sa-clients-nb');
  if (cnb) cnb.textContent = all.length || '';
  const tb = document.getElementById('sa-allc-tbody');
  if (!tb) return;
  if (all.length === 0) { tb.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--t3);padding:24px;">Hakuna wateja bado</td></tr>'; return; }
  tb.innerHTML = all.map((c, i) => {
    const rem = Math.max(0, (c.total_repayable || c.loan_amount * 1.15) - (c.amount_paid || 0));
    return `<tr><td style="font-size:11px;color:var(--t3);">${i + 1}</td><td><div class="bold">${c.name}</div><div style="font-size:11px;color:var(--t3);">${c.region || ''}</div></td><td style="font-size:12px;">${c.phone}</td><td><span class="badge badge-purple" style="font-size:10px;">${staffMap[c.staff_id] || '—'}</span></td><td class="mono bold">${fmt(c.loan_amount || 0)}</td><td class="mono c-green">${fmt(c.amount_paid || 0)}</td><td class="mono c-red bold">${fmt(rem)}</td><td>${statusBadge(c.status)}</td></tr>`;
  }).join('');
}

function saFilterClients() {
  const q = document.getElementById('sa-allc-search').value.toLowerCase();
  renderSAAllClients((APP.allClients || []).filter(c => c.name?.toLowerCase().includes(q) || c.phone?.includes(q)));
}

export { renderSAStaff, filterStaff, saLockStaff, prepareToken, showStaffDetail, extendLicense, renderSAAllClients, saFilterClients };
