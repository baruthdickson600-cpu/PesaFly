// ═══════════════════════════════════════════════════════════
// PESAFLY — Main Application (Entry Point)
// ═══════════════════════════════════════════════════════════
import { db, SA_EMAIL, APP, DEMO, MONTHLY_FEE } from './config.js';
import { dbInsert, dbUpdate } from './db.js';
import { showLoading, showScreen, showModal, closeModal, closeDrawer, setDate, toggleNotif, fmt } from './ui.js';
import { goPage, topCTA, setupSAUI, setupStaffUI, setPageDataLoader } from './nav.js';
import { switchLoginTab, loginSA, loginStaff, registerStaff, backToLogin, tryUnlock, logout, addStaffBySA, setAuthCallbacks } from './auth.js';
import { renderSADash } from './sa-dashboard.js';
import { renderSAStaff, filterStaff, saLockStaff, prepareToken, showStaffDetail, extendLicense, renderSAAllClients, saFilterClients } from './sa-staff.js';
import { renderTokens, generateToken, copyToken } from './sa-tokens.js';
import { renderSAReports } from './sa-reports.js';
import { renderSTDash } from './st-dashboard.js';
import { renderClients, searchClients, filterClients, lockClient, unlockClient, openClientProfile, quickPayment, openStatement, calcLoan, saveClient, clearClientForm, renderLocked, lockAllOverdue, previewStatement, downloadStatement } from './st-clients.js';
import { renderLoans, filterLoans, calcNLoan, saveLoan, populateClientDropdowns, badiliOmbiTab, calcMjasiriamali, calcMfanyakazi, submitMjasiriamali, submitMfanyakazi } from './st-loans.js';
import { renderPayments, searchPayClient, selectPayClient_id, selectPayClient, calcPayment, savePayment } from './st-payments.js';
import { renderSTReports } from './st-reports.js';
import { renderSTSettings, saveStaffSettings, saveMtaji } from './st-settings.js';

// ═══ EXPOSE TO WINDOW ═══
window._goPage = goPage;
window._topCTA = topCTA;
window._switchLoginTab = switchLoginTab;
window._loginSA = loginSA;
window._loginStaff = loginStaff;
window._registerStaff = registerStaff;
window._backToLogin = backToLogin;
window._tryUnlock = tryUnlock;
window._logout = logout;
window._addStaffBySA = addStaffBySA;
window._toggleNotif = toggleNotif;
window._showModal = showModal;
window._closeModal = closeModal;
window._closeDrawer = closeDrawer;
window._filterStaff = filterStaff;
window._saLockStaff = saLockStaff;
window._prepareToken = prepareToken;
window._showStaffDetail = showStaffDetail;
window._extendLicense = extendLicense;
window._saFilterClients = saFilterClients;
window._generateToken = generateToken;
window._copyToken = copyToken;
window._searchClients = searchClients;
window._filterClients = filterClients;
window._lockClient = lockClient;
window._unlockClient = unlockClient;
window._openClientProfile = openClientProfile;
window._quickPayment = quickPayment;
window._openStatement = openStatement;
window._calcLoan = calcLoan;
window._saveClient = saveClient;
window._clearClientForm = clearClientForm;
window._lockAllOverdue = lockAllOverdue;
window._previewStatement = previewStatement;
window._downloadStatement = downloadStatement;
window._filterLoans = filterLoans;
window._calcNLoan = calcNLoan;
window._saveLoan = saveLoan;
window._badiliOmbiTab = badiliOmbiTab;
window._calcMjasiriamali = calcMjasiriamali;
window._calcMfanyakazi = calcMfanyakazi;
window._submitMjasiriamali = submitMjasiriamali;
window._submitMfanyakazi = submitMfanyakazi;
window._searchPayClient = searchPayClient;
window._selectPayClient_id = selectPayClient_id;
window._selectPayClient = selectPayClient;
window._calcPayment = calcPayment;
window._savePayment = savePayment;
window._saveStaffSettings = saveStaffSettings;
window._saveMtaji = saveMtaji;

// ═══ NOTIFICATIONS ═══
function buildNotifications() {
  APP.notifs = [];
  APP.clients.filter(c => c.days_remaining < 0 && c.status !== 'locked')
    .forEach(c => APP.notifs.push({ type: 'red', msg: '🔴 ' + c.name + ' — malipo yamechelewa!' }));
  APP.clients.filter(c => c.days_remaining > 0 && c.days_remaining <= 7)
    .forEach(c => APP.notifs.push({ type: 'amber', msg: '📅 ' + c.name + ' — analipa siku ' + c.days_remaining }));
  if (APP.staff) {
    const d = APP.staff.license_days_left || 0;
    if (d <= 7 && d > 0) APP.notifs.push({ type: 'amber', msg: '⏰ Leseni inisha siku ' + d + '!' });
    if (d <= 0) APP.notifs.push({ type: 'red', msg: '🔴 Leseni IMEISHA!' });
  }
  const dot = document.getElementById('notif-dot');
  if (dot) dot.style.display = APP.notifs.length > 0 ? 'block' : 'none';
  const l = document.getElementById('notif-list');
  if (l) l.innerHTML = APP.notifs.length === 0
    ? '<div style="color:var(--t3);font-size:13px;text-align:center;padding:20px;">✅ Hakuna arifa</div>'
    : APP.notifs.map(n => '<div class="notif-item ' + n.type + '"><div style="font-size:12px;line-height:1.5;">' + n.msg + '</div></div>').join('');
  const lnb = document.getElementById('st-lock-nb');
  if (lnb) lnb.textContent = APP.clients.filter(c => c.status === 'locked').length || '';
}

