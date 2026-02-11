-- ═══════════════════════════════════════════════════════════════
-- DEAL COMMAND — DATABASE SCHEMA
-- Supabase (PostgreSQL) Migration
-- Run this in Supabase SQL Editor
-- ═══════════════════════════════════════════════════════════════

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────
-- 1. CONTACTS (owners, buyers, brokers, attorneys, lenders)
-- ─────────────────────────────────────
CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  company TEXT,
  role TEXT, -- 'owner', 'buyer', 'attorney', 'lender', 'broker', 'gm', 'other'
  phone TEXT,
  phone_2 TEXT,
  email TEXT,
  email_2 TEXT,
  linkedin_url TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip TEXT,
  notes TEXT,
  tags TEXT[], -- flexible tagging: 'hot_buyer', 'indian_hni', 'repeat_client'
  source TEXT, -- 'canvassing', 'referral', 'linkedin', 'conference', 'cold_email'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 2. PROPERTIES
-- ─────────────────────────────────────
CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT,
  city TEXT,
  state TEXT,
  zip TEXT,
  borough TEXT, -- NYC specific: 'Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island'
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  keys INTEGER, -- room count
  brand TEXT, -- 'Marriott', 'Hilton', 'IHG', 'Wyndham', 'Independent', etc.
  brand_flag TEXT, -- specific flag: 'Hampton Inn', 'Holiday Inn Express', etc.
  property_type TEXT, -- 'select_service', 'full_service', 'extended_stay', 'boutique', 'limited_service'
  year_built INTEGER,
  year_renovated INTEGER,
  pip_due_year INTEGER, -- Property Improvement Plan
  star_rating DECIMAL(2,1),
  lot_size_sqft INTEGER,
  building_sqft INTEGER,
  floors INTEGER,
  parking_spaces INTEGER,
  amenities TEXT[], -- 'pool', 'restaurant', 'bar', 'meeting_space', 'fitness', 'breakfast'
  owner_contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  owner_group TEXT, -- for map view grouping: 'McSam Hotel Group', 'Host Hotels', etc.
  management_company TEXT,
  gm_contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  -- Financial snapshot
  asking_price BIGINT, -- in cents to avoid float issues
  estimated_value BIGINT,
  noi BIGINT,
  revpar DECIMAL(10,2),
  occupancy DECIMAL(5,2),
  adr DECIMAL(10,2),
  cap_rate DECIMAL(5,3),
  price_per_key BIGINT,
  -- Status
  status TEXT DEFAULT 'prospect', -- 'prospect', 'contacted', 'in_canvas', 'active_deal', 'closed', 'dead'
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 3. PIPELINE STAGES
-- ─────────────────────────────────────
CREATE TABLE pipeline_stages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  display_order INTEGER NOT NULL,
  color TEXT DEFAULT '#5a6170',
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 4. DEALS
-- ─────────────────────────────────────
CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  -- Contacts
  seller_contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  buyer_contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  seller_attorney_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  buyer_attorney_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  lender_contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  -- Deal terms
  deal_type TEXT NOT NULL, -- 'listing', 'offmarket', 'advisory', 'refinance'
  sale_price BIGINT, -- cents
  fee_type TEXT NOT NULL, -- 'percent', 'flat', 'advisory'
  fee_value DECIMAL(10,4), -- percentage or flat amount in dollars
  gross_gci BIGINT, -- calculated, stored for query perf
  split_percent DECIMAL(5,2), -- broker's split (e.g., 60.00)
  net_gci BIGINT, -- calculated
  co_broker TEXT, -- co-broker name if applicable
  co_broker_split DECIMAL(5,2),
  -- Pipeline
  stage_id UUID REFERENCES pipeline_stages(id) ON DELETE SET NULL,
  probability INTEGER DEFAULT 0, -- 0-100
  -- Dates
  est_close_date DATE,
  actual_close_date DATE,
  listing_date DATE,
  contract_date DATE,
  due_diligence_end DATE,
  -- Status
  status TEXT DEFAULT 'active', -- 'active', 'closed', 'dead', 'on_hold'
  lost_reason TEXT,
  -- Financials for underwriting
  noi BIGINT,
  cap_rate DECIMAL(5,3),
  dscr DECIMAL(5,3),
  ltv DECIMAL(5,3),
  debt_yield DECIMAL(5,3),
  loan_amount BIGINT,
  interest_rate DECIMAL(5,3),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 5. TASKS
