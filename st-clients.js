// ═══════════════════════════════════════════════════════════
// PESAFLY — Staff Clients (Wateja)
// ═══════════════════════════════════════════════════════════
import { APP } from './config.js';
import { dbInsert, dbUpdate } from './db.js';
import { fmt, clientStatusBadge, openDrawer, closeDrawer, showModal, closeModal } from './ui.js';
import { goPage } from './nav.js';

// ── Render Clients Table ──
function renderClients(list) {
  const clients = list || APP.clients;
  const count = document.getElementById('st-wt-count');
  if (count) count.textContent = `${clients.length} wateja`;
  const tb = document.getElementById('st-wt-tbody');
  if (!tb) return;
  tb.innerHTML = clients.map(c => {
    const rem = (c.total_repayable || c.loan_amount * 1.15) - (c.amount_paid || 0);
    return `<tr>
      <td style="font-size:11px;color:var(--t3);">${(c.id || '').slice(0, 6)}</td>
      <td><div style="display:flex;align-items:center;gap:8px;"><div class="avatar" style="background:var(--c3);color:var(--primary);">${c.name.split(' ').map(n => n[0]).join('')}</div><div><div class="bold" style="cursor:pointer;color:var(--primary);" onclick="window._openClientProfile('${c.id}')">${c.name}</div><div style="font-size:11px;color:var(--t3);">${c.region || ''}</div></div></div></td>
      <td style="font-size:12px;">${c.phone}</td><td class="mono bold">${fmt(c.loan_amount)}</td>
      <td><span class="c-red mono">${fmt(Math.max(0, rem))}</span></td>
      <td>${c.days_remaining < 0 ? `<span class="c-red bold">${Math.abs(c.days_remaining)}d+</span>` : c.days_remaining}</td>
      <td>${clientStatusBadge(c.status)}</td>
      <td style="display:flex;gap:4px;">
        <button class="btn btn-ghost btn-xs" onclick="window._openClientProfile('${c.id}')">👁️</button>
        ${c.status === 'locked' ? `<button class="btn btn-xs" style="background:var(--g2);color:var(--primary);" onclick="window._unlockClient('${c.id}')">🔓</button>` : `<button class="btn btn-danger btn-xs" onclick="window._lockClient('${c.id}')">🔒</button>`}
      </td></tr>`;
  }).join('');
}

function searchClients() {
  const q = document.getElementById('wt-search').value.toLowerCase();
  renderClients(APP.clients.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q)));
}

function filterClients(s) {
  renderClients(s ? APP.clients.filter(c => c.status === s) : APP.clients);
}

function lockClient(id) {
  const c = APP.clients.find(x => x.id === id);
  if (c) c.status = 'locked';
  dbUpdate('clients', id, { status: 'locked' });
  renderClients();
}

function unlockClient(id) {
  const c = APP.clients.find(x => x.id === id);
  if (c) c.status = 'active';
  dbUpdate('clients', id, { status: 'active' });
  renderClients();
}

