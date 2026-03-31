// ═══════════════════════════════════════════════════════════
// PESAFLY — Authentication
// ═══════════════════════════════════════════════════════════
import { db, SA_EMAIL, SA_PASS, MONTHLY_FEE, TRIAL_DAYS, APP, DEMO } from './config.js';
import { dbInsert, dbUpdate } from './db.js';
import { showLoading, showErr, showScreen, closeModal } from './ui.js';

// Callbacks set by app.js
let onSALogin = null;
let onStaffLogin = null;
function setAuthCallbacks(saCallback, staffCallback) {
  onSALogin = saCallback;
  onStaffLogin = staffCallback;
}

// ── Switch Login Tab ──
function switchLoginTab(tab) {
  document.getElementById('rtab-sa').classList.toggle('on', tab === 'sa');
  document.getElementById('rtab-st').classList.toggle('on', tab === 'st');
  document.getElementById('lf-sa').style.display = tab === 'sa' ? 'block' : 'none';
  document.getElementById('lf-st').style.display = tab === 'st' ? 'block' : 'none';
}

// ── SA Login ──
async function loginSA() {
  const email = document.getElementById('sa_email').value.trim();
  const pass = document.getElementById('sa_pass').value;
  showLoading(true);
  const { data, error } = await db.auth.signInWithPassword({ email, password: pass });
  showLoading(false);
  if (error || !data.user) {
    if (email === SA_EMAIL && pass === SA_PASS) {
      APP.role = 'sa';
      APP.user = { email: SA_EMAIL, id: 'sa-admin' };
      if (onSALogin) await onSALogin();
      return;
    }
    showErr('sa-err', '❌ Barua pepe au neno la siri si sahihi!');
    return;
  }
  if (data.user.email !== SA_EMAIL) {
    showErr('sa-err', '❌ Akaunti hii si ya Super Admin!');
    await db.auth.signOut();
    return;
  }
  APP.role = 'sa';
  APP.user = data.user;
  if (onSALogin) await onSALogin();
}

// ── Staff Login ──
async function loginStaff() {
  const email = document.getElementById('st_email').value.trim();
  const pass = document.getElementById('st_pass').value;
  if (!email || !pass) { showErr('st-err', '⚠️ Jaza barua pepe na neno la siri!'); return; }
  showLoading(true);
  const { data, error } = await db.auth.signInWithPassword({ email, password: pass });
  showLoading(false);
  if (error || !data.user) {
    if (error?.message?.toLowerCase().includes('email')) {
      showErr('st-err', '⚠️ Barua pepe bado haijathibitishwa. Angalia inbox yako.');
      return;
    }
    const demo = DEMO.staff.find(s => s.email === email);
    if (demo && pass === 'staff123') {
      APP.role = 'staff'; APP.staff = demo; APP.user = { id: demo.id, email: demo.email };
      if (demo.status === 'locked') {
        document.getElementById('lock-biz-name').textContent = demo.biz_name;
        showScreen('s-lock');
        return;
      }
      if (onStaffLogin) await onStaffLogin();
      return;
    }
    showErr('st-err', '❌ Barua pepe au neno la siri si sahihi!');
    return;
  }
  if (data.user.email === SA_EMAIL) {
    showErr('st-err', '⚠️ Tumia kichupo cha Admin!');
    await db.auth.signOut();
    return;
  }
  APP.user = data.user;
  APP.role = 'staff';
  // Get profile
  let profile = null;
  const { data: pd } = await db.from('staff_profiles').select('*').eq('user_id', data.user.id).single();
  if (pd) { profile = pd; }
  else {
    const { data: be } = await db.from('staff_profiles').select('*').eq('email', email).single();
    if (be) {
      await dbUpdate('staff_profiles', be.id, { user_id: data.user.id });
      profile = { ...be, user_id: data.user.id };
    } else {
      const te = new Date(); te.setDate(te.getDate() + TRIAL_DAYS);
      profile = await dbInsert('staff_profiles', {
        user_id: data.user.id,
        biz_name: data.user.user_metadata?.biz_name || 'Biashara Yangu',
        owner_name: data.user.user_metadata?.owner_name || email.split('@')[0],
        email, plan: 'basic', status: 'trial',
        trial_days_left: TRIAL_DAYS, license_days_left: TRIAL_DAYS,
        trial_end: te.toISOString(), mtaji: 0, clients_count: 0, monthly_fee: MONTHLY_FEE
      });
      if (!profile) {
        showErr('st-err', '❌ Profile haipatikani. Wasiliana na Admin.');
        await db.auth.signOut();
        return;
      }
    }
  }
  APP.staff = profile;
  if (APP.staff.status === 'locked') {
    document.getElementById('lock-biz-name').textContent = APP.staff.biz_name;
    showScreen('s-lock');
    return;
  }
  if (onStaffLogin) await onStaffLogin();
}

