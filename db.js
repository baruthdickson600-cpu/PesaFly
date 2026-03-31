// ═══════════════════════════════════════════════════════════
// PESAFLY — Database Helpers (FIXED v3.1)
// ═══════════════════════════════════════════════════════════
import { db } from './config.js';

// Safisha data kabla ya kutuma — ondoa empty strings kwa DATE/NUMERIC fields
function cleanData(data) {
  const cleaned = { ...data };
  for (const [key, val] of Object.entries(cleaned)) {
    // Badilisha empty string kuwa null (Supabase haikubali "" kwa DATE, NUMERIC, INTEGER, TIMESTAMPTZ)
    if (val === '' || val === undefined) {
      cleaned[key] = null;
    }
    // Badilisha NaN kuwa null
    if (typeof val === 'number' && isNaN(val)) {
      cleaned[key] = null;
    }
  }
  return cleaned;
}

async function dbGet(table, filters = {}) {
  try {
    let q = db.from(table).select('*');
    Object.entries(filters).forEach(([k, v]) => q = q.eq(k, v));
    const { data, error } = await q.order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  } catch (e) {
    console.error(`[DB Read ${table}]:`, e.message);
    return [];
  }
}

async function dbInsert(table, rawData) {
  const data = cleanData(rawData);
  try {
    const { data: d, error } = await db.from(table).insert(data).select().single();
    if (error) {
      console.error(`[DB Insert ${table}] ERROR:`, error.message, '\nData sent:', JSON.stringify(data, null, 2));
      throw error;
    }
    console.log(`[DB Insert ${table}] SUCCESS:`, d?.id);
    return d;
  } catch (e) {
    console.error(`[DB Insert ${table}] FAILED:`, e.message);
    return { __error: true, message: e.message };
  }
}

async function dbUpdate(table, id, rawData) {
  if (!id) { console.warn(`[DB Update ${table}] No ID provided`); return null; }
  const data = cleanData(rawData);
  try {
    const { data: d, error } = await db.from(table).update(data).eq('id', id).select().single();
    if (error) {
      console.error(`[DB Update ${table}] ERROR:`, error.message);
      throw error;
    }
    console.log(`[DB Update ${table}] SUCCESS:`, id);
    return d;
  } catch (e) {
    console.error(`[DB Update ${table}] FAILED:`, e.message);
    return { __error: true, message: e.message };
  }
}

async function dbDelete(table, id) {
  try {
    const { error } = await db.from(table).delete().eq('id', id);
    if (error) throw error;
    return true;
  } catch (e) {
    console.error(`[DB Delete ${table}]:`, e.message);
    return false;
  }
}

async function loadSettings() {
  try {
    const { data } = await db.from('system_settings').select('*');
    const settings = {};
    if (data) data.forEach(s => settings[s.key] = s.value);
    return settings;
  } catch (e) {
    console.warn('Settings err:', e.message);
    return {};
  }
}

async function updateSetting(key, value) {
  try {
    const { error } = await db.from('system_settings').upsert(
      { key, value, updated_at: new Date().toISOString() },
      { onConflict: 'key' }
    );
    if (error) throw error;
    return true;
  } catch (e) {
    console.warn('Setting update err:', e.message);
    return false;
  }
}

// Helper: angalia kama result ni error
function isDbError(result) {
  return result && result.__error === true;
}

export { dbGet, dbInsert, dbUpdate, dbDelete, loadSettings, updateSetting, isDbError };
