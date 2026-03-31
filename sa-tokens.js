// ═══════════════════════════════════════════════════════════
// PESAFLY — SA Token Management
// ═══════════════════════════════════════════════════════════
import { APP } from './config.js';
import { dbInsert } from './db.js';

function renderTokens() {
  const sel = document.getElementById('tk-staff-sel');
  if (!sel) return;
  sel.innerHTML = '<option value="">-- Chagua Staff --</option>' +
    APP.allStaff.map(s => `<option value="${s.id}">${s.biz_name} (${s.status === 'locked' ? '🔒 Imefungwa' : '⚠️ ' + s.status})</option>`).join('');
  renderTokenHistory();
}

async function generateToken() {
  const staffId = document.getElementById('tk-staff-sel').value;
  if (!staffId) { alert('⚠️ Chagua staff!'); return; }
  const s = APP.allStaff.find(x => x.id === staffId);
  const days = parseInt(document.getElementById('tk-days').value);
  const reason = document.getElementById('tk-reason').value;
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let token = '';
  for (let i = 0; i < 8; i++) token += chars[Math.floor(Math.random() * chars.length)];
  const exp = new Date();
  exp.setDate(exp.getDate() + days);
  const rec = { staff_id: staffId, staff_name: s?.biz_name, token_code: token, days, reason, expires_at: exp.toISOString(), status: 'active' };
  const saved = await dbInsert('unlock_tokens', rec);
  APP.tokens.unshift(saved || { ...rec, id: 'tk-' + Date.now(), created_at: new Date().toISOString() });
  document.getElementById('token-display').textContent = token;
  document.getElementById('token-exp-info').textContent = `Inaisha: ${exp.toLocaleDateString('sw-TZ')} · Siku ${days}`;
  document.getElementById('token-result').style.display = 'block';
  renderTokenHistory();
}

function renderTokenHistory() {
  const tb = document.getElementById('token-history-tbody');
  if (!tb) return;
  tb.innerHTML = APP.tokens.map(t => `<tr>
    <td class="bold" style="font-size:12px;">${t.staff_name || '—'}</td>
    <td><span class="mono bold" style="font-size:16px;letter-spacing:4px;color:var(--primary);">${t.token_code}</span></td>
    <td style="font-size:11px;">${t.days} siku</td>
    <td style="font-size:11px;color:var(--t3);">${new Date(t.created_at).toLocaleDateString()}</td>
    <td>${t.status === 'active' ? '<span class="badge badge-green">✅ Hai</span>' : '<span class="badge badge-gray">Imetumika</span>'}</td>
  </tr>`).join('');
}

function copyToken() {
  const t = document.getElementById('token-display').textContent;
  navigator.clipboard?.writeText(t);
  alert(`📋 Tokeni ${t} imenakiliwa!`);
}

export { renderTokens, generateToken, renderTokenHistory, copyToken };