// ═══ DATA LOADERS ═══
async function loadAndShowSA() {
  showLoading(true);
  try {
    const { data: sd } = await db.from('staff_profiles').select('*').order('created_at', { ascending: false });
    APP.allStaff = (sd && sd.length > 0) ? sd : [...DEMO.staff];
    const { data: td } = await db.from('unlock_tokens').select('*').order('created_at', { ascending: false });
    APP.tokens = (td && td.length > 0) ? td : [...DEMO.tokens];
    const { data: cd } = await db.from('clients').select('*').order('created_at', { ascending: false });
    APP.allClients = (cd && cd.length > 0) ? cd : [...DEMO.clients];
    const { data: pd } = await db.from('payments').select('*').order('created_at', { ascending: false });
    APP.allPayments = pd || [];
    const { data: ad } = await db.from('loan_applications').select('*').order('created_at', { ascending: false });
    APP.loanApplications = ad || [];
  } catch (e) {
    console.error('SA Load:', e);
    APP.allStaff = [...DEMO.staff]; APP.tokens = [...DEMO.tokens]; APP.allClients = [...DEMO.clients];
  }
  showLoading(false);
  setupSAUI();
  showScreen('s-app');
  goPage('p-sa-dash');
}

async function loadAndShowStaff() {
  showLoading(true);
  const sid = APP.staff?.id || APP.staff?.user_id || 'demo';
  try {
    const { data: cd } = await db.from('clients').select('*').or('staff_id.eq.' + sid + ',staff_id.eq.' + (APP.staff?.user_id || sid)).order('created_at', { ascending: false });
    APP.clients = (cd && cd.length > 0) ? cd : [...DEMO.clients];
    const { data: pd } = await db.from('payments').select('*').or('staff_id.eq.' + sid + ',staff_id.eq.' + (APP.staff?.user_id || sid)).order('created_at', { ascending: false });
    APP.payments = (pd && pd.length > 0) ? pd : [...DEMO.payments];
  } catch (e) {
    APP.clients = [...DEMO.clients]; APP.payments = [...DEMO.payments];
  }
  APP.mtaji = APP.staff?.mtaji || 0;
  showLoading(false);
  setupStaffUI();
  showScreen('s-app');
  buildNotifications();
  goPage('p-st-dash');
}

async function refreshSAData() {
  showLoading(true);
  try {
    const { data: sd } = await db.from('staff_profiles').select('*').order('created_at', { ascending: false });
    if (sd && sd.length > 0) APP.allStaff = sd;
    const { data: cd } = await db.from('clients').select('*').order('created_at', { ascending: false });
    if (cd && cd.length > 0) APP.allClients = cd;
    const { data: td } = await db.from('unlock_tokens').select('*').order('created_at', { ascending: false });
    if (td && td.length > 0) APP.tokens = td;
    const { data: pd } = await db.from('payments').select('*').order('created_at', { ascending: false });
    if (pd) APP.allPayments = pd;
    const { data: ad } = await db.from('loan_applications').select('*').order('created_at', { ascending: false });
    if (ad) APP.loanApplications = ad;
    APP.allStaff.forEach(s => { s.clients_count = (APP.allClients || []).filter(c => c.staff_id === s.id || c.staff_id === s.user_id).length; });
  } catch (e) { console.warn('Refresh:', e); }
  showLoading(false);
  const current = document.querySelector('.page.on');
  if (current) loadPageData(current.id);
}
window._refreshSAData = refreshSAData;

// ═══ PAGE DATA ROUTER ═══
function loadPageData(id) {
  switch (id) {
    case 'p-sa-dash': renderSADash(); break;
    case 'p-sa-staff': renderSAStaff(); break;
    case 'p-sa-allclients': renderSAAllClients(); break;
    case 'p-sa-tokens': renderTokens(); break;
    case 'p-sa-reports': renderSAReports(); break;
    case 'p-st-dash': renderSTDash(); break;
    case 'p-st-wateja': renderClients(); break;
    case 'p-st-mikopo': renderLoans(); break;
    case 'p-st-malipo': renderPayments(); populateClientDropdowns(); break;
    case 'p-st-locked': renderLocked(); break;
    case 'p-st-reports': renderSTReports(); break;
    case 'p-st-settings': renderSTSettings(); break;
  }
}

setPageDataLoader(loadPageData);
setAuthCallbacks(loadAndShowSA, loadAndShowStaff);

// ═══ INIT ═══
window.addEventListener('DOMContentLoaded', async () => {
  setDate();
  const { data: { session } } = await db.auth.getSession();
  if (session) {
    APP.user = session.user;
    if (session.user.email === SA_EMAIL) { APP.role = 'sa'; await loadAndShowSA(); }
    else { APP.role = 'staff'; await loadAndShowStaff(); }
  } else {
    showScreen('s-login');
  }
});