// ── Client Profile Drawer ──
function openClientProfile(id) {
  const c = APP.clients.find(x => x.id === id);
  if (!c) return;
  APP.selectedStmtClient = c;
  const rem = (c.total_repayable || c.loan_amount * 1.15) - (c.amount_paid || 0);
  const cp = APP.payments.filter(p => p.client_id === id || p.client_name === c.name);
  const pct = Math.min(100, Math.round((c.amount_paid || 0) / (c.total_repayable || c.loan_amount * 1.15) * 100));
  openDrawer(`
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
      <div style="width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--primary-dark));display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;color:#fff;">${c.name.split(' ').map(n => n[0]).join('')}</div>
      <div><div style="font-size:18px;font-weight:800;">${c.name}</div><div style="font-size:12px;color:var(--t3);">${c.phone} · ${c.region || ''}</div></div>
      <div style="margin-left:auto;">${clientStatusBadge(c.status)}</div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;">
      <div style="background:var(--c3);border:1px solid var(--c4);border-radius:9px;padding:12px;"><div style="font-size:10px;color:var(--t3);">Mkopo</div><div class="mono bold" style="font-size:15px;">${fmt(c.loan_amount)}</div></div>
      <div style="background:var(--c3);border:1px solid var(--c4);border-radius:9px;padding:12px;"><div style="font-size:10px;color:var(--t3);">Jumla</div><div class="mono bold" style="font-size:15px;">${fmt(c.total_repayable || c.loan_amount * 1.15)}</div></div>
      <div style="background:var(--c3);border:1px solid var(--c4);border-radius:9px;padding:12px;"><div style="font-size:10px;color:var(--t3);">Amelipa</div><div class="mono c-green bold" style="font-size:15px;">${fmt(c.amount_paid || 0)}</div></div>
      <div style="background:var(--c3);border:1px solid var(--c4);border-radius:9px;padding:12px;"><div style="font-size:10px;color:var(--t3);">Baki</div><div class="mono c-red bold" style="font-size:15px;">${fmt(Math.max(0, rem))}</div></div>
    </div>
    <div style="margin-bottom:14px;"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;"><span>Maendeleo</span><span class="bold">${pct}%</span></div><div class="prog-bar" style="height:8px;"><div class="prog-fill" style="width:${pct}%;background:${pct > 70 ? 'var(--g1)' : pct > 40 ? 'var(--o1)' : 'var(--r1)'};"></div></div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px;">
      <button class="btn btn-primary btn-sm" onclick="window._quickPayment('${id}')">💵 Lipa</button>
      <button class="btn btn-ghost btn-sm" onclick="window._openStatement('${id}')">📄 Statement</button>
    </div>
    <div style="font-size:13px;font-weight:700;margin-bottom:8px;">📜 Historia ya Malipo</div>
    ${cp.length === 0 ? '<div style="font-size:12px;color:var(--t3);text-align:center;padding:14px;">Hakuna malipo bado</div>' : `<table style="width:100%;"><thead><tr><th>Tarehe</th><th>Kiasi</th><th>Risiti</th></tr></thead><tbody>${cp.map(p => `<tr><td style="font-size:11px;">${p.date || ''}</td><td class="mono c-green">${fmt(p.amount)}</td><td style="font-size:11px;">${p.receipt || ''}</td></tr>`).join('')}</tbody></table>`}`);
}

function quickPayment(cid) {
  closeDrawer();
  goPage('p-st-malipo');
  setTimeout(() => {
    const c = APP.clients.find(x => x.id === cid);
    if (c) window._selectPayClient(c);
  }, 200);
}

function openStatement(cid) {
  const c = APP.clients.find(x => x.id === cid);
  APP.selectedStmtClient = c;
  document.getElementById('stmt-client-name').textContent = 'Mteja: ' + (c?.name || '—');
  const t = new Date().toISOString().split('T')[0];
  const s = new Date(); s.setMonth(s.getMonth() - 6);
  document.getElementById('stmt-from').value = s.toISOString().split('T')[0];
  document.getElementById('stmt-to').value = t;
  closeDrawer();
  showModal('m-statement');
}

// ── Client Registration ──
function calcLoan() {
  const k = parseFloat(document.getElementById('ns_kiasi').value) || 0;
  const m = parseInt(document.getElementById('ns_muda').value) || 6;
  if (!k) { document.getElementById('loan-calc').style.display = 'none'; return; }
  const r = k * 0.15, j = k + r;
  document.getElementById('lc_k').textContent = fmt(k);
  document.getElementById('lc_r').textContent = fmt(r);
  document.getElementById('lc_j').textContent = fmt(j);
  document.getElementById('lc_m').textContent = fmt(Math.round(j / m));
  document.getElementById('loan-calc').style.display = 'block';
}