-- ─────────────────────────────────────
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL, -- 'phone', 'email', 'underwrite', 'bov', 'research', 'follow_up', 'canvas', 'meeting', 'admin', 'text'
  priority TEXT DEFAULT 'normal', -- 'urgent', 'high', 'normal', 'low'
  estimated_minutes INTEGER,
  actual_minutes INTEGER,
  due_date TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  is_completed BOOLEAN DEFAULT FALSE,
  -- Links
  deal_id UUID REFERENCES deals(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  -- Dormant follow-up system
  is_dormant BOOLEAN DEFAULT FALSE,
  dormant_resurface_date DATE,
  dormant_context TEXT, -- stored context for when task resurfaces
  -- Source
  source TEXT, -- 'brain_dump', 'canvas_outcome', 'manual', 'automation', 'email'
  source_id UUID, -- ID of the brain_dump or canvass_call that created this
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 6. BRAIN DUMPS
-- ─────────────────────────────────────
CREATE TABLE brain_dumps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  detected_category TEXT, -- auto-detected category
  is_sent_to_task BOOLEAN DEFAULT FALSE,
  task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 7. CANVASS THESES
-- ─────────────────────────────────────
CREATE TABLE canvass_theses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- 'Delta Hotels Conversion Candidates', 'NYC Independent Hotels 50-150 Keys'
  description TEXT,
  target_criteria JSONB, -- {"min_keys": 50, "max_keys": 200, "brands": ["Delta"], "markets": ["NYC"]}
  status TEXT DEFAULT 'active', -- 'active', 'paused', 'completed'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 8. CANVASS CALLS
-- ─────────────────────────────────────
CREATE TABLE canvass_calls (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  thesis_id UUID REFERENCES canvass_theses(id) ON DELETE SET NULL,
  -- Outcome
  outcome TEXT, -- 'credentials', 'send_bov', 'meeting_set', 'listing_proposal', 'not_now', 'never', 'bad_info', 'no_answer', 'callback'
  contact_quality TEXT DEFAULT 'unknown', -- 'good', 'bad', 'unknown'
  notes TEXT,
  next_action TEXT,
  -- Follow-up tracking
  call_date TIMESTAMPTZ DEFAULT NOW(),
  follow_up_date TIMESTAMPTZ,
  follow_up_count INTEGER DEFAULT 0, -- for no_answer escalation: 0, 1, 2, 3
  is_dormant BOOLEAN DEFAULT FALSE,
  dormant_resurface_date DATE,
  callback_time TIMESTAMPTZ, -- for 'callback' outcome
  -- Status
  status TEXT DEFAULT 'active', -- 'active', 'dormant', 'converted', 'archived'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 9. DOCUMENTS
-- ─────────────────────────────────────
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES deals(id) ON DELETE SET NULL,
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  doc_type TEXT NOT NULL, -- 'credentials', 'bov', 'om', 'teaser', 'nda', 'fee_agreement', 'loi', 'contract', 'financials', 'appraisal', 'pca', 'esa', 'other'
  file_url TEXT, -- Supabase Storage URL
  file_size BIGINT,
  mime_type TEXT,
  version INTEGER DEFAULT 1,
  -- E-signature
  esign_provider TEXT, -- 'zoho_sign', 'docusign'
  esign_status TEXT, -- 'draft', 'sent', 'viewed', 'signed', 'declined', 'expired'
  esign_id TEXT, -- provider's document ID
  esign_sent_at TIMESTAMPTZ,
  esign_signed_at TIMESTAMPTZ,
  -- External sync
  google_drive_id TEXT,
  zoho_drive_id TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 10. ACTIVITIES (unified activity log)
-- ─────────────────────────────────────
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Polymorphic links (at least one should be set)
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
  -- Activity data
  activity_type TEXT NOT NULL, -- 'call', 'email_sent', 'email_received', 'meeting', 'note', 'stage_change', 'doc_generated', 'doc_signed', 'task_completed', 'canvas_outcome', 'price_change'
  title TEXT NOT NULL,
  description TEXT,
  metadata JSONB, -- flexible data: {"from_stage": "prospect", "to_stage": "contacted", "email_subject": "..."}
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 11. CALENDAR EVENTS
-- ─────────────────────────────────────
CREATE TABLE calendar_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  all_day BOOLEAN DEFAULT FALSE,
  category TEXT, -- 'meeting', 'call', 'site_visit', 'deadline', 'personal', 'travel'
  location TEXT,
  -- Links
  deal_id UUID REFERENCES deals(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
  -- External sync
  outlook_event_id TEXT,
  is_fixed_time BOOLEAN DEFAULT TRUE, -- fixed vs floating for calendar view
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 12. EXPENSES
-- ─────────────────────────────────────
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  amount BIGINT NOT NULL, -- cents
  category TEXT NOT NULL, -- 'marketing', 'travel', 'subscriptions', 'dues', 'entertainment', 'office', 'insurance', 'legal_accounting', 'other'
  description TEXT,
  vendor TEXT,
  expense_date DATE NOT NULL,
  receipt_url TEXT, -- Supabase Storage
  is_deductible BOOLEAN DEFAULT TRUE,
  deal_id UUID REFERENCES deals(id) ON DELETE SET NULL, -- optional deal attribution
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 13. TAX PAYMENTS
-- ─────────────────────────────────────
CREATE TABLE tax_payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  quarter TEXT NOT NULL, -- 'Q1', 'Q2', 'Q3', 'Q4'
  tax_year INTEGER NOT NULL,
  payment_type TEXT NOT NULL, -- 'federal_estimated', 'state_estimated', 'city_estimated', 'federal_final', 'state_final'
  amount_due BIGINT, -- cents
  amount_paid BIGINT DEFAULT 0,
  due_date DATE,
  paid_date DATE,
  confirmation TEXT, -- payment confirmation number
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 14. PERSONAL FINANCIAL STATEMENT
-- ─────────────────────────────────────
CREATE TABLE pfs_assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  asset_type TEXT NOT NULL, -- 'liquid', 'real_estate', 'business_interest', 'retirement', 'vehicle', 'other'
  value BIGINT NOT NULL, -- cents
  as_of_date DATE DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE pfs_liabilities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  liability_type TEXT NOT NULL, -- 'mortgage', 'auto_loan', 'student_loan', 'credit_card', 'business_loan', 'other'
  balance BIGINT NOT NULL, -- cents
  monthly_payment BIGINT,
  interest_rate DECIMAL(5,3),
  maturity_date DATE,
  as_of_date DATE DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 15. LINKEDIN POSTS
-- ─────────────────────────────────────
CREATE TABLE linkedin_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  media_urls TEXT[],
  scheduled_date TIMESTAMPTZ,
  published_date TIMESTAMPTZ,
  status TEXT DEFAULT 'draft', -- 'draft', 'scheduled', 'published', 'failed'
  linkedin_post_id TEXT, -- returned after publishing
  -- Engagement
  likes INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  impressions INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 16. BUYER CRITERIA
-- ─────────────────────────────────────
CREATE TABLE buyer_criteria (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES contacts(id) ON DELETE CASCADE,
  -- Criteria
  min_keys INTEGER,
  max_keys INTEGER,
  min_price BIGINT,
  max_price BIGINT,
  target_markets TEXT[], -- ['NYC', 'Northeast', 'Southeast']
  preferred_brands TEXT[], -- ['Marriott', 'Hilton']
  property_types TEXT[], -- ['select_service', 'full_service']
  min_cap_rate DECIMAL(5,3),
  max_cap_rate DECIMAL(5,3),
  deal_types TEXT[], -- ['acquisition', 'value_add', 'ground_up', 'conversion']
  equity_available BIGINT,
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 17. EMAIL TEMPLATES
-- ─────────────────────────────────────
CREATE TABLE email_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- 'Credentials Intro', 'BOV Follow-Up', 'Market Update'
  subject TEXT NOT NULL,
  body TEXT NOT NULL, -- supports {{contact.first_name}}, {{property.name}} etc.
  template_type TEXT, -- 'credentials', 'bov', 'follow_up', 'listing', 'market_update', 'custom'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────
-- 18. INTEGRATION TOKENS (encrypted)
-- ─────────────────────────────────────
CREATE TABLE integration_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL, -- 'microsoft', 'google', 'zoho', 'linkedin'
  access_token TEXT, -- should be encrypted at app level
  refresh_token TEXT,
  token_expires_at TIMESTAMPTZ,
  scopes TEXT[],
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, provider)
);

-- ─────────────────────────────────────
-- 19. APP SETTINGS
-- ─────────────────────────────────────
CREATE TABLE app_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  -- Business info
  business_name TEXT DEFAULT 'Besen Advisory Group',
  broker_name TEXT DEFAULT 'Anudeep Gosal',
  broker_title TEXT DEFAULT 'Senior Director',
  broker_email TEXT,
  broker_phone TEXT,
  -- Financial defaults
  default_split DECIMAL(5,2) DEFAULT 60.00,
  federal_tax_rate DECIMAL(5,2) DEFAULT 30.00,
  state_tax_rate DECIMAL(5,2) DEFAULT 8.00,
  city_tax_rate DECIMAL(5,2) DEFAULT 4.00,
  monthly_burn BIGINT DEFAULT 1200000, -- $12,000 in cents
  -- Preferences
  default_follow_up_days INTEGER DEFAULT 14,
  dormant_resurface_months INTEGER DEFAULT 6,
  no_answer_escalation JSONB DEFAULT '[3, 7, 14]'::JSONB, -- days
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- ═══════════════════════════════════════════════════════════════
-- INDEXES
-- ═══════════════════════════════════════════════════════════════

-- Contacts
CREATE INDEX idx_contacts_user ON contacts(user_id);
CREATE INDEX idx_contacts_name ON contacts(user_id, last_name, first_name);
CREATE INDEX idx_contacts_company ON contacts(user_id, company);
CREATE INDEX idx_contacts_role ON contacts(user_id, role);

-- Properties
CREATE INDEX idx_properties_user ON properties(user_id);
CREATE INDEX idx_properties_borough ON properties(user_id, borough);
CREATE INDEX idx_properties_owner_group ON properties(user_id, owner_group);
CREATE INDEX idx_properties_status ON properties(user_id, status);
CREATE INDEX idx_properties_owner ON properties(owner_contact_id);
CREATE INDEX idx_properties_coords ON properties(latitude, longitude);

-- Deals
CREATE INDEX idx_deals_user ON deals(user_id);
CREATE INDEX idx_deals_status ON deals(user_id, status);
CREATE INDEX idx_deals_stage ON deals(user_id, stage_id);
CREATE INDEX idx_deals_property ON deals(property_id);
CREATE INDEX idx_deals_close_date ON deals(user_id, est_close_date);
CREATE INDEX idx_deals_type ON deals(user_id, deal_type);

-- Tasks
CREATE INDEX idx_tasks_user ON tasks(user_id);
CREATE INDEX idx_tasks_due ON tasks(user_id, due_date) WHERE is_completed = FALSE;
CREATE INDEX idx_tasks_dormant ON tasks(user_id, dormant_resurface_date) WHERE is_dormant = TRUE;
CREATE INDEX idx_tasks_deal ON tasks(deal_id);
CREATE INDEX idx_tasks_category ON tasks(user_id, category);

-- Brain Dumps
CREATE INDEX idx_dumps_user ON brain_dumps(user_id);
CREATE INDEX idx_dumps_unsent ON brain_dumps(user_id) WHERE is_sent_to_task = FALSE;

-- Canvass Calls
CREATE INDEX idx_canvass_user ON canvass_calls(user_id);
CREATE INDEX idx_canvass_property ON canvass_calls(property_id);
CREATE INDEX idx_canvass_outcome ON canvass_calls(user_id, outcome);
CREATE INDEX idx_canvass_dormant ON canvass_calls(user_id, dormant_resurface_date) WHERE is_dormant = TRUE;
CREATE INDEX idx_canvass_followup ON canvass_calls(user_id, follow_up_date) WHERE status = 'active';

-- Activities
CREATE INDEX idx_activities_deal ON activities(deal_id);
CREATE INDEX idx_activities_contact ON activities(contact_id);
CREATE INDEX idx_activities_property ON activities(property_id);
CREATE INDEX idx_activities_date ON activities(user_id, created_at DESC);
CREATE INDEX idx_activities_type ON activities(user_id, activity_type);

-- Documents
CREATE INDEX idx_docs_deal ON documents(deal_id);
CREATE INDEX idx_docs_property ON documents(property_id);
CREATE INDEX idx_docs_type ON documents(user_id, doc_type);
CREATE INDEX idx_docs_esign ON documents(user_id, esign_status) WHERE esign_status IS NOT NULL;

-- Calendar
CREATE INDEX idx_cal_user ON calendar_events(user_id);
CREATE INDEX idx_cal_time ON calendar_events(user_id, start_time);
CREATE INDEX idx_cal_deal ON calendar_events(deal_id);

-- Expenses
CREATE INDEX idx_expenses_user ON expenses(user_id);
CREATE INDEX idx_expenses_date ON expenses(user_id, expense_date);
CREATE INDEX idx_expenses_category ON expenses(user_id, category);

-- LinkedIn
CREATE INDEX idx_linkedin_user ON linkedin_posts(user_id);
CREATE INDEX idx_linkedin_scheduled ON linkedin_posts(user_id, scheduled_date) WHERE status = 'scheduled';


-- ═══════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE pipeline_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE brain_dumps ENABLE ROW LEVEL SECURITY;
ALTER TABLE canvass_theses ENABLE ROW LEVEL SECURITY;
ALTER TABLE canvass_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE pfs_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE pfs_liabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE linkedin_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyer_criteria ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE integration_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access their own data
-- Applied to every table with user_id
DO $$
DECLARE
  t TEXT;
BEGIN
  FOR t IN
    SELECT unnest(ARRAY[
      'contacts', 'properties', 'pipeline_stages', 'deals', 'tasks',
      'brain_dumps', 'canvass_theses', 'canvass_calls', 'documents',
      'activities', 'calendar_events', 'expenses', 'tax_payments',
      'pfs_assets', 'pfs_liabilities', 'linkedin_posts', 'buyer_criteria',
      'email_templates', 'integration_tokens', 'app_settings'
    ])
  LOOP
    EXECUTE format(
      'CREATE POLICY "Users access own data" ON %I FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)',
      t
    );
  END LOOP;
END $$;


-- ═══════════════════════════════════════════════════════════════
-- UPDATED_AT TRIGGER
-- ═══════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOR t IN
    SELECT unnest(ARRAY[
      'contacts', 'properties', 'deals', 'tasks', 'canvass_theses',
      'canvass_calls', 'documents', 'calendar_events', 'pfs_assets',
      'pfs_liabilities', 'linkedin_posts', 'buyer_criteria',
      'email_templates', 'integration_tokens', 'app_settings'
    ])
  LOOP
    EXECUTE format(
      'CREATE TRIGGER set_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at()',
      t
    );
  END LOOP;
END $$;


-- ═══════════════════════════════════════════════════════════════
-- SEED DATA: Pipeline Stages
-- ═══════════════════════════════════════════════════════════════
-- Note: user_id must be set after first user registers
-- These will be inserted via the app on first login

-- Default stages for reference:
-- 1. Prospect (#5a6170)
-- 2. Contacted (#7B8AB8)
-- 3. BOV Submitted (#C17F4E)
-- 4. Exclusive Listing (#6B9FC4)
-- 5. Marketing / OM (#8F84B8)
-- 6. Offers Received (#E8A838)
-- 7. LOI Submitted (#B8860B)
-- 8. Contract Out (#C45650)
-- 9. Due Diligence (#4E8B7F)
-- 10. Closing (#5A9E68)
-- 11. Closed / Won (#5A9E68)


-- ═══════════════════════════════════════════════════════════════
-- VIEWS (convenience queries)
-- ═══════════════════════════════════════════════════════════════

-- Active deals with calculated GCI
CREATE VIEW v_deals_with_gci AS
SELECT
  d.*,
  p.name AS property_name,
  p.keys AS property_keys,
  p.city AS property_city,
  p.state AS property_state,
  ps.name AS stage_name,
  ps.color AS stage_color,
  ps.display_order AS stage_order,
  CASE
    WHEN d.fee_type = 'percent' THEN (d.sale_price * d.fee_value / 100)::BIGINT
    ELSE (d.fee_value * 100)::BIGINT -- flat fee stored as dollars, convert to cents
  END AS calc_gross_gci,
  CASE
    WHEN d.fee_type = 'percent' THEN (d.sale_price * d.fee_value / 100 * d.split_percent / 100)::BIGINT
    ELSE (d.fee_value * 100 * d.split_percent / 100)::BIGINT
  END AS calc_net_gci,
  sc.first_name || ' ' || sc.last_name AS seller_name,
  bc.first_name || ' ' || bc.last_name AS buyer_name
FROM deals d
LEFT JOIN properties p ON d.property_id = p.id
LEFT JOIN pipeline_stages ps ON d.stage_id = ps.id
LEFT JOIN contacts sc ON d.seller_contact_id = sc.id
LEFT JOIN contacts bc ON d.buyer_contact_id = bc.id;

-- Dashboard KPIs
CREATE VIEW v_dashboard_kpis AS
SELECT
  user_id,
  COUNT(*) FILTER (WHERE status = 'closed') AS deals_closed,
  COUNT(*) FILTER (WHERE status = 'active') AS deals_active,
  SUM(gross_gci) FILTER (WHERE status = 'closed') AS closed_gci,
  SUM(net_gci) FILTER (WHERE status = 'closed') AS closed_net,
  SUM(gross_gci * probability / 100) FILTER (WHERE status = 'active') AS weighted_pipeline_gci,
  SUM(net_gci * probability / 100) FILTER (WHERE status = 'active') AS weighted_pipeline_net,
  SUM(sale_price) FILTER (WHERE status = 'active') AS active_pipeline_value
FROM deals
GROUP BY user_id;

-- Canvass calls needing follow-up
CREATE VIEW v_canvass_followups AS
SELECT
  cc.*,
  p.name AS property_name,
  p.keys AS property_keys,
  p.address AS property_addr,
  c.first_name || ' ' || c.last_name AS owner_name,
  c.phone AS owner_phone,
  c.email AS owner_email
FROM canvass_calls cc
LEFT JOIN properties p ON cc.property_id = p.id
LEFT JOIN contacts c ON cc.contact_id = c.id
WHERE cc.status = 'active'
  AND cc.follow_up_date <= CURRENT_DATE
  AND cc.is_dormant = FALSE;

-- Dormant calls due to resurface
CREATE VIEW v_dormant_due AS
SELECT
  cc.*,
  p.name AS property_name,
  p.keys AS property_keys,
  c.first_name || ' ' || c.last_name AS owner_name,
  c.phone AS owner_phone
FROM canvass_calls cc
LEFT JOIN properties p ON cc.property_id = p.id
LEFT JOIN contacts c ON cc.contact_id = c.id
WHERE cc.is_dormant = TRUE
  AND cc.dormant_resurface_date <= CURRENT_DATE;

-- Monthly P&L
CREATE VIEW v_monthly_pnl AS
SELECT
  user_id,
  DATE_TRUNC('month', expense_date) AS month,
  category,
  SUM(amount) AS total_cents
FROM expenses
GROUP BY user_id, DATE_TRUNC('month', expense_date), category
ORDER BY month, category;
