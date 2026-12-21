/*
# Create review_analyses table (single-tenant, no auth)

1. New Tables
- `review_analyses`: stores results of fake review detection runs
  - `id` (uuid, primary key)
  - `review_text` (text, the review that was analyzed)
  - `is_fake` (boolean, whether the review was detected as fake)
  - `confidence` (numeric, confidence score 0-100)
  - `sentiment_score` (numeric, sentiment polarity -100 to 100)
  - `features` (jsonb, breakdown of detected features/indicators)
  - `word_count` (integer, number of words in the review)
  - `created_at` (timestamptz, when the analysis was performed)

2. Security
- Enable RLS on `review_analyses`.
- Allow anon + authenticated CRUD because this is a public demo app for a college expo (no sign-in required).
- All data is intentionally shared/public so expo visitors can see the detection history.
*/

CREATE TABLE IF NOT EXISTS review_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_text text NOT NULL,
  is_fake boolean NOT NULL,
  confidence numeric NOT NULL DEFAULT 0,
  sentiment_score numeric NOT NULL DEFAULT 0,
  features jsonb NOT NULL DEFAULT '{}'::jsonb,
  word_count integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE review_analyses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_analyses" ON review_analyses;
CREATE POLICY "anon_select_analyses" ON review_analyses FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_analyses" ON review_analyses;
CREATE POLICY "anon_insert_analyses" ON review_analyses FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_analyses" ON review_analyses;
CREATE POLICY "anon_delete_analyses" ON review_analyses FOR DELETE
TO anon, authenticated USING (true);