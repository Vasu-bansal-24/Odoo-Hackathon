-- =============================================
-- WORK CENTERS TABLE SCHEMA
-- =============================================
-- Run this in your Supabase SQL Editor to create the work_centers table

CREATE TABLE IF NOT EXISTS work_centers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    tag TEXT,
    alternative_workcenters TEXT,
    cost_per_hour DECIMAL(10,2) DEFAULT 1.0,
    capacity_hours_per_day INTEGER DEFAULT 8,
    time_efficiency_percentage INTEGER DEFAULT 100,
    oee_target_percentage DECIMAL(5,2) DEFAULT 0,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_work_centers_active ON work_centers(active);
CREATE INDEX IF NOT EXISTS idx_work_centers_code ON work_centers(code);

-- Trigger for auto-updating timestamps
CREATE TRIGGER update_work_centers_updated_at
    BEFORE UPDATE ON work_centers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Sample data
INSERT INTO work_centers (name, code, tag, alternative_workcenters, cost_per_hour, capacity_hours_per_day, time_efficiency_percentage, oee_target_percentage, active) VALUES
    ('Assembly 1', 'ASM-01', '-', '-', 1.0, 8, 100, 34.59, true),
    ('Drill 1', 'DRL-01', '-', '-', 1.0, 8, 100, 90.0, false),
    ('Welding Station 1', 'WLD-01', 'Heavy Duty', 'WLD-02', 2.5, 8, 95, 75.0, true),
    ('CNC Machine 1', 'CNC-01', 'Precision', '-', 5.0, 16, 98, 82.5, true)
ON CONFLICT (code) DO NOTHING;

COMMENT ON TABLE work_centers IS 'Operational work centers for maintenance and production';
COMMENT ON COLUMN work_centers.oee_target_percentage IS 'Overall Equipment Effectiveness target percentage';
COMMENT ON COLUMN work_centers.time_efficiency_percentage IS 'Time efficiency percentage for the work center';
