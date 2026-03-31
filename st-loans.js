// ═══════════════════════════════════════════════════════════
// PESAFLY — Staff Loans & Applications (FIXED v3.1)
// Fomu mbili: Mjasiriamali + Mfanyakazi
// Data inasafishwa vizuri kabla ya kutumwa Supabase
// ═══════════════════════════════════════════════════════════
import { APP } from './config.js';
import { dbInsert, dbUpdate, isDbError } from './db.js';
import { fmt, clientStatusBadge, showLoading, closeModal } from './ui.js';

// ══════════════════════════════════════════════
// LOANS TABLE
// ══════════════════════════════════════════════
function renderLoans(list) {
  const loans = list || APP.clients;
  const tb = document.getElementById('st-loan-tbody');
  if (!tb) return;
  tb.innerHTML = loans.map(c => {
    const total = c.total_repayable || c.loan_amount * 1.15;
    const rem = total - (c.amount_paid || 0);
    const pct = Math.round((c.amount_paid || 0) / total * 100);
    return `<tr>
      <td class="mono" style="font-size:11px;">${(c.id || '').slice(0, 6)}</td>
      <td class="bold" style="cursor:pointer;color:var(--primary);" onclick="window._openClientProfile('${c.id}')">${c.name}</td>
      <td>${fmt(c.loan_amount)}</td><td class="mono bold">${fmt(total)}</td>
      <td><span class="c-green">${fmt(c.amount_paid || 0)}</span><div class="prog-bar" style="margin-top:3px;width:80px;"><div class="prog-fill" style="width:${pct}%;background:var(--primary);"></div></div></td>
      <td class="c-red mono bold">${fmt(Math.max(0, rem))}</td>
      <td style="font-size:11px;">${c.created_at?.split('T')[0] || '—'}</td>
      <td>${clientStatusBadge(c.status)}</td>
      <td><button class="btn btn-primary btn-xs" onclick="window._openClientProfile('${c.id}')">💵</button></td></tr>`;
  }).join('');
}

function filterLoans(s) {
  renderLoans(s ? APP.clients.filter(c => c.status === s) : APP.clients);
}

// ══════════════════════════════════════════════
// LOAN MODAL (Quick loan)
// ══════════════════════════════════════════════
function calcNLoan() {
  const k = parseFloat(document.getElementById('nl_kiasi').value) || 0;
  const r = parseFloat(document.getElementById('nl_riba').value) || 15;
  const m = parseInt(document.getElementById('nl_muda').value) || 6;
  if (!k) { document.getElementById('nl-calc').style.display = 'none'; return; }
  const riba = k * r / 100, j = k + riba;
  document.getElementById('nlc_j').textContent = fmt(j);
  document.getElementById('nlc_r').textContent = fmt(riba);
  document.getElementById('nlc_m').textContent = fmt(Math.round(j / m));
  document.getElementById('nl-calc').style.display = 'block';
}

async function saveLoan() {
  const cid = document.getElementById('nl_client').value;
  const k = parseFloat(document.getElementById('nl_kiasi').value);
  if (!cid || !k) { alert('⚠️ Chagua mteja na kiasi!'); return; }
  const c = APP.clients.find(x => x.id === cid);
  const m = parseInt(document.getElementById('nl_muda').value) || 6;
  const r = parseFloat(document.getElementById('nl_riba').value) || 15;
  if (c) {
    c.loan_amount = k; c.total_repayable = k * (1 + r / 100);
    c.months = m; c.amount_paid = 0; c.status = 'active'; c.days_remaining = m * 30;
    await dbUpdate('clients', cid, {
      loan_amount: k, total_repayable: c.total_repayable,
      months: m, amount_paid: 0, status: 'active', days_remaining: m * 30
    });
  }
  document.getElementById('nl-ok').textContent = `✅ Mkopo wa ${fmt(k)} umetolewa kwa ${c?.name}!`;
  document.getElementById('nl-ok').style.display = 'flex';
  setTimeout(() => { document.getElementById('nl-ok').style.display = 'none'; closeModal('m-new-loan'); }, 2000);
}

