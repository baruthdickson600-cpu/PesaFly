// ═══════════════════════════════════════════════════════════
// PESAFLY — UI Helpers
// ═══════════════════════════════════════════════════════════

// ── Format Money ──
function fmt(n) {
  return 'TZS ' + Math.round(n || 0).toLocaleString('sw-TZ');
}

function fmt_short(n) {
  if (n >= 1000000) return 'TZS ' + (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return 'TZS ' + (n / 1000).toFixed(0) + 'K';
  return 'TZS ' + Math.round(n || 0);
}

// ── Loading ──
function showLoading(on) {
  document.getElementById('loading').classList.toggle('on', on);
}

// ── Error Messages ──
function showErr(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'flex';
  setTimeout(() => el.style.display = 'none', 5000);
}

function showSuccess(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'flex';
  setTimeout(() => el.style.display = 'none', 5000);
}

// ── Modals ──
function showModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('on');
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('on');
}

// Close modal on overlay click
document.addEventListener('click', e => {
  if (e.target.classList.contains('overlay')) e.target.classList.remove('on');
});

// ── Drawers ──
function openDrawer(contentHtml) {
  document.getElementById('drawer-content').innerHTML = contentHtml;
  document.getElementById('client-drawer').classList.add('open');
  document.getElementById('drawer-overlay').style.display = 'block';
}

function closeDrawer() {
  document.getElementById('client-drawer').classList.remove('open');
  document.getElementById('drawer-overlay').style.display = 'none';
}

// ── Screens ──
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('on'));
  const s = document.getElementById(id);
  if (s) s.classList.add('on');
}

// ── Badges ──
function statusBadge(s) {
  return {
    active: '<span class="badge badge-green">✅ Hai</span>',
    locked: '<span class="badge badge-red">🔒 Imefungwa</span>',
    trial: '<span class="badge badge-amber">🔑 Trial</span>',
    overdue: '<span class="badge badge-amber">⚠️ Chelewa</span>',
    pending: '<span class="badge badge-blue">⏳ Inasubiri</span>'
  }[s] || '<span class="badge badge-gray">—</span>';
}

function clientStatusBadge(s) {
  return {
    active: '<span class="badge badge-green">✅ Hai</span>',
    locked: '<span class="badge badge-red">🔒 Imefungwa</span>',
    overdue: '<span class="badge badge-amber">⚠️ Chelewa</span>',
    pending: '<span class="badge badge-blue">⏳ Inasubiri</span>'
  }[s] || '<span class="badge badge-gray">—</span>';
}

// ── Date ──
function setDate() {
  const d = new Date();
  const days = ['Jumapili', 'Jumatatu', 'Jumanne', 'Jumatano', 'Alhamisi', 'Ijumaa', 'Jumamosi'];
  const months = ['Januari', 'Februari', 'Machi', 'Aprili', 'Mei', 'Juni', 'Julai', 'Agosti', 'Septemba', 'Oktoba', 'Novemba', 'Desemba'];
  const el = document.getElementById('page-date');
  if (el) el.textContent = `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

// ── Notifications ──
function toggleNotif() {
  document.getElementById('notif-panel').classList.toggle('open');
}

export {
  fmt, fmt_short, showLoading, showErr, showSuccess,
  showModal, closeModal, openDrawer, closeDrawer, showScreen,
  statusBadge, clientStatusBadge, setDate, toggleNotif
};
