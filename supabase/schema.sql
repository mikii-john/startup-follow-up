-- Startups & SME Registration, Follow-Up, and Transformation Monitoring System Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. SMES & STARTUPS MASTER TABLE
CREATE TABLE IF NOT EXISTS public.smes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    uid_code TEXT UNIQUE NOT NULL,
    company_name TEXT NOT NULL,
    business_type TEXT NOT NULL CHECK (business_type IN ('Startup', 'SME')),
    sector TEXT NOT NULL,
    stage TEXT NOT NULL CHECK (stage IN ('Ideation', 'Seed', 'Growth', 'Scale-up')),
    status TEXT NOT NULL CHECK (status IN ('Submitted', 'Verified', 'In-Transformation', 'Graduated')),
    founder_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    location TEXT NOT NULL,
    revenue_annual NUMERIC DEFAULT 0,
    employee_count INT DEFAULT 1,
    digital_maturity_score NUMERIC DEFAULT 0 CHECK (digital_maturity_score >= 0 AND digital_maturity_score <= 100),
    transformation_index NUMERIC DEFAULT 0 CHECK (transformation_index >= 0 AND transformation_index <= 100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. FOLLOW-UP LOGS & INTERVENTIONS TABLE
CREATE TABLE IF NOT EXISTS public.followup_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sme_id UUID NOT NULL REFERENCES public.smes(id) ON DELETE CASCADE,
    officer_name TEXT NOT NULL,
    interaction_type TEXT NOT NULL CHECK (interaction_type IN ('Site Visit', 'Advisory Call', 'Milestone Review', 'Audit', 'Workshop')),
    notes TEXT NOT NULL,
    action_items TEXT[] DEFAULT '{}',
    status TEXT NOT NULL CHECK (status IN ('Pending', 'In-Progress', 'Completed')),
    logged_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. TRANSFORMATION METRICS & DIAGNOSTICS TABLE
CREATE TABLE IF NOT EXISTS public.transformation_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sme_id UUID NOT NULL REFERENCES public.smes(id) ON DELETE CASCADE,
    digitalization_score NUMERIC DEFAULT 0 CHECK (digitalization_score >= 0 AND digitalization_score <= 100),
    operational_efficiency NUMERIC DEFAULT 0 CHECK (operational_efficiency >= 0 AND operational_efficiency <= 100),
    market_expansion_score NUMERIC DEFAULT 0 CHECK (market_expansion_score >= 0 AND market_expansion_score <= 100),
    financial_health_score NUMERIC DEFAULT 0 CHECK (financial_health_score >= 0 AND financial_health_score <= 100),
    esg_sustainability_score NUMERIC DEFAULT 0 CHECK (esg_sustainability_score >= 0 AND esg_sustainability_score <= 100),
    overall_index NUMERIC DEFAULT 0 CHECK (overall_index >= 0 AND overall_index <= 100),
    assessment_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. GROWTH LEVEL CHECKPOINTS TABLE
CREATE TABLE IF NOT EXISTS public.growth_checkpoints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sme_id UUID NOT NULL REFERENCES public.smes(id) ON DELETE CASCADE,
    interval_mark TEXT NOT NULL CHECK (interval_mark IN ('Baseline', '6-Month', '1-Year', '2-Year', '3-Year', 'Custom')),
    assessment_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    level_number INT NOT NULL CHECK (level_number >= 1 AND level_number <= 5),
    stage TEXT NOT NULL CHECK (stage IN ('Ideation', 'Seed', 'Growth', 'Scale-up', 'Mature')),
    revenue_annual NUMERIC DEFAULT 0,
    employee_count INT DEFAULT 1,
    customer_count INT DEFAULT 0,
    mrr_arr NUMERIC DEFAULT 0,
    digital_maturity_score NUMERIC DEFAULT 0 CHECK (digital_maturity_score >= 0 AND digital_maturity_score <= 100),
    progress_notes TEXT NOT NULL,
    challenges_faced TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.smes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.followup_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transformation_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_checkpoints ENABLE ROW LEVEL SECURITY;

-- Public & Authenticated Read Policies
DROP POLICY IF EXISTS "Allow public read access to smes" ON public.smes;
CREATE POLICY "Allow public read access to smes" ON public.smes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public read access to followup_logs" ON public.followup_logs;
CREATE POLICY "Allow public read access to followup_logs" ON public.followup_logs FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public read access to transformation_metrics" ON public.transformation_metrics;
CREATE POLICY "Allow public read access to transformation_metrics" ON public.transformation_metrics FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public read access to growth_checkpoints" ON public.growth_checkpoints;
CREATE POLICY "Allow public read access to growth_checkpoints" ON public.growth_checkpoints FOR SELECT USING (true);

-- Insert & Update Policies for Authenticated / Anon demo clients
DROP POLICY IF EXISTS "Allow public insert to smes" ON public.smes;
CREATE POLICY "Allow public insert to smes" ON public.smes FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update to smes" ON public.smes;
CREATE POLICY "Allow public update to smes" ON public.smes FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow public insert to followup_logs" ON public.followup_logs;
CREATE POLICY "Allow public insert to followup_logs" ON public.followup_logs FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update to followup_logs" ON public.followup_logs;
CREATE POLICY "Allow public update to followup_logs" ON public.followup_logs FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow public insert to transformation_metrics" ON public.transformation_metrics;
CREATE POLICY "Allow public insert to transformation_metrics" ON public.transformation_metrics FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update to transformation_metrics" ON public.transformation_metrics;
CREATE POLICY "Allow public update to transformation_metrics" ON public.transformation_metrics FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow public insert to growth_checkpoints" ON public.growth_checkpoints;
CREATE POLICY "Allow public insert to growth_checkpoints" ON public.growth_checkpoints FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update to growth_checkpoints" ON public.growth_checkpoints;
CREATE POLICY "Allow public update to growth_checkpoints" ON public.growth_checkpoints FOR UPDATE USING (true);


