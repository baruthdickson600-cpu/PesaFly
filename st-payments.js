// ═══════════════════════════════════════════════════════════
// PESAFLY — Staff Payments (Malipo)
// ═══════════════════════════════════════════════════════════
import { APP } from './config.js';
import { dbInsert, dbUpdate } from './db.js';
import { fmt } from './ui.js';

function renderPayments() {
  const tb = document.getElementById('pay-history-tbody');
  if (!tb) return;
  tb.innerHTML = APP.payments.slice(0, 20).map(p => `<tr>
    <td class="bold" style="font-size:12px;">${p.client_name}</td>
    <td class="mono c-green">${fmt(p.amount)}</td>
    <td style="font-size:11px;">${p.receipt || ''}</td>
    <td style="font-size:11px;color:var(--t3);">${p.date || ''}</td>
  </tr>`).join('');
}

function searchPayClient() {
  const q = document.getElementById('pay-search').value.toLowerCase();
  const res = APP.clients.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q)).slice(0, 5);
  const d = document.getElementById('pay-search-results');
  if (!q || res.length === 0) { d.style.display = 'none'; return; }
  d.style.display = 'block';
  d.innerHTML = res.map(c => `<div style="padding:8px 12px;cursor:pointer;border-bottom:1px solid var(--c4);font-size:13px;" onclick="window._selectPayClient_id('${c.id}')" onmouseover="this.style.background='var(--c4)'" onmouseout="this.style.background=''">
    <div class="bold">${c.name}</div>
    <div style="font-size:11px;color:var(--t3);">Baki: ${fmt(Math.max(0, (c.total_repayable || c.loan_amount * 1.15) - (c.amount_paid || 0)))}</div>
  </div>`).join('');
}

function selectPayClient_id(id) {
  const c = APP.clients.find(x => x.id === id);
  if (c) selectPayClient(c);
}

function selectPayClient(c) {
  APP.selectedPayClient = c;
  document.getElementById('pay-search').value = c.name;
  document.getElementById('pay-search-results').style.display = 'none';
  document.getElementById('pay-sel-name').textContent = c.name + ' · ' + c.phone;
  document.getElementById('pay-sel-info').textContent = `Baki: ${fmt(Math.max(0, (c.total_repayable || c.loan_amount * 1.15) - (c.amount_paid || 0)))}`;
  document.getElementById('pay-selected').style.display = 'block';
  calcPayment();
}

function calcPayment() {
  const c = APP.selectedPayClient;
  const a = parseFloat(document.getElementById('pay-amount').value) || 0;
  if (!c || !a) { document.getElementById('pay-calc').style.display = 'none'; return; }
  const rem = Math.max(0, (c.total_repayable || c.loan_amount * 1.15) - (c.amount_paid || 0));
  document.getElementById('pc-before').textContent = fmt(rem);
  document.getElementById('pc-after').textContent = fmt(Math.max(0, rem - a));
  document.getElementById('pay-calc').style.display = 'block';
}

async function savePayment() {
  const c = APP.selectedPayClient;
  const a = parseFloat(document.getElementById('pay-amount').value);
  if (!c) { showPayMsg('⚠️ Chagua mteja!', 'err'); return; }
  if (!a || a <= 0) { showPayMsg('⚠️ Ingiza kiasi!', 'err'); return; }
  const receipt = document.getElementById('pay-receipt').value || 'RC-' + Date.now().toString().slice(-6);
  const today = new Date().toISOString().split('T')[0];
  const pay = { client_id: c.id, client_name: c.name, amount: a, receipt, date: today, staff_id: APP.staff?.id || 'demo' };
  APP.payments.unshift({ id: 'pay-' + Date.now(), ...pay });
  const ci = APP.clients.findIndex(x => x.id === c.id);
  if (ci >= 0) {
    APP.clients[ci].amount_paid = (APP.clients[ci].amount_paid || 0) + a;
    APP.selectedPayClient = APP.clients[ci];
  }
  await dbInsert('payments', pay);
  await dbUpdate('clients', c.id, { amount_paid: APP.clients[ci]?.amount_paid || a });
  showPayMsg(`✅ ${fmt(a)} yamerekodiwa kwa ${c.name}!`, 'ok');
  renderPayments();
  document.getElementById('pay-amount').value = '';
  document.getElementById('pay-receipt').value = '';
  document.getElementById('pay-calc').style.display = 'none';
}

function showPayMsg(msg, type) {
  const el = document.getElementById('pay-ok');
  el.className = `alert alert-${type === 'err' ? 'err' : 'ok'}`;
  el.textContent = msg;
  el.style.display = 'flex';
  setTimeout(() => el.style.display = 'none', 4000);
}

export { renderPayments, searchPayClient, selectPayClient_id, selectPayClient, calcPayment, savePayment };
