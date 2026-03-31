// ═══════════════════════════════════════════════════════════
// PESAFLY — Config & Constants
// ═══════════════════════════════════════════════════════════

const SUPABASE_URL = 'https://jasmpqlnpogpmbhbgtub.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imphc21wcWxucG9ncG1iaGJndHViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzNjQ0NDgsImV4cCI6MjA4OTk0MDQ0OH0.38FuLqOmrknZuPTVIy1ht8TyrUJ-uGmbtnA-sUir24k';

const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_KEY);

const SA_EMAIL = 'baruthdickson600@gmil.com';
const SA_PASS = 'baruth@500';
const MONTHLY_FEE = 13000;
const TRIAL_DAYS = 4;
const INTEREST_RATE = 15;

// ── Global App State ──
const APP = {
  role: null,
  user: null,
  staff: null,
  clients: [],
  loans: [],
  payments: [],
  tokens: [],
  allStaff: [],
  allClients: [],
  allPayments: [],
  selectedPayClient: null,
  selectedStmtClient: null,
  mtaji: 0,
  charts: {},
  notifs: [],
  loanApplications: [],
  settings: {}
};

// ── Demo Data (Fallback) ──
const DEMO = {
  staff: [
    { id: 's1', biz_name: 'Amani Finance', owner_name: 'Mohamed Salim', email: 'amani@test.com', phone: '+255712111222', plan: 'basic', trial_days_left: 0, license_days_left: 45, status: 'active', clients_count: 12, created_at: new Date().toISOString() },
    { id: 's2', biz_name: 'Baraka Credit', owner_name: 'Joyce Kimani', email: 'baraka@test.com', phone: '+255754222333', plan: 'basic', trial_days_left: 0, license_days_left: 0, status: 'locked', clients_count: 8, created_at: new Date().toISOString() },
    { id: 's3', biz_name: 'Neema Loans', owner_name: 'David Hassan', email: 'neema@test.com', phone: '+255765333444', plan: 'basic', trial_days_left: 3, license_days_left: 4, status: 'trial', clients_count: 3, created_at: new Date().toISOString() },
  ],
  clients: [
    { id: 'c1', name: 'Juma Hassan', phone: '+255712345678', region: 'Mbeya', job: 'Biashara ndogo', loan_amount: 500000, total_repayable: 575000, amount_paid: 320000, months: 6, days_remaining: 65, status: 'active', staff_id: 'demo', created_at: '2024-01-15' },
    { id: 'c2', name: 'Amina Mwangi', phone: '+255754234567', region: 'Mbeya', job: 'Kilimo', loan_amount: 300000, total_repayable: 345000, amount_paid: 150000, months: 3, days_remaining: 35, status: 'active', staff_id: 'demo', created_at: '2024-02-10' },
    { id: 'c3', name: 'Fatuma Said', phone: '+255765456789', region: 'Dar', job: 'Biashara', loan_amount: 800000, total_repayable: 920000, amount_paid: 200000, months: 12, days_remaining: -45, status: 'locked', staff_id: 'demo', created_at: '2023-11-20' },
    { id: 'c4', name: 'Peter Kimani', phone: '+255744567890', region: 'Mbeya', job: 'Dereva', loan_amount: 1000000, total_repayable: 1150000, amount_paid: 900000, months: 12, days_remaining: 85, status: 'active', staff_id: 'demo', created_at: '2023-08-01' },
    { id: 'c5', name: 'Zena Mwamba', phone: '+255723678901', region: 'Iringa', job: 'Mwalimu', loan_amount: 250000, total_repayable: 287500, amount_paid: 50000, months: 6, days_remaining: -8, status: 'overdue', staff_id: 'demo', created_at: '2024-01-05' },
  ],
  payments: [
    { id: 'p1', client_id: 'c1', client_name: 'Juma Hassan', amount: 150000, receipt: 'RC-891', date: '2024-06-10' },
    { id: 'p2', client_id: 'c4', client_name: 'Peter Kimani', amount: 200000, receipt: 'RC-890', date: '2024-06-09' },
    { id: 'p3', client_id: 'c2', client_name: 'Amina Mwangi', amount: 50000, receipt: 'RC-889', date: '2024-06-08' },
  ],
  tokens: [
    { id: 't1', staff_id: 's2', staff_name: 'Baraka Credit', token_code: 'GH7K3P2M', days: 7, reason: 'Ameahidi kulipa', created_at: '2024-06-10', status: 'active' },
  ]
};

export { db, SA_EMAIL, SA_PASS, MONTHLY_FEE, TRIAL_DAYS, INTEREST_RATE, APP, DEMO };
