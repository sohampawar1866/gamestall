-- This is the schema for the Game Stalls Supabase Database.
-- Run this in the SQL Editor of your Supabase project instance.

-- ============================================================
-- STUDENTS (New internal auth table)
-- ============================================================
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  student_id TEXT UNIQUE NOT NULL, -- GAMEID (e.g. GAMEID-K9F2A1)
  id_type TEXT NOT NULL DEFAULT 'GAMEID' CHECK (id_type IN ('GAMEID')),
  house INTEGER NOT NULL CHECK (house >= 0 AND house <= 3),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- STALLS
-- ============================================================
CREATE TABLE stalls (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  description   TEXT,
  owner_name    TEXT NOT NULL,
  owner_contact TEXT,
  is_active     BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- GAMES
-- ============================================================
CREATE TABLE games (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stall_id    UUID NOT NULL REFERENCES stalls(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT,
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_games_stall_id ON games(stall_id);

-- ============================================================
-- TIERS
-- ============================================================
CREATE TABLE tiers (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id      UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,             -- e.g. "Tier 1"
  tries        INTEGER NOT NULL,          -- e.g. 1, 3, 5
  price_paise  INTEGER NOT NULL,          -- stored in paise (₹20 = 2000)
  description  TEXT,
  is_active    BOOLEAN DEFAULT TRUE,
  created_at   TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_tiers_game_id ON tiers(game_id);

-- ============================================================
-- ORDERS (created before payment)
-- ============================================================
CREATE TABLE orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  razorpay_order_id   TEXT UNIQUE NOT NULL,   -- from Razorpay API
  student_ref_id      UUID NOT NULL REFERENCES students(id), -- references internal students table
  student_id_str      TEXT NOT NULL,           -- BTID or GAMEID string
  tier_id             UUID NOT NULL REFERENCES tiers(id),
  game_id             UUID NOT NULL REFERENCES games(id),
  stall_id            UUID NOT NULL REFERENCES stalls(id),
  amount_paise        INTEGER NOT NULL,        -- verified server-side from tier
  house               INTEGER NOT NULL CHECK (house >= 0 AND house <= 3),
  status              TEXT NOT NULL DEFAULT 'created'
                      CHECK (status IN ('created', 'paid', 'failed', 'refunded')),
  idempotency_key     TEXT UNIQUE NOT NULL,    -- prevent duplicate order creation
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_orders_razorpay_order_id ON orders(razorpay_order_id);
CREATE INDEX idx_orders_student_ref_id ON orders(student_ref_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_stall_id ON orders(stall_id);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- ============================================================
-- PAYMENTS (confirmed after Razorpay webhook / verification)
-- ============================================================
CREATE TABLE payments (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id              UUID NOT NULL REFERENCES orders(id),
  razorpay_payment_id   TEXT UNIQUE NOT NULL,
  razorpay_signature    TEXT NOT NULL,
  amount_paise          INTEGER NOT NULL,
  stall_owner_share_paise    INTEGER NOT NULL,
  organizer_share_paise      INTEGER NOT NULL,
  house_points_awarded  INTEGER NOT NULL,
  verified_at           TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_payments_order_id ON payments(order_id);

-- ============================================================
-- HOUSE POINTS
-- ============================================================
CREATE TABLE house_points (
  house         INTEGER PRIMARY KEY CHECK (house >= 0 AND house <= 3),
  total_points  BIGINT NOT NULL DEFAULT 0,
  updated_at    TIMESTAMPTZ DEFAULT now()
);
-- Seed initial rows
INSERT INTO house_points (house, total_points) VALUES (0,0),(1,0),(2,0),(3,0);

-- ============================================================
-- HOUSE CONFIG (Names and emojis)
-- ============================================================
CREATE TABLE house_config (
  house_index   INTEGER PRIMARY KEY CHECK (house_index >= 0 AND house_index <= 3),
  name          TEXT NOT NULL,
  color         TEXT,
  updated_at    TIMESTAMPTZ DEFAULT now()
);
-- Seed initial rows
INSERT INTO house_config (house_index, name, color) VALUES 
  (0, 'Ringmasters', '#93c5fd'),
  (1, 'Jesters', '#fca5a5'),
  (2, 'Magicians', '#86efac'),
  (3, 'Acrobats', '#fde047');

-- ============================================================
-- ADMINS (separate from student auth)
-- ============================================================
CREATE TABLE admins (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin', 'stall_owner')),
  stall_id      UUID REFERENCES stalls(id) ON DELETE CASCADE, -- Only populated if role is 'stall_owner'
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE stalls        ENABLE ROW LEVEL SECURITY;
ALTER TABLE games         ENABLE ROW LEVEL SECURITY;
ALTER TABLE tiers         ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders        ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments      ENABLE ROW LEVEL SECURITY;
ALTER TABLE house_points  ENABLE ROW LEVEL SECURITY;
ALTER TABLE house_config  ENABLE ROW LEVEL SECURITY;
ALTER TABLE students      ENABLE ROW LEVEL SECURITY;

-- Public read for stalls, games, tiers (via anon key)
CREATE POLICY "Public read stalls"       ON stalls       FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read games"        ON games        FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read tiers"        ON tiers        FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read points"       ON house_points FOR SELECT USING (TRUE);
CREATE POLICY "Public read house config" ON house_config FOR SELECT USING (TRUE);

-- No public policies on Students table. All access is handled securely via the backend service role.

-- Create a procedure for atomic house points addition
CREATE OR REPLACE FUNCTION award_house_points(p_house INTEGER, p_points INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE house_points
  SET total_points = total_points + p_points,
      updated_at = now()
  WHERE house = p_house;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- AUDIT FIXES: TRANSACTIONS & VIEWS
-- ============================================================

-- Atomic Payment Verification RPC
CREATE OR REPLACE FUNCTION verify_payment_transaction(
  p_order_id UUID,
  p_razorpay_payment_id TEXT,
  p_razorpay_signature TEXT,
  p_amount_paise INTEGER,
  p_stall_owner_share_paise INTEGER,
  p_organizer_share_paise INTEGER,
  p_house INTEGER,
  p_house_points INTEGER
) RETURNS UUID AS $$
DECLARE
  v_payment_id UUID;
BEGIN
  -- 1. Insert payment
  INSERT INTO payments (
    order_id, razorpay_payment_id, razorpay_signature, amount_paise, 
    stall_owner_share_paise, organizer_share_paise, house_points_awarded
  ) VALUES (
    p_order_id, p_razorpay_payment_id, p_razorpay_signature, p_amount_paise,
    p_stall_owner_share_paise, p_organizer_share_paise, p_house_points
  ) RETURNING id INTO v_payment_id;

  -- 2. Update order
  UPDATE orders SET status = 'paid', updated_at = now() WHERE id = p_order_id;

  -- 3. Update house points
  UPDATE house_points SET total_points = total_points + p_house_points, updated_at = now() WHERE house = p_house;

  RETURN v_payment_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aggregated Revenue View
CREATE OR REPLACE VIEW stall_revenue_aggregation AS
SELECT 
  o.stall_id,
  s.name as stall_name,
  SUM(p.amount_paise) as total_paise,
  SUM(p.stall_owner_share_paise) as owner_share_paise,
  SUM(p.organizer_share_paise) as organizer_share_paise,
  COUNT(p.id) as transaction_count
FROM payments p
JOIN orders o ON p.order_id = o.id
JOIN stalls s ON o.stall_id = s.id
GROUP BY o.stall_id, s.name;