// ── Register Staff ──
async function registerStaff() {
  const biz = document.getElementById('reg_biz').value.trim();
  const owner = document.getElementById('reg_owner').value.trim();
  const email = document.getElementById('reg_email').value.trim();
  const pass = document.getElementById('reg_pass').value;
  const pass2 = document.getElementById('reg_pass2').value;
  const simu = document.getElementById('reg_simu').value.trim();
  const mkoa = document.getElementById('reg_mkoa').value;
  if (!biz || !owner || !email || !pass) { showErr('reg-err', '⚠️ Jaza mashamba yote!'); return; }
  if (pass !== pass2) { showErr('reg-err', '⚠️ Maneno ya siri hayafanani!'); return; }
  if (pass.length < 6) { showErr('reg-err', '⚠️ Neno la siri liwe na herufi 6+!'); return; }
  showLoading(true);
  const { data, error } = await db.auth.signUp({ email, password: pass, options: { data: { biz_name: biz, owner_name: owner } } });
  if (error) { showLoading(false); showErr('reg-err', '❌ ' + (error.message || 'Hitilafu')); return; }
  if (!data.user) { showLoading(false); showErr('reg-err', '❌ Imeshindwa kuunda akaunti.'); return; }
  const te = new Date(); te.setDate(te.getDate() + TRIAL_DAYS);
  const saved = await dbInsert('staff_profiles', {
    user_id: data.user.id, biz_name: biz, owner_name: owner, email, phone: simu,
    region: mkoa, plan: 'basic', status: 'trial',
    trial_days_left: TRIAL_DAYS, license_days_left: TRIAL_DAYS,
    trial_end: te.toISOString(), mtaji: 0, clients_count: 0, monthly_fee: MONTHLY_FEE
  });
  showLoading(false);
  document.getElementById('reg-err').style.display = 'none';
  document.getElementById('reg-ok').textContent = `✅ Umesajiliwa! Una siku ${TRIAL_DAYS} za kujaribu. Ingia sasa kwa: ${email}`;
  document.getElementById('reg-ok').style.display = 'flex';
  // Ongeza kwenye APP.allStaff ili SA aone mara moja
  const newRec = {
    id: saved?.id || ('new-' + Date.now()), user_id: data.user.id,
    biz_name: biz, owner_name: owner, email, phone: simu, region: mkoa,
    plan: 'basic', status: 'trial', trial_days_left: TRIAL_DAYS,
    license_days_left: TRIAL_DAYS, clients_count: 0, created_at: new Date().toISOString()
  };
  APP.allStaff.push(newRec);
  setTimeout(() => {
    closeModal('m-register');
    document.getElementById('reg-ok').style.display = 'none';
    switchLoginTab('st');
    document.getElementById('st_email').value = email;
    document.getElementById('st_pass').focus();
  }, 3000);
}

// ── Lock/Unlock ──
function backToLogin() { showScreen('s-login'); }

async function tryUnlock() {
  const token = document.getElementById('token-input').value.trim().toUpperCase();
  if (token.length !== 8) { showErr('token-err', '⚠️ Tokeni lazima iwe na herufi 8!'); return; }
  showLoading(true);
  const { data: tokens } = await db.from('unlock_tokens').select('*').eq('token_code', token).eq('status', 'active');
  if (!tokens || tokens.length === 0) {
    const dt = DEMO.tokens.find(t => t.token_code === token && t.status === 'active');
    if (!dt) { showLoading(false); showErr('token-err', '❌ Tokeni si sahihi au imetumika!'); return; }
    dt.status = 'used';
    if (APP.staff) APP.staff.status = 'active';
    showLoading(false);
    if (onStaffLogin) await onStaffLogin();
    return;
  }
  await dbUpdate('unlock_tokens', tokens[0].id, { status: 'used', used_at: new Date().toISOString() });
  if (APP.staff) {
    await dbUpdate('staff_profiles', APP.staff.id, { status: 'active', license_days_left: tokens[0].days });
    APP.staff.status = 'active';
    APP.staff.license_days_left = tokens[0].days;
  }
  showLoading(false);
  if (onStaffLogin) await onStaffLogin();
}

// ── Logout ──
async function logout() {
  if (!confirm('Kutoka?')) return;
  await db.auth.signOut();
  // Reset APP state
  Object.assign(APP, {
    role: null, user: null, staff: null, clients: [], loans: [], payments: [],
    tokens: [], allStaff: [], allClients: [], allPayments: [],
    selectedPayClient: null, selectedStmtClient: null, mtaji: 0,
    charts: {}, notifs: [], loanApplications: [], settings: {}
  });
  showScreen('s-login');
}

// ── Add Staff by SA ──
async function addStaffBySA() {
  const biz = document.getElementById('as_biz').value.trim();
  const owner = document.getElementById('as_owner').value.trim();
  const email = document.getElementById('as_email').value.trim();
  const pass = document.getElementById('as_pass').value || 'pesafly123';
  if (!biz || !owner || !email) { showErr('as-err', '⚠️ Jaza mashamba yote!'); return; }
  showLoading(true);
  const { data: authData } = await db.auth.signUp({ email, password: pass, options: { data: { biz_name: biz, owner_name: owner } } });
  const te = new Date(); te.setDate(te.getDate() + TRIAL_DAYS);
  const profileData = {
    user_id: authData?.user?.id || null, biz_name: biz, owner_name: owner,
    email, phone: document.getElementById('as_simu').value,
    plan: 'basic', status: 'trial', trial_days_left: TRIAL_DAYS,
    license_days_left: TRIAL_DAYS, trial_end: te.toISOString(),
    mtaji: 0, clients_count: 0, monthly_fee: MONTHLY_FEE
  };
  const saved = await dbInsert('staff_profiles', profileData);
  showLoading(false);
  const newS = { id: saved?.id || ('sa-' + Date.now()), ...profileData, created_at: new Date().toISOString() };
  APP.allStaff.push(newS);
  document.getElementById('as-ok').textContent = `✅ ${biz} imesajiliwa! Trial siku ${TRIAL_DAYS}.`;
  document.getElementById('as-ok').style.display = 'flex';
  document.getElementById('as-err').style.display = 'none';
  setTimeout(() => { closeModal('m-add-staff'); document.getElementById('as-ok').style.display = 'none'; }, 2500);
}

export {
  switchLoginTab, loginSA, loginStaff, registerStaff,
  backToLogin, tryUnlock, logout, addStaffBySA, setAuthCallbacks
};
