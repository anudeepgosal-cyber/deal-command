-- ═══════════════════════════════════════════════════════════════
-- DEAL COMMAND — SEED DATA
-- Run AFTER schema.sql and AFTER creating your first user
-- Replace 'YOUR_USER_ID' with your actual auth.users id
-- (find it in Supabase Dashboard → Authentication → Users)
-- ═══════════════════════════════════════════════════════════════

-- Step 1: Set your user ID
-- You'll get this after signing up through the login page
DO $$
DECLARE
  uid UUID := 'YOUR_USER_ID'; -- ← REPLACE THIS
BEGIN

-- ─── Pipeline Stages ───
INSERT INTO pipeline_stages (user_id, name, display_order, color, is_default) VALUES
  (uid, 'Prospect', 1, '#5a6170', true),
  (uid, 'Contacted', 2, '#7B8AB8', false),
  (uid, 'BOV Submitted', 3, '#C17F4E', false),
  (uid, 'Exclusive Listing', 4, '#6B9FC4', false),
  (uid, 'Marketing / OM', 5, '#8F84B8', false),
  (uid, 'Offers Received', 6, '#E8A838', false),
  (uid, 'LOI Submitted', 7, '#B8860B', false),
  (uid, 'Contract Out', 8, '#C45650', false),
  (uid, 'Due Diligence', 9, '#4E8B7F', false),
  (uid, 'Closing', 10, '#5A9E68', false),
  (uid, 'Closed / Won', 11, '#5A9E68', false);

-- ─── App Settings (defaults) ───
INSERT INTO app_settings (user_id) VALUES (uid);

-- ─── Sample Contacts ───
INSERT INTO contacts (user_id, first_name, last_name, company, role, phone, email, tags, source) VALUES
  (uid, 'Rajesh', 'Patel', 'Chesapeake Hospitality LLC', 'owner', '(757) 555-0142', 'rpatel@cheshospitality.com', ARRAY['hotel_owner'], 'canvassing'),
  (uid, 'Suresh', 'Mehta', 'Great Lakes Hospitality', 'owner', '(269) 555-0177', 'smehta@greatlakeshosp.com', ARRAY['hotel_owner', 'succession'], 'canvassing'),
  (uid, 'George', 'Katsoris', 'Genesee Hotel Partners', 'owner', '(315) 555-0234', 'gk@geneseehotel.com', ARRAY['hotel_owner'], 'canvassing'),
  (uid, 'Gosal', 'Group', 'Gosal Hospitality', 'owner', '(718) 555-0199', 'info@gosalhosp.com', ARRAY['hotel_owner', 'repeat_client'], 'referral'),
  (uid, 'Jeremy', 'Miller', 'Miller Capital Partners', 'buyer', '(212) 555-0388', 'jmiller@millercap.com', ARRAY['buyer', 'value_add'], 'conference');

-- ─── Sample Brain Dumps ───
INSERT INTO brain_dumps (user_id, text, detected_category) VALUES
  (uid, 'Call Sukhi about loan assignment docs — needs to sign by Friday', 'phone'),
  (uid, 'Need to underwrite the SI 3 pack before meeting with Jeremy', 'underwrite'),
  (uid, 'Check if Raj wants to look at the Kalamazoo Delta', 'phone'),
  (uid, 'Follow up with Jared on Rego Park OM revisions', 'follow_up'),
  (uid, 'Email blast Q1 hotel market update to buyer list', 'email');

-- ─── Email Templates ───
INSERT INTO email_templates (user_id, name, subject, body, template_type) VALUES
  (uid, 'Credentials Intro', 'Besen Advisory — Credentials', 
   'Hi {{contact.first_name}},

Pleasure speaking with you regarding {{property.name}}.

Attached are our credentials. Besen Advisory has represented $350M+ in hotel transactions across the Northeast.

I''d welcome the opportunity to provide a complimentary Broker Opinion of Value when timing is right.

Best regards,
Anudeep Gosal
Senior Director
Besen Advisory Group', 'credentials'),
  (uid, 'BOV Follow-Up', 'Following Up — BOV for {{property.name}}',
   'Hi {{contact.first_name}},

Following up on the Broker Opinion of Value I sent over for {{property.name}}.

Happy to walk through the analysis in detail or adjust any assumptions. Would a brief call this week work?

Best,
Anudeep', 'follow_up');

END $$;
