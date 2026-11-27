/*
  # Create guardian_checks table

  1. New Tables
    - `guardian_checks`
      - `id` (uuid, primary key)
      - `mint_address` (text) - Solana token mint that was checked
      - `website_url` (text, nullable) - project website that was scanned
      - `token_name` / `token_symbol` (text, nullable) - metadata when available
      - `score` (integer 0-100) - Danger Score
      - `verdict` (text) - Fortified / Watchful / Under Siege / Falling
      - `reasons` (jsonb) - plain-English list of scoring reasons
      - `onchain` (jsonb) - snapshot of mint/freeze authority, supply, top holders
      - `website_summary` (text, nullable) - AI summary of the website
      - `website_status` (text) - ok / failed / skipped / unconfigured
      - `created_at` (timestamptz)
  2. Security
    - Enable RLS
    - Public SELECT: results are intentionally public so every check has a shareable page
    - No INSERT / UPDATE / DELETE policies: only the `guardian-check` edge function
      (service role) can write, so nobody can forge a score from the browser
  3. Indexes
    - `created_at` for the Recent Checks list
    - `(mint_address, created_at)` for the short-lived result cache
*/

CREATE TABLE IF NOT EXISTS guardian_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mint_address text NOT NULL,
  website_url text,
  token_name text,
  token_symbol text,
  score integer NOT NULL DEFAULT 0 CHECK (score >= 0 AND score <= 100),
  verdict text NOT NULL DEFAULT '',
  reasons jsonb NOT NULL DEFAULT '[]'::jsonb,
  onchain jsonb,
  website_summary text,
  website_status text NOT NULL DEFAULT 'skipped',
  created_at timestamptz NOT NULL DEFAULT now()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables
    WHERE schemaname = 'public' AND tablename = 'guardian_checks' AND rowsecurity = true
  ) THEN
    ALTER TABLE guardian_checks ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'guardian_checks'
      AND policyname = 'Anyone can read guardian checks'
  ) THEN
    CREATE POLICY "Anyone can read guardian checks"
      ON guardian_checks FOR SELECT
      TO anon, authenticated
      USING (true);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = 'public' AND tablename = 'guardian_checks'
      AND indexname = 'idx_guardian_checks_created_at'
  ) THEN
    CREATE INDEX idx_guardian_checks_created_at ON guardian_checks (created_at DESC);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = 'public' AND tablename = 'guardian_checks'
      AND indexname = 'idx_guardian_checks_mint_created'
  ) THEN
    CREATE INDEX idx_guardian_checks_mint_created ON guardian_checks (mint_address, created_at DESC);
  END IF;
END $$;
