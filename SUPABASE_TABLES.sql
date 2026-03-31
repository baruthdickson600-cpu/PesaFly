-- ═══════════════════════════════════════════════════════════════
-- PESAFLY — Supabase Database Schema
-- Nakili SQL hii na uipaste kwenye Supabase SQL Editor
-- ═══════════════════════════════════════════════════════════════

-- 1. STAFF PROFILES
CREATE TABLE IF NOT EXISTS staff_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  biz_name TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  region TEXT,
  plan TEXT DEFAULT 'basic',
  status TEXT DEFAULT 'trial' CHECK (status IN ('active','locked','trial')),
  trial_days_left INTEGER DEFAULT 4,
  license_days_left INTEGER DEFAULT 4,
  trial_end TIMESTAMPTZ,
  mtaji NUMERIC DEFAULT 0,
  clients_count INTEGER DEFAULT 0,
  monthly_fee NUMERIC DEFAULT 13000,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. CLIENTS (Wateja)
CREATE TABLE IF NOT EXISTS clients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  staff_id TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  region TEXT,
  job TEXT,
  nin TEXT,
  guarantor_name TEXT,
  guarantor_phone TEXT,
  loan_amount NUMERIC DEFAULT 0,
  total_repayable NUMERIC DEFAULT 0,
  amount_paid NUMERIC DEFAULT 0,
  months INTEGER DEFAULT 6,
  days_remaining INTEGER DEFAULT 180,
  due_date DATE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active','locked','overdue','pending')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. PAYMENTS (Malipo)
CREATE TABLE IF NOT EXISTS payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id TEXT,
  client_name TEXT NOT NULL,
  staff_id TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  receipt TEXT,
  date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. UNLOCK TOKENS (Tokeni za kufungua)
CREATE TABLE IF NOT EXISTS unlock_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  staff_id TEXT NOT NULL,
  staff_name TEXT,
  token_code TEXT UNIQUE NOT NULL,
  days INTEGER DEFAULT 7,
  reason TEXT,
  expires_at TIMESTAMPTZ,
  status TEXT DEFAULT 'active' CHECK (status IN ('active','used','expired')),
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. LOAN APPLICATIONS (Maombi ya Mikopo) — MUHIMU SANA
CREATE TABLE IF NOT EXISTS loan_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  staff_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('mjasiriamali','mfanyakazi')),
  
  -- Taarifa binafsi
  applicant_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  nin TEXT,
  gender TEXT,
  dob DATE,
  address TEXT,
  email TEXT,
  
  -- Biashara (mjasiriamali)
  biz_name TEXT,
  biz_type TEXT,
  biz_duration TEXT,
  biz_location TEXT,
  current_capital TEXT,
  
  -- Ajira (mfanyakazi)
  check_no TEXT,
  department TEXT,
  position TEXT,
  work_station TEXT,
  ward TEXT,
  work_id TEXT,
  bank_account TEXT,
  bank_name TEXT,
  bank_branch TEXT,
  next_of_kin TEXT,
  region TEXT,
  district TEXT,
  employer TEXT,
  employer_address TEXT,
  council_no TEXT,
  years_employed TEXT,
  retirement_year TEXT,
  
  -- Mkopo
  loan_amount NUMERIC NOT NULL,
  repayment_months INTEGER NOT NULL,
  repayment_method TEXT,
  loan_type TEXT,
  interest_rate NUMERIC DEFAULT 15,
  total_repayable NUMERIC,
  monthly_payment NUMERIC,
  purpose TEXT,
  
  -- Dhamana
  collateral1 TEXT,
  collateral1_value TEXT,
  collateral2 TEXT,
  collateral2_value TEXT,
  
  -- Mdhamini
  guarantor_name TEXT,
  guarantor_phone TEXT,
  guarantor_relation TEXT,
  guarantor_job TEXT,
  guarantor_amount TEXT,
  
  -- Hali
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','cancelled')),
  admin_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. SYSTEM SETTINGS (Mipangilio)
CREATE TABLE IF NOT EXISTS system_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ═══ INSERT DEFAULT SETTINGS ═══
INSERT INTO system_settings (key, value) VALUES 
  ('monthly_fee', '13000'),
  ('trial_days', '4'),
  ('warning_days', '3'),
  ('interest_rate', '15'),
  ('system_name', 'PesaFly')
ON CONFLICT (key) DO NOTHING;

-- ═══ ROW LEVEL SECURITY (RLS) ═══
-- Washa RLS kwa kila table
ALTER TABLE staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE unlock_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE loan_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Policies — ruhusu anon na authenticated kusoma/kuandika
CREATE POLICY "Allow all for staff_profiles" ON staff_profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for clients" ON clients FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for payments" ON payments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for unlock_tokens" ON unlock_tokens FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for loan_applications" ON loan_applications FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for system_settings" ON system_settings FOR ALL USING (true) WITH CHECK (true);

-- ═══ INDEXES ═══
CREATE INDEX IF NOT EXISTS idx_clients_staff ON clients(staff_id);
CREATE INDEX IF NOT EXISTS idx_payments_staff ON payments(staff_id);
CREATE INDEX IF NOT EXISTS idx_payments_client ON payments(client_id);
CREATE INDEX IF NOT EXISTS idx_loan_apps_staff ON loan_applications(staff_id);
CREATE INDEX IF NOT EXISTS idx_loan_apps_status ON loan_applications(status);
CREATE INDEX IF NOT EXISTS idx_tokens_code ON unlock_tokens(token_code);
CREATE INDEX IF NOT EXISTS idx_staff_email ON staff_profiles(email);
CREATE INDEX IF NOT EXISTS idx_staff_status ON staff_profiles(status);