function populateClientDropdowns() {
  const active = APP.clients.filter(c => c.status !== 'locked');
  const el = document.getElementById('nl_client');
  if (el) el.innerHTML = '<option value="">-- Chagua --</option>' + active.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
}

// ══════════════════════════════════════════════
// TAB SWITCH
// ══════════════════════════════════════════════
function badiliOmbiTab(tab) {
  document.getElementById('otab-mjasiriamali').classList.toggle('on', tab === 'mjasiriamali');
  document.getElementById('otab-mfanyakazi').classList.toggle('on', tab === 'mfanyakazi');
  document.getElementById('ombi-mjasiriamali').style.display = tab === 'mjasiriamali' ? 'block' : 'none';
  document.getElementById('ombi-mfanyakazi').style.display = tab === 'mfanyakazi' ? 'block' : 'none';
}

// ══════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════

// Pata thamani ya element — rudisha null badala ya empty string
function getVal(id) {
  const el = document.getElementById(id);
  if (!el) return null;
  const v = el.value?.trim();
  return (v === '' || v === undefined) ? null : v;
}

// Pata thamani ya number — rudisha null kama hakuna
function getNum(id) {
  const el = document.getElementById(id);
  if (!el) return null;
  const v = parseFloat(el.value);
  return (isNaN(v) || v === 0) ? null : v;
}

// Pata thamani ya integer
function getInt(id) {
  const el = document.getElementById(id);
  if (!el) return null;
  const v = parseInt(el.value);
  return isNaN(v) ? null : v;
}

// Onyesha ujumbe wa mafanikio au error kwenye fomu
function showFormMsg(msg, isError) {
  const el = document.getElementById('ombi-ok');
  if (!el) return;
  el.className = isError ? 'alert alert-err' : 'alert alert-ok';
  el.innerHTML = msg;
  el.style.display = 'flex';
  if (!isError) {
    setTimeout(() => el.style.display = 'none', 8000);
  }
}

// Futa fomu zote za mjasiriamali
function clearMjasiriamaliForm() {
  const ids = ['mj_jina','mj_nin','mj_jinsia','mj_dob','mj_simu','mj_anwani','mj_email',
    'mj_biz_jina','mj_biz_aina','mj_biz_muda','mj_biz_mahali','mj_mtaji_sasa',
    'mj_kiasi','mj_muda','mj_njia','mj_madh','mj_riba',
    'mj_dhamana1','mj_dhamana1_val','mj_dhamana2','mj_dhamana2_val',
    'mj_mdh_j','mj_mdh_s','mj_mdh_u','mj_mdh_kazi'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      if (el.tagName === 'SELECT') el.selectedIndex = 0;
      else if (el.type === 'checkbox') el.checked = false;
      else el.value = '';
    }
  });
  const cb = document.getElementById('mj_idhini');
  if (cb) cb.checked = false;
  const calc = document.getElementById('mj-calc');
  if (calc) calc.style.display = 'none';
}

// Futa fomu zote za mfanyakazi
function clearMfanyakaziForm() {
  const ids = ['mf_jina','mf_simu','mf_check','mf_idara','mf_kazi','mf_kituo','mf_kata',
    'mf_kit_kazi','mf_nin','mf_akaunti','mf_benki','mf_tawi','mf_dob','mf_jinsia',
    'mf_karibu','mf_mkoa','mf_wilaya','mf_mwajiri','mf_anuani','mf_halmashauri',
    'mf_umri','mf_kustaafu','mf_kiasi','mf_muda','mf_aina','mf_riba','mf_madh',
    'mf_mdh_j','mf_mdh_kiasi','mf_mdh_s','mf_mdh_u'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      if (el.tagName === 'SELECT') el.selectedIndex = 0;
      else if (el.type === 'checkbox') el.checked = false;
      else el.value = '';
    }
  });
  const cb = document.getElementById('mf_idhini');
  if (cb) cb.checked = false;
  const calc = document.getElementById('mf-calc');
  if (calc) calc.style.display = 'none';
}

