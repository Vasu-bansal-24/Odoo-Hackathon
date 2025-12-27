-- Add missing columns to maintenance_requests table
ALTER TABLE maintenance_requests 
ADD COLUMN IF NOT EXISTS technician_id UUID REFERENCES technicians(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS scheduled_date DATE,
ADD COLUMN IF NOT EXISTS completed_date DATE,
ADD COLUMN IF NOT EXISTS duration_hours DECIMAL(5,2),
ADD COLUMN IF NOT EXISTS cost DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Maintenance',
ADD COLUMN IF NOT EXISTS employee TEXT,
ADD COLUMN IF NOT EXISTS company TEXT,
ADD COLUMN IF NOT EXISTS notes TEXT,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Update the stage check constraint to include all valid stages
ALTER TABLE maintenance_requests DROP CONSTRAINT IF EXISTS maintenance_requests_stage_check;
ALTER TABLE maintenance_requests 
ADD CONSTRAINT maintenance_requests_stage_check 
CHECK (stage IN ('New Request', 'In Progress', 'Completed', 'Pending', 'Cancelled'));

-- Update the priority check constraint to include all valid priorities
ALTER TABLE maintenance_requests DROP CONSTRAINT IF EXISTS maintenance_requests_priority_check;
ALTER TABLE maintenance_requests 
ADD CONSTRAINT maintenance_requests_priority_check 
CHECK (priority IN ('Low', 'Normal', 'High', 'Critical'));
