// ═══════════════════════════════════════════════════════════
// PESAFLY — Navigation & Sidebar
// ═══════════════════════════════════════════════════════════
import { APP } from './config.js';
import { showModal } from './ui.js';

// Page titles
const PAGE_TITLES = {
  'p-sa-dash': 'Dashibodi Kuu',
  'p-sa-staff': 'Staff Wote',
  'p-sa-tokens': 'Tokeni',
  'p-sa-reports': 'Ripoti',
  'p-sa-allclients': 'Wateja (Platform)',
  'p-sa-settings': 'Mipangilio',
  'p-st-dash': 'Dashibodi',
  'p-st-wateja': 'Wateja',
  'p-st-sajili': 'Sajili Mteja',
  'p-st-mikopo': 'Mikopo',
  'p-st-maombi': 'Maombi ya Mkopo',
  'p-st-malipo': 'Malipo',
  'p-st-locked': 'Zilizofungwa',
  'p-st-reports': 'Ripoti',
  'p-st-settings': 'Mipangilio'
};

// Page data loader callback
let pageDataLoader = null;
function setPageDataLoader(fn) { pageDataLoader = fn; }

function goPage(id, navEl) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('on'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('on'));
  const p = document.getElementById(id);
  if (p) p.classList.add('on');
  if (navEl) {
    navEl.classList.add('on');
  } else {
    document.querySelectorAll('.nav-item').forEach(n => {
      if (n.getAttribute('onclick')?.includes(id)) n.classList.add('on');
    });
  }
  document.getElementById('page-title').textContent = PAGE_TITLES[id] || id;
  if (pageDataLoader) pageDataLoader(id);
}

function topCTA() {
  if (APP.role === 'sa') showModal('m-add-staff');
  else showModal('m-new-loan');
}

// ── Setup SA Sidebar ──
function setupSAUI() {
  document.getElementById('sb-sub').textContent = 'Super Admin · PesaFly';
  document.getElementById('sb-name').textContent = 'Baruth Dickson';
  document.getElementById('sb-role').textContent = 'Msimamizi Mkuu';
  const av = document.getElementById('sb-avatar');
  av.style.background = 'linear-gradient(135deg,var(--p1),#7c3aed)';
  av.style.color = '#fff';
  av.textContent = 'BD';
  document.getElementById('role-chip').innerHTML = '<span class="chip chip-sa">👑 Super Admin</span>';
  const cta = document.getElementById('top-cta');
  cta.style.display = 'flex';
  cta.textContent = '+ Staff Mpya';
  document.getElementById('sb-nav').innerHTML = `
    <div class="nav-section">Dashibodi</div>
    <div class="nav-item sa on" onclick="window._goPage('p-sa-dash',this)"><span class="nav-icon">📊</span>Dashibodi Kuu</div>
    <div class="nav-section">Staff</div>
    <div class="nav-item sa" onclick="window._goPage('p-sa-staff',this)"><span class="nav-icon">🏢</span>Staff Wote<span class="nav-badge" id="sa-lock-nb">0</span></div>
    <div class="nav-item sa" onclick="window._goPage('p-sa-allclients',this)"><span class="nav-icon">👥</span>Wateja (Platform)<span class="nav-badge" id="sa-clients-nb">0</span></div>
    <div class="nav-section">Usalama</div>
    <div class="nav-item sa" onclick="window._goPage('p-sa-tokens',this)"><span class="nav-icon">🔑</span>Tokeni</div>
    <div class="nav-section">Uchambuzi</div>
    <div class="nav-item sa" onclick="window._goPage('p-sa-reports',this)"><span class="nav-icon">📈</span>Ripoti</div>
    <div class="nav-section">Mfumo</div>
    <div class="nav-item sa" onclick="window._goPage('p-sa-settings',this)"><span class="nav-icon">⚙️</span>Mipangilio</div>`;
}

// ── Setup Staff Sidebar ──
function setupStaffUI() {
  const biz = APP.staff?.biz_name || 'Biashara Yangu';
  const owner = APP.staff?.owner_name || 'Staff';
  document.getElementById('sb-sub').textContent = biz;
  document.getElementById('sb-name').textContent = owner;
  document.getElementById('sb-role').textContent = 'Staff · PesaFly';
  const av = document.getElementById('sb-avatar');
  av.style.background = 'linear-gradient(135deg,var(--g1),#059669)';
  av.style.color = '#fff';
  av.textContent = biz.slice(0, 2).toUpperCase();
  document.getElementById('role-chip').innerHTML = '<span class="chip chip-st">🏢 Staff</span>';
  const cta = document.getElementById('top-cta');
  cta.style.display = 'flex';
  cta.textContent = '+ Mkopo Mpya';
  document.getElementById('sb-nav').innerHTML = `
    <div class="nav-section">Dashibodi</div>
    <div class="nav-item on" onclick="window._goPage('p-st-dash',this)"><span class="nav-icon">📊</span>Dashibodi</div>
    <div class="nav-section">Wateja</div>
    <div class="nav-item" onclick="window._goPage('p-st-wateja',this)"><span class="nav-icon">👥</span>Wateja Wote</div>
    <div class="nav-item" onclick="window._goPage('p-st-sajili',this)"><span class="nav-icon">➕</span>Sajili Mteja</div>
    <div class="nav-section">Mikopo</div>
    <div class="nav-item" onclick="window._goPage('p-st-mikopo',this)"><span class="nav-icon">💸</span>Mikopo</div>
    <div class="nav-item" onclick="window._goPage('p-st-maombi',this)"><span class="nav-icon">📋</span>Maombi</div>
    <div class="nav-item" onclick="window._goPage('p-st-malipo',this)"><span class="nav-icon">💵</span>Malipo</div>
    <div class="nav-section">Udhibiti</div>
    <div class="nav-item" onclick="window._goPage('p-st-locked',this)"><span class="nav-icon">🔒</span>Zilizofungwa<span class="nav-badge" id="st-lock-nb">0</span></div>
    <div class="nav-item" onclick="window._goPage('p-st-reports',this)"><span class="nav-icon">📈</span>Ripoti</div>
    <div class="nav-item" onclick="window._goPage('p-st-settings',this)"><span class="nav-icon">⚙️</span>Mipangilio</div>`;
  // Populate settings form
  const setBiz = document.getElementById('st-set-biz');
  if (setBiz) setBiz.value = APP.staff?.biz_name || '';
  const setOwner = document.getElementById('st-set-owner');
  if (setOwner) setOwner.value = APP.staff?.owner_name || '';
  const setEmail = document.getElementById('st-set-email');
  if (setEmail) setEmail.value = APP.staff?.email || '';
  const setPhone = document.getElementById('st-set-phone');
  if (setPhone) setPhone.value = APP.staff?.phone || '';
  const pName = document.getElementById('profile-name-big');
  if (pName) pName.textContent = owner;
  const pEmail = document.getElementById('profile-email-big');
  if (pEmail) pEmail.textContent = APP.staff?.email || '';
  const pAvatar = document.getElementById('profile-avatar-big');
  if (pAvatar) pAvatar.textContent = biz.slice(0, 2).toUpperCase();
}

export { goPage, topCTA, setupSAUI, setupStaffUI, setPageDataLoader, PAGE_TITLES };
