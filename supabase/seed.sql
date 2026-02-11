-- ═══════════════════════════════════════════════════
-- DEAL COMMAND — Seed Data
-- Run AFTER schema.sql, AFTER signing up via the app
-- Replace YOUR_USER_ID with your auth.users UUID
-- (Dashboard → Authentication → Users → copy UUID)
-- ═══════════════════════════════════════════════════

INSERT INTO contacts (user_id, first_name, last_name, company, title, phone, email, contact_type) VALUES
('YOUR_USER_ID', 'Raj', 'Mehta', 'Empire Hospitality', 'Principal', '(646) 555-1001', 'raj@empirehospitality.com', 'buyer'),
('YOUR_USER_ID', 'Sukhi', 'Singh', 'First Capital Group', 'Managing Partner', '(917) 555-2002', 'sukhi@firstcapital.com', 'buyer'),
('YOUR_USER_ID', 'Sarah', 'Chen', 'Pacific Capital Partners', 'VP Acquisitions', '(212) 555-3003', 'schen@pacificcap.com', 'buyer'),
('YOUR_USER_ID', 'Sam', 'Chang', 'McSam Hotel Group', 'CEO', '(212) 555-4004', 'sam@mcsamhotels.com', 'owner'),
('YOUR_USER_ID', 'Jeremy', 'Gosal', 'Gosal Hospitality', 'Principal', '(929) 555-5005', 'jeremy@gosalhospitality.com', 'owner'),
('YOUR_USER_ID', 'David', 'Park', 'Rosenberg & Estis', 'Partner', '(212) 555-6006', 'dpark@rosenberg-estis.com', 'attorney'),
('YOUR_USER_ID', 'Michael', 'Torres', 'Arbor Realty Trust', 'VP Originations', '(516) 555-7007', 'mtorres@arbor.com', 'lender'),
('YOUR_USER_ID', 'Navneet', 'Soni', 'Soni Hotel Group', 'President', '(718) 555-8008', 'nav@sonihotels.com', 'owner'),
('YOUR_USER_ID', 'Jared', 'Klein', 'Besen Hotel Advisory', 'Analyst', '(212) 555-9009', 'jklein@besenadvisory.com', 'broker'),
('YOUR_USER_ID', 'Vijay', 'Patel', 'VP Hotels LLC', 'Owner', '(718) 555-0010', 'vijay@vphotels.com', 'owner');

INSERT INTO properties (user_id, name, address, city, state, borough, keys, brand, year_built, latitude, longitude, franchise_flag, str_chain_scale) VALUES
('YOUR_USER_ID', 'Wyndham Garden Rego Park', '61-27 Junction Blvd', 'Rego Park', 'NY', 'Queens', 76, 'Wyndham', 1985, 40.729, -73.864, 'franchised', 'midscale'),
('YOUR_USER_ID', 'Bellerose Hotel', '241-02 Jamaica Ave', 'Bellerose', 'NY', NULL, 45, NULL, 1975, 40.7232, -73.7289, 'independent', 'economy'),
('YOUR_USER_ID', 'Hampton Inn Rochester Greece', '820 W Ridge Rd', 'Rochester', 'NY', NULL, 110, 'Hilton', 2008, 43.2178, -77.6557, 'franchised', 'upper-midscale'),
('YOUR_USER_ID', 'SI 3 Pack Portfolio', 'Various', 'Staten Island', 'NY', 'Staten Island', 378, 'Various', 2000, 40.618, -74.165, 'franchised', 'upper-midscale'),
('YOUR_USER_ID', 'Paramount Hotel', '235 W 46th St', 'New York', 'NY', 'Manhattan', 597, NULL, 1928, 40.759, -73.987, 'independent', 'upscale'),
('YOUR_USER_ID', 'Stage Coach Motel', '123 Route 17', 'Hillburn', 'NY', NULL, 30, NULL, 1965, 41.124, -74.167, 'independent', 'economy'),
('YOUR_USER_ID', '414 Hotel', '414 W 46th St', 'New York', 'NY', 'Manhattan', 22, NULL, 2014, 40.762, -73.993, 'independent', 'upscale');