// ══════════════════════════════════════════════
// CALC MJASIRIAMALI
// ══════════════════════════════════════════════
function calcMjasiriamali() {
  const k = parseFloat(document.getElementById('mj_kiasi').value) || 0;
  const m = parseInt(document.getElementById('mj_muda').value) || 3;
  const r = parseFloat(document.getElementById('mj_riba').value) || 15;
  if (!k) { document.getElementById('mj-calc').style.display = 'none'; return; }
  const riba = k * r / 100, j = k + riba;
  document.getElementById('mjc_k').textContent = fmt(k);
  document.getElementById('mjc_r').textContent = fmt(riba);
  document.getElementById('mjc_j').textContent = fmt(j);
  document.getElementById('mjc_m').textContent = fmt(Math.round(j / m));
  document.getElementById('mj-calc').style.display = 'block';
}

// ══════════════════════════════════════════════
// CALC MFANYAKAZI
// ══════════════════════════════════════════════
function calcMfanyakazi() {
  const k = parseFloat(document.getElementById('mf_kiasi').value) || 0;
  const m = parseInt(document.getElementById('mf_muda').value) || 6;
  const r = parseFloat(document.getElementById('mf_riba').value) || 15;
  if (!k) { document.getElementById('mf-calc').style.display = 'none'; return; }
  const riba = k * r / 100, j = k + riba;
  document.getElementById('mfc_k').textContent = fmt(k);
  document.getElementById('mfc_r').textContent = fmt(riba);
  document.getElementById('mfc_j').textContent = fmt(j);
  document.getElementById('mfc_m').textContent = fmt(Math.round(j / m));
  document.getElementById('mf-calc').style.display = 'block';
}

