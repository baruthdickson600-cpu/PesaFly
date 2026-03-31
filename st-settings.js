// ═══════════════════════════════════════════════════════════
// PESAFLY — Staff Settings
// ═══════════════════════════════════════════════════════════
import { APP, db } from './config.js';
import { dbUpdate } from './db.js';
import { fmt, statusBadge, showLoading, closeModal } from './ui.js';

function renderSTSettings() {
  const staff = APP.staff;
  if (!staff) return;
  const days = staff.license_days_left || 0;
  const el = document.getElementById('st-leseni-info');
  if (el) el.innerHTML = '<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;"><span>Mpango</span><span class="bold">Msingi (TZS 13,000/mwezi)</span></div><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;"><span>Hali</span><span>' + statusBadge(staff.status) + '</span></div><div style="display:flex;justify-content:space-between;font-size:12px;"><span>Siku</span><span class="bold mono" style="color:' + (days < 7 ? 'var(--r1)' : 'var(--g1)') + ';">' + days + '</span></div>';
  if (staff.region) {
    const sel = document.getElementById('st-set-region');
    if (sel) { for (let i = 0; i < sel.options.length; i++) { if (sel.options[i].value === staff.region) { sel.selectedIndex = i; break; } } }
  }
}

async function saveStaffSettings() {
  const biz = document.getElementById('st-set-biz').value.trim();
  const owner = document.getElementById('st-set-owner').value.trim();
  const phone = document.getElementById('st-set-phone').value.trim();
  const region = document.getElementById('st-set-region').value;
  const pass = document.getElementById('st-set-pass').value;
  const pass2 = document.getElementById('st-set-pass2').value;
  if (!biz || !owner) { document.getElementById('settings-err').textContent = '⚠️ Jaza jina la biashara na mmiliki!'; document.getElementById('settings-err').style.display = 'flex'; return; }
  if (pass && pass.length < 6) { document.getElementById('settings-err').textContent = '⚠️ Neno 6+ herufi!'; document.getElementById('settings-err').style.display = 'flex'; return; }
  if (pass && pass !== pass2) { document.getElementById('settings-err').textContent = '⚠️ Maneno hayafanani!'; document.getElementById('settings-err').style.display = 'flex'; return; }
  document.getElementById('settings-err').style.display = 'none';
  showLoading(true);
  if (APP.staff) { APP.staff.biz_name = biz; APP.staff.owner_name = owner; APP.staff.phone = phone; APP.staff.region = region; }
  await dbUpdate('staff_profiles', APP.staff?.id, { biz_name: biz, owner_name: owner, phone, region });
  if (pass && pass.length >= 6) { const { error } = await db.auth.updateUser({ password: pass }); if (error) { showLoading(false); document.getElementById('settings-err').textContent = '❌ ' + error.message; document.getElementById('settings-err').style.display = 'flex'; return; } }
  showLoading(false);
  document.getElementById('sb-name').textContent = owner;
  document.getElementById('sb-sub').textContent = biz;
  document.getElementById('sb-avatar').textContent = biz.slice(0, 2).toUpperCase();
  document.getElementById('profile-name-big').textContent = owner;
  document.getElementById('st-set-pass').value = '';
  document.getElementById('st-set-pass2').value = '';
  document.getElementById('settings-ok').textContent = '✅ Mabadiliko yamehifadhiwa!';
  document.getElementById('settings-ok').style.display = 'flex';
  setTimeout(() => document.getElementById('settings-ok').style.display = 'none', 4000);
}

async function saveMtaji() {
  const v = parseFloat(document.getElementById('mtaji-input').value);
  if (!v || v <= 0) { alert('⚠️ Ingiza kiasi!'); return; }
  APP.mtaji = v;
  if (APP.staff) { APP.staff.mtaji = v; await dbUpdate('staff_profiles', APP.staff.id, { mtaji: v }); }
  document.getElementById('mtaji-ok').textContent = '✅ Mtaji wa ' + fmt(v) + ' umewekwa!';
  document.getElementById('mtaji-ok').style.display = 'flex';
  setTimeout(() => { document.getElementById('mtaji-ok').style.display = 'none'; closeModal('m-mtaji'); }, 2000);
}

export { renderSTSettings, saveStaffSettings, saveMtaji };