INSERT INTO deals (user_id, name, deal_type, status, stage_name, stage_order, stage_color, probability, sale_price, fee_type, fee_value, split_percent, est_close_date) VALUES
('YOUR_USER_ID', 'Wyndham Rego Park', 'listing', 'active', 'Marketing / OM', 5, '#8F84B8', 60, 1850000000, 'percent', 1.5, 60, '2026-06-30'),
('YOUR_USER_ID', 'Bellerose Refi', 'consulting', 'active', 'Closing', 10, '#5A9E68', 90, 820000000, 'flat', 75000, 50, '2026-03-15'),
('YOUR_USER_ID', 'SI 3 Pack', 'offmarket', 'active', 'BOV Submitted', 3, '#C17F4E', 25, 1200000000, 'percent', 2.0, 60, '2026-09-30'),
('YOUR_USER_ID', 'Hampton Rochester', 'listing', 'active', 'Exclusive Listing', 4, '#6B9FC4', 50, 950000000, 'percent', 1.0, 50, '2026-07-31'),
('YOUR_USER_ID', 'Paramount Hotel', 'listing', 'active', 'LOI Submitted', 7, '#B8860B', 40, 4200000000, 'percent', 1.0, 60, '2026-08-15'),
('YOUR_USER_ID', 'Stage Coach', 'offmarket', 'active', 'Contract Out', 8, '#C45650', 80, 280000000, 'percent', 3.0, 50, '2026-04-01'),
('YOUR_USER_ID', '414 Hotel NYC', 'listing', 'closed', 'Closed / Won', 11, '#5A9E68', 100, 1500000000, 'percent', 1.5, 60, '2026-02-01');

UPDATE deals SET actual_close_date = '2026-02-01' WHERE name = '414 Hotel NYC' AND user_id = 'YOUR_USER_ID';

INSERT INTO brain_dumps (user_id, content, category, sent_to_tasks) VALUES
('YOUR_USER_ID', 'Call Sukhi about loan assignment docs — sign by Friday', 'phone', false),
('YOUR_USER_ID', 'Underwrite the SI 3 pack before Jeremy meeting', 'underwrite', false),
('YOUR_USER_ID', 'Check if Raj wants the Kalamazoo Delta', 'phone', false),
('YOUR_USER_ID', 'Follow up with Jared on Rego Park OM revisions', 'followup', false),
('YOUR_USER_ID', 'Email blast Q1 hotel market update to buyer list', 'email', false);

INSERT INTO tasks (user_id, title, category, priority, is_completed, estimated_minutes) VALUES
('YOUR_USER_ID', 'Send credentials to Sam Chang re: 47th St hotel', 'email', 'high', false, 15),
('YOUR_USER_ID', 'Run proforma on SI 3 Pack — use 8% cap baseline', 'underwrite', 'high', false, 120),
('YOUR_USER_ID', 'Call Arbor about Hampton Rochester refi terms', 'phone', 'medium', false, 15),
('YOUR_USER_ID', 'Research Lightstone portfolio — any sellers?', 'research', 'medium', false, 30),
('YOUR_USER_ID', 'Schedule lunch with Raj Mehta re: pipeline deals', 'meeting', 'low', false, 10),
('YOUR_USER_ID', 'Update STR data for Rego Park competitive set', 'research', 'medium', false, 45),
('YOUR_USER_ID', 'Draft LOI for Stage Coach acquisition', 'admin', 'high', false, 60);

INSERT INTO canvass_theses (user_id, name, description, target_brand, target_market, status) VALUES
('YOUR_USER_ID', 'NYC Select-Service 50-150 Keys', 'Target independently owned select-service hotels in outer boroughs', 'Any', 'NYC', 'active'),
('YOUR_USER_ID', 'Upstate NY Distressed', 'Hotels with deferred PIP or DSCR pressure in secondary markets', 'Hilton, Marriott', 'Upstate NY', 'active'),
('YOUR_USER_ID', 'Delta Hotels Northeast', 'Delta by Marriott conversion opportunities in the Northeast', 'Marriott', 'Northeast', 'paused');

INSERT INTO expenses (user_id, date, description, amount, category, vendor, is_deductible) VALUES
('YOUR_USER_ID', '2026-01-05', 'CoStar subscription', 49900, 'subscriptions', 'CoStar', true),
('YOUR_USER_ID', '2026-01-08', 'Client lunch — Raj Mehta', 18500, 'entertainment', 'The Capital Grille', true),
('YOUR_USER_ID', '2026-01-12', 'Uber to SI property tour', 6800, 'travel', 'Uber', true),
('YOUR_USER_ID', '2026-01-15', 'REBNY annual dues', 75000, 'dues', 'REBNY', true),
('YOUR_USER_ID', '2026-01-20', 'LinkedIn Premium', 5999, 'subscriptions', 'LinkedIn', true),
('YOUR_USER_ID', '2026-01-25', 'AAHOA conference registration', 35000, 'travel', 'AAHOA', true),
('YOUR_USER_ID', '2026-02-01', 'CoStar subscription', 49900, 'subscriptions', 'CoStar', true),
('YOUR_USER_ID', '2026-02-03', 'Office supplies', 8500, 'office', 'Staples', true),
('YOUR_USER_ID', '2026-02-05', 'Client dinner — closing', 32000, 'entertainment', 'Eleven Madison Park', true);