// ══════════════════════════════════════════════
// SUBMIT MJASIRIAMALI
// ══════════════════════════════════════════════
async function submitMjasiriamali() {
  // 1. Validation
  const jina = getVal('mj_jina');
  const simu = getVal('mj_simu');
  const nin = getVal('mj_nin');
  const biz = getVal('mj_biz_jina');
  const kiasi = getNum('mj_kiasi');
  const madh = getVal('mj_madh');
  const mdh = getVal('mj_mdh_j');
  const idhini = document.getElementById('mj_idhini')?.checked;

  if (!jina) { alert('⚠️ Jaza jina kamili!'); return; }
  if (!simu) { alert('⚠️ Simu inahitajika!'); return; }
  if (!nin) { alert('⚠️ Namba ya kitambulisho inahitajika!'); return; }
  if (!biz) { alert('⚠️ Jina la biashara linahitajika!'); return; }
  if (!kiasi || kiasi <= 0) { alert('⚠️ Ingiza kiasi cha mkopo!'); return; }
  if (!madh) { alert('⚠️ Eleza lengo la mkopo!'); return; }
  if (!mdh) { alert('⚠️ Jina la mdhamini linahitajika!'); return; }
  if (!idhini) { alert('⚠️ Lazima ukubali masharti!'); return; }

  // 2. Collect data — getVal/getNum automatically return null for empty
  const r = getNum('mj_riba') || 15;
  const m = getInt('mj_muda') || 3;
  const totalRepayable = Math.round(kiasi * (1 + r / 100));
  const monthlyPayment = Math.round(totalRepayable / m);
  const staffId = APP.staff?.id || APP.staff?.user_id || 'demo';

  // 3. Build loan application data
  const appData = {
    type: 'mjasiriamali',
    staff_id: staffId,
    applicant_name: jina,
    phone: simu,
    nin: nin,
    gender: getVal('mj_jinsia'),
    dob: getVal('mj_dob'),         // null if empty (not "" which breaks DATE column)
    address: getVal('mj_anwani'),
    email: getVal('mj_email'),
    biz_name: biz,
    biz_type: getVal('mj_biz_aina'),
    biz_duration: getVal('mj_biz_muda'),
    biz_location: getVal('mj_biz_mahali'),
    current_capital: getVal('mj_mtaji_sasa'),
    loan_amount: kiasi,
    repayment_months: m,
    repayment_method: getVal('mj_njia'),
    interest_rate: r,
    total_repayable: totalRepayable,
    monthly_payment: monthlyPayment,
    purpose: madh,
    collateral1: getVal('mj_dhamana1'),
    collateral1_value: getVal('mj_dhamana1_val'),
    collateral2: getVal('mj_dhamana2'),
    collateral2_value: getVal('mj_dhamana2_val'),
    guarantor_name: mdh,
    guarantor_phone: getVal('mj_mdh_s'),
    guarantor_relation: getVal('mj_mdh_u'),
    guarantor_job: getVal('mj_mdh_kazi'),
    status: 'pending'
  };

  showLoading(true);

  // 4. Insert loan application
  console.log('[MJASIRIAMALI] Inatuma loan_applications:', appData);
  const saved = await dbInsert('loan_applications', appData);

  if (isDbError(saved)) {
    showLoading(false);
    showFormMsg(`❌ <strong>Hitilafu ya Database (loan_applications):</strong><br>${saved.message}<br><br>Tafadhali angalia Console (F12) kwa maelezo zaidi.`, true);
    return;
  }

  // 5. Insert client record
  const due = new Date();
  due.setDate(due.getDate() + m * 30);
  const clientData = {
    name: jina,
    phone: simu,
    region: getVal('mj_biz_mahali'),
    job: biz,
    nin: nin,
    guarantor_name: mdh,
    guarantor_phone: getVal('mj_mdh_s'),
    loan_amount: kiasi,
    total_repayable: totalRepayable,
    amount_paid: 0,
    months: m,
    days_remaining: m * 30,
    due_date: due.toISOString().split('T')[0],
    status: 'pending',
    staff_id: staffId
  };

  console.log('[MJASIRIAMALI] Inatuma clients:', clientData);
  const cs = await dbInsert('clients', clientData);

  showLoading(false);

  if (isDbError(cs)) {
    showFormMsg(`⚠️ <strong>Maombi yamehifadhiwa LAKINI mteja hajasajiliwa:</strong><br>${cs.message}<br><br>Maombi ya mkopo yameenda vizuri. Mteja anaweza kusajiliwa baadaye.`, true);
  } else {
    // Success — ongeza kwenye APP state
    const namba = saved?.id ? saved.id.slice(0, 8).toUpperCase() : ('APP-' + Date.now().toString().slice(-6));
    APP.loanApplications.unshift(saved);
    if (cs) APP.clients.push(cs);

    // Update staff clients count
    if (APP.staff && cs) {
      APP.staff.clients_count = (APP.staff.clients_count || 0) + 1;
      dbUpdate('staff_profiles', APP.staff.id, { clients_count: APP.staff.clients_count });
    }

    showFormMsg(`✅ <strong>Maombi yamewasilishwa kwa mafanikio!</strong><br>
      📋 Namba: <strong>${namba}</strong><br>
      👤 Mteja: <strong>${jina}</strong><br>
      💰 Kiasi: <strong>${fmt(kiasi)}</strong><br>
      📅 Miezi: <strong>${m}</strong><br>
      ✨ Data imehifadhiwa kwenye Supabase.`, false);

    // 6. Futa fomu
    clearMjasiriamaliForm();
  }
}

