-- =============================================
-- MAINTENANCE MANAGEMENT SYSTEM - DATABASE SCHEMA
-- =============================================
-- Run this in your Supabase SQL Editor to create all tables

-- 1. Teams Table
CREATE TABLE IF NOT EXISTS teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    lead_technician TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Technicians Table
CREATE TABLE IF NOT EXISTS technicians (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    phone TEXT,
    specialization TEXT,
    team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'On Leave', 'Inactive')),
    workload_percentage INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Equipment Table
CREATE TABLE IF NOT EXISTS equipment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    company TEXT,
    used_by TEXT,
    location TEXT,
    description TEXT,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Maintenance', 'Retired', 'Critical')),
    health_percentage INTEGER DEFAULT 100 CHECK (health_percentage >= 0 AND health_percentage <= 100),
    purchase_date DATE,
    last_maintenance_date DATE,
    next_maintenance_date DATE,
    maintenance_frequency_days INTEGER DEFAULT 90,
    team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
    technician_id UUID REFERENCES technicians(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Maintenance Requests Table
CREATE TABLE IF NOT EXISTS maintenance_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject TEXT NOT NULL,
    description TEXT,
    equipment_id UUID REFERENCES equipment(id) ON DELETE SET NULL,
    technician_id UUID REFERENCES technicians(id) ON DELETE SET NULL,
    stage TEXT DEFAULT 'New Request' CHECK (stage IN ('New Request', 'In Progress', 'Completed', 'Pending', 'Cancelled')),
    priority TEXT DEFAULT 'Normal' CHECK (priority IN ('Low', 'Normal', 'High', 'Critical')),
    scheduled_date DATE,
    completed_date DATE,
    duration_hours DECIMAL(5,2),
    cost DECIMAL(10,2),
    category TEXT DEFAULT 'Maintenance',
    employee TEXT,
    company TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Maintenance Calendar/Schedule Table
CREATE TABLE IF NOT EXISTS maintenance_calendar (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    equipment_id UUID REFERENCES equipment(id) ON DELETE CASCADE,
    technician_id UUID REFERENCES technicians(id) ON DELETE SET NULL,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    status TEXT DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'In Progress', 'Completed', 'Cancelled')),
    request_id UUID REFERENCES maintenance_requests(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Maintenance Reports/Analytics Table
CREATE TABLE IF NOT EXISTS maintenance_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_type TEXT NOT NULL,
    report_date DATE DEFAULT CURRENT_DATE,
    total_requests INTEGER DEFAULT 0,
    completed_requests INTEGER DEFAULT 0,
    pending_requests INTEGER DEFAULT 0,
    average_completion_time DECIMAL(10,2),
    total_cost DECIMAL(10,2),
    equipment_downtime_hours DECIMAL(10,2),
    technician_utilization DECIMAL(5,2),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

CREATE INDEX IF NOT EXISTS idx_equipment_status ON equipment(status);
CREATE INDEX IF NOT EXISTS idx_equipment_health ON equipment(health_percentage);
CREATE INDEX IF NOT EXISTS idx_equipment_team ON equipment(team_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_requests_stage ON maintenance_requests(stage);
CREATE INDEX IF NOT EXISTS idx_maintenance_requests_priority ON maintenance_requests(priority);
CREATE INDEX IF NOT EXISTS idx_maintenance_requests_equipment ON maintenance_requests(equipment_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_requests_technician ON maintenance_requests(technician_id);
CREATE INDEX IF NOT EXISTS idx_calendar_dates ON maintenance_calendar(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_technicians_team ON technicians(team_id);

-- =============================================
-- TRIGGERS FOR AUTO-UPDATING TIMESTAMPS
-- =============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_equipment_updated_at
    BEFORE UPDATE ON equipment
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_maintenance_requests_updated_at
    BEFORE UPDATE ON maintenance_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- SAMPLE DATA (Optional - for testing)
-- =============================================

-- Insert Sample Teams
INSERT INTO teams (name, description, lead_technician) VALUES
    ('Internal Maintenance', 'General equipment maintenance team', 'Mitchell Admin'),
    ('IT Support', 'Computer and network equipment', 'Sarah Johnson'),
    ('Facilities', 'Building and infrastructure maintenance', 'David Martinez')
ON CONFLICT DO NOTHING;

-- Insert Sample Technicians
INSERT INTO technicians (name, email, specialization, team_id, workload_percentage) 
SELECT 
    'Mitchell Admin', 'mitchell@company.com', 'General Maintenance', t.id, 85
FROM teams t WHERE t.name = 'Internal Maintenance'
UNION ALL
SELECT 
    'Abigail Peterson', 'abigail@company.com', 'Electronics', t.id, 70
FROM teams t WHERE t.name = 'IT Support'
UNION ALL
SELECT 
    'John Smith', 'john@company.com', 'HVAC Systems', t.id, 60
FROM teams t WHERE t.name = 'Facilities'
ON CONFLICT (email) DO NOTHING;

-- Insert Sample Equipment
INSERT INTO equipment (name, category, company, location, status, health_percentage, purchase_date) VALUES
    ('Samsung Monitor 15"', 'Monitors', 'My Company (San Francisco)', 'Office A', 'Active', 95, '2023-01-15'),
    ('HP Laptop i7', 'Computers', 'My Company (San Francisco)', 'Office B', 'Active', 88, '2023-06-20'),
    ('HVAC Unit #1', 'Climate Control', 'My Company (San Francisco)', 'Building North', 'Maintenance', 45, '2020-03-10'),
    ('Industrial Printer', 'Printers', 'My Company (San Francisco)', 'Office C', 'Active', 72, '2022-11-05'),
    ('Server Rack A1', 'Servers', 'My Company (San Francisco)', 'Data Center', 'Critical', 25, '2021-08-15')
ON CONFLICT DO NOTHING;

-- Insert Sample Maintenance Requests
INSERT INTO maintenance_requests (subject, description, priority, stage, scheduled_date) VALUES
    ('Monitor Flickering', 'Samsung monitor showing intermittent flicker', 'Normal', 'New Request', CURRENT_DATE + INTERVAL '2 days'),
    ('Laptop Overheating', 'HP laptop running hot during normal operations', 'High', 'In Progress', CURRENT_DATE),
    ('HVAC Unit Not Cooling', 'Temperature regulation issues in north building', 'Critical', 'In Progress', CURRENT_DATE),
    ('Printer Paper Jam', 'Industrial printer frequently jamming', 'Low', 'Pending', CURRENT_DATE + INTERVAL '5 days')
ON CONFLICT DO NOTHING;

-- =============================================
-- ROW LEVEL SECURITY (Optional - for multi-tenancy)
-- =============================================

-- Enable RLS on all tables (uncomment if you want to add authentication)
-- ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE technicians ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE maintenance_requests ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE maintenance_calendar ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE maintenance_reports ENABLE ROW LEVEL SECURITY;

-- Create policies (example - adjust based on your auth requirements)
-- CREATE POLICY "Enable read access for all users" ON teams FOR SELECT USING (true);
-- CREATE POLICY "Enable insert for authenticated users only" ON teams FOR INSERT WITH CHECK (auth.role() = 'authenticated');

COMMENT ON TABLE teams IS 'Maintenance teams and departments';
COMMENT ON TABLE technicians IS 'Technicians and maintenance personnel';
COMMENT ON TABLE equipment IS 'Equipment inventory and health tracking';
COMMENT ON TABLE maintenance_requests IS 'Maintenance work orders and requests';
COMMENT ON TABLE maintenance_calendar IS 'Scheduled maintenance events';
COMMENT ON TABLE maintenance_reports IS 'Analytics and reporting data';