async function saveClient() {
  const j1 = document.getElementById('ns_j1').value.trim();
  const j2 = document.getElementById('ns_j2').value.trim();
  const simu = document.getElementById('ns_simu').value.trim();
  const kiasi = parseFloat(document.getElementById('ns_kiasi').value);
  if (!j1 || !j2 || !simu) { alert('⚠️ Jaza jina na simu!'); return; }
  if (!kiasi || kiasi <= 0) { alert('⚠️ Ingiza kiasi!'); return; }
  const muda = parseInt(document.getElementById('ns_muda').value) || 6;
  const due = new Date(); due.setDate(due.getDate() + muda * 30);
  const client = {
    name: j1 + ' ' + j2, phone: simu,
    region: document.getElementById('ns_mkoa').value,
    job: document.getElementById('ns_kazi').value,
    nin: document.getElementById('ns_nin').value,
    guarantor_name: document.getElementById('ns_mdh_j').value,
    guarantor_phone: document.getElementById('ns_mdh_s').value,
    loan_amount: kiasi, total_repayable: kiasi * 1.15,
    amount_paid: 0, months: muda, days_remaining: muda * 30,
    status: 'active', due_date: due.toISOString().split('T')[0],
    staff_id: APP.staff?.id || APP.staff?.user_id || 'demo'
  };
  const saved = await dbInsert('clients', client);
  APP.clients.push({ id: saved?.id || ('c-' + Date.now()), ...client, created_at: new Date().toISOString() });
  if (APP.staff) {
    APP.staff.clients_count = (APP.staff.clients_count || 0) + 1;
    dbUpdate('staff_profiles', APP.staff.id, { clients_count: APP.staff.clients_count });
  }
  document.getElementById('sajili-ok').textContent = `✅ ${j1} ${j2} amesajiliwa!`;
  document.getElementById('sajili-ok').style.display = 'flex';
  clearClientForm();
  setTimeout(() => document.getElementById('sajili-ok').style.display = 'none', 4000);
}

function clearClientForm() {
  ['ns_j1', 'ns_j2', 'ns_simu', 'ns_nin', 'ns_kazi', 'ns_kiasi', 'ns_madh', 'ns_mdh_j', 'ns_mdh_s'].forEach(id => {
    const el = document.getElementById(id); if (el) el.value = '';
  });
  document.getElementById('loan-calc').style.display = 'none';
}

// ── Locked Clients ──
function renderLocked() {
  const locked = APP.clients.filter(c => c.status === 'locked');
  document.getElementById('locked-count').textContent = `${locked.length} waliofungwa`;
  document.getElementById('locked-tbody').innerHTML = locked.length === 0
    ? '<tr><td colspan="5" style="text-align:center;color:var(--t3);padding:24px;">🎉 Hakuna!</td></tr>'
    : locked.map(c => `<tr>
        <td><div class="bold" style="cursor:pointer;color:var(--r1);" onclick="window._openClientProfile('${c.id}')">${c.name}</div></td>
        <td style="font-size:12px;">${c.phone}</td>
        <td class="mono c-red bold">${fmt(Math.max(0, (c.total_repayable || c.loan_amount * 1.15) - (c.amount_paid || 0)))}</td>
        <td class="c-red bold">${Math.abs(c.days_remaining || 0)}d+</td>
        <td><button class="btn btn-xs" style="background:var(--g2);color:var(--primary);" onclick="window._unlockClient('${c.id}')">🔓 Fungua</button></td>
      </tr>`).join('');
}

function lockAllOverdue() {
  if (!confirm('Funga WOTE waliochelewa?')) return;
  APP.clients.forEach(c => {
    if (c.days_remaining < 0 && c.status !== 'locked') {
      c.status = 'locked';
      dbUpdate('clients', c.id, { status: 'locked' });
    }
  });
  renderLocked();
}

// ── Statement PDF ──
function previewStatement() {
  const c = APP.selectedStmtClient; if (!c) return;
  const from = document.getElementById('stmt-from').value;
  const to = document.getElementById('stmt-to').value;
  const pays = APP.payments.filter(p => {
    const d = p.date?.split('T')[0] || p.date;
    return (p.client_id === c.id || p.client_name === c.name) && d >= from && d <= to;
  });
  const tp = pays.reduce((s, p) => s + (p.amount || 0), 0);
  const rem = Math.max(0, (c.total_repayable || c.loan_amount * 1.15) - (c.amount_paid || 0));
  document.getElementById('stmt-preview-content').innerHTML = `
    <div style="font-size:12px;display:flex;flex-direction:column;gap:6px;">
      <div style="display:flex;justify-content:space-between;"><span>Jina:</span><span class="bold">${c.name}</span></div>
      <div style="display:flex;justify-content:space-between;"><span>Kipindi:</span><span class="bold">${from} — ${to}</span></div>
      <div style="display:flex;justify-content:space-between;"><span>Mkopo:</span><span class="mono bold">${fmt(c.loan_amount)}</span></div>
      <div style="display:flex;justify-content:space-between;"><span>Malipo:</span><span class="mono c-green bold">${fmt(tp)}</span></div>
      <div style="display:flex;justify-content:space-between;"><span>Baki:</span><span class="mono c-red bold">${fmt(rem)}</span></div>
    </div>`;
  document.getElementById('stmt-preview').style.display = 'block';
}

async function downloadStatement() {
  const c = APP.selectedStmtClient;
  if (!c) { alert('⚠️ Chagua mteja!'); return; }
  const from = document.getElementById('stmt-from').value;
  const to = document.getElementById('stmt-to').value;
  const pays = APP.payments.filter(p => {
    const d = p.date?.split('T')[0] || p.date;
    return (p.client_id === c.id || p.client_name === c.name) && d >= from && d <= to;
  });
  const rem = Math.max(0, (c.total_repayable || c.loan_amount * 1.15) - (c.amount_paid || 0));
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let y = 20;
  doc.setFontSize(18); doc.setFont('helvetica', 'bold');
  doc.setTextColor(46, 204, 113); doc.text('PesaFly — ' + (APP.staff?.biz_name || ''), 20, y);
  y += 8; doc.setFontSize(11); doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139); doc.text('TAARIFA YA MAREJESHO', 20, y);
  y += 12; doc.setTextColor(0, 0, 0); doc.setFontSize(12);
  doc.text(`Jina: ${c.name}`, 20, y); y += 6;
  doc.text(`Simu: ${c.phone}`, 20, y); y += 6;
  doc.text(`Kipindi: ${from} — ${to}`, 20, y); y += 10;
  doc.text(`Mkopo: ${fmt(c.loan_amount)}`, 20, y); y += 6;
  doc.text(`Jumla: ${fmt(c.total_repayable || c.loan_amount * 1.15)}`, 20, y); y += 6;
  doc.setTextColor(239, 68, 68); doc.text(`Baki: ${fmt(rem)}`, 20, y);
  y += 10; doc.setTextColor(0, 0, 0); doc.text(`Malipo (${pays.length}):`, 20, y); y += 6;
  pays.forEach((p, i) => {
    doc.text(`${i + 1}. ${p.date || '—'} — ${fmt(p.amount)} — ${p.receipt || ''}`, 25, y);
    y += 5; if (y > 270) { doc.addPage(); y = 20; }
  });
  doc.save(`Statement_${c.name.replace(/\s+/g, '_')}.pdf`);
  closeModal('m-statement');
}

export {
  renderClients, searchClients, filterClients, lockClient, unlockClient,
  openClientProfile, quickPayment, openStatement,
  calcLoan, saveClient, clearClientForm,
  renderLocked, lockAllOverdue,
  previewStatement, downloadStatement
};