// ══════════════════════════════════════════════
// SUBMIT MFANYAKAZI
// ══════════════════════════════════════════════
async function submitMfanyakazi() {
  // 1. Validation
  const jina = getVal('mf_jina');
  const simu = getVal('mf_simu');
  const kiasi = getNum('mf_kiasi');
  const madh = getVal('mf_madh');
  const mdh = getVal('mf_mdh_j');
  const idhini = document.getElementById('mf_idhini')?.checked;

  if (!jina) { alert('⚠️ Jaza jina!'); return; }
  if (!simu) { alert('⚠️ Simu inahitajika!'); return; }
  if (!kiasi || kiasi <= 0) { alert('⚠️ Ingiza kiasi!'); return; }
  if (!madh) { alert('⚠️ Eleza madhumuni!'); return; }
  if (!mdh) { alert('⚠️ Mdhamini anahitajika!'); return; }
  if (!idhini) { alert('⚠️ Lazima ukubali masharti!'); return; }

  // 2. Collect data
  const r = getNum('mf_riba') || 15;
  const m = getInt('mf_muda') || 6;
  const totalRepayable = Math.round(kiasi * (1 + r / 100));
  const monthlyPayment = Math.round(totalRepayable / m);
  const staffId = APP.staff?.id || APP.staff?.user_id || 'demo';

  // 3. Build loan application data
  const appData = {
    type: 'mfanyakazi',
    staff_id: staffId,
    applicant_name: jina,
    phone: simu,
    check_no: getVal('mf_check'),
    department: getVal('mf_idara'),
    position: getVal('mf_kazi'),
    work_station: getVal('mf_kituo'),
    ward: getVal('mf_kata'),
    work_id: getVal('mf_kit_kazi'),
    nin: getVal('mf_nin'),
    bank_account: getVal('mf_akaunti'),
    bank_name: getVal('mf_benki'),
    bank_branch: getVal('mf_tawi'),
    dob: getVal('mf_dob'),           // null if empty — won't break DATE column
    gender: getVal('mf_jinsia'),
    next_of_kin: getVal('mf_karibu'),
    region: getVal('mf_mkoa'),
    district: getVal('mf_wilaya'),
    employer: getVal('mf_mwajiri'),
    employer_address: getVal('mf_anuani'),
    council_no: getVal('mf_halmashauri'),
    years_employed: getVal('mf_umri'),
    retirement_year: getVal('mf_kustaafu'),
    loan_amount: kiasi,
    repayment_months: m,
    loan_type: getVal('mf_aina'),
    interest_rate: r,
    total_repayable: totalRepayable,
    monthly_payment: monthlyPayment,
    purpose: madh,
    guarantor_name: mdh,
    guarantor_phone: getVal('mf_mdh_s'),
    guarantor_relation: getVal('mf_mdh_u'),
    guarantor_amount: getVal('mf_mdh_kiasi'),
    status: 'pending'
  };

  showLoading(true);

  // 4. Insert loan application
  console.log('[MFANYAKAZI] Inatuma loan_applications:', appData);
  const saved = await dbInsert('loan_applications', appData);

  if (isDbError(saved)) {
    showLoading(false);
    showFormMsg(`❌ <strong>Hitilafu ya Database (loan_applications):</strong><br>${saved.message}<br><br>Angalia Console (F12).`, true);
    return;
  }

  // 5. Insert client record
  const due = new Date();
  due.setDate(due.getDate() + m * 30);
  const clientData = {
    name: jina,
    phone: simu,
    region: getVal('mf_mkoa'),
    job: getVal('mf_kazi'),
    nin: getVal('mf_nin'),
    guarantor_name: mdh,
    guarantor_phone: getVal('mf_mdh_s'),
    loan_amount: kiasi,
    total_repayable: totalRepayable,
    amount_paid: 0,
    months: m,
    days_remaining: m * 30,
    due_date: due.toISOString().split('T')[0],
    status: 'pending',
    staff_id: staffId
  };

  console.log('[MFANYAKAZI] Inatuma clients:', clientData);
  const cs = await dbInsert('clients', clientData);

  showLoading(false);

  if (isDbError(cs)) {
    showFormMsg(`⚠️ <strong>Maombi yamehifadhiwa LAKINI mteja hajasajiliwa:</strong><br>${cs.message}`, true);
  } else {
    const namba = saved?.id ? saved.id.slice(0, 8).toUpperCase() : ('APP-' + Date.now().toString().slice(-6));
    APP.loanApplications.unshift(saved);
    if (cs) APP.clients.push(cs);

    if (APP.staff && cs) {
      APP.staff.clients_count = (APP.staff.clients_count || 0) + 1;
      dbUpdate('staff_profiles', APP.staff.id, { clients_count: APP.staff.clients_count });
    }

    showFormMsg(`✅ <strong>Maombi ya mfanyakazi yamewasilishwa!</strong><br>
      📋 Namba: <strong>${namba}</strong><br>
      👤 Mteja: <strong>${jina}</strong><br>
      💰 Kiasi: <strong>${fmt(kiasi)}</strong><br>
      📅 Miezi: <strong>${m}</strong><br>
      ✨ Data imehifadhiwa kwenye Supabase.`, false);

    clearMfanyakaziForm();
  }
}

export {
  renderLoans, filterLoans, calcNLoan, saveLoan, populateClientDropdowns,
  badiliOmbiTab, calcMjasiriamali, calcMfanyakazi,
  submitMjasiriamali, submitMfanyakazi
};
