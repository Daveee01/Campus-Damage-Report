-- Users table for authentication
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nim VARCHAR(20) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'student',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Allow public read access for authentication
CREATE POLICY "Enable read for authenticated" ON users
    FOR SELECT USING (true);

-- Allow public insert for registration
CREATE POLICY "Enable insert for all users" ON users
    FOR INSERT WITH CHECK (true);

-- Index on NIM
CREATE INDEX IF NOT EXISTS idx_users_nim ON users(nim);

-- Insert default admin
INSERT INTO users (nim, password, name, role) 
VALUES ('admin', crypt('admin123', gen_salt('bf')), 'Administrator', 'admin')
ON CONFLICT (nim) DO UPDATE SET
    password = EXCLUDED.password,
    name = EXCLUDED.name,
    role = EXCLUDED.role;