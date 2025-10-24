-- Health Monitor Platform Database Schema
-- PostgreSQL Database Setup

-- Create database (run this manually: createdb health_monitor)

-- Patients table
CREATE TABLE IF NOT EXISTS patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT,
  village TEXT,
  age INTEGER,
  gender TEXT,
  emergency_contact TEXT,
  healthworker_phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Vitals table
CREATE TABLE IF NOT EXISTS vitals (
  id SERIAL PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT now(),
  heart_rate INTEGER,
  spo2 INTEGER,
  systolic INTEGER,
  diastolic INTEGER,
  temperature NUMERIC(4,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id SERIAL PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT now(),
  type TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  message TEXT NOT NULL,
  acknowledged BOOLEAN DEFAULT FALSE,
  acknowledged_by TEXT,
  acknowledged_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Chatbot sessions table
CREATE TABLE IF NOT EXISTS chat_sessions (
  id SERIAL PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  current_state TEXT DEFAULT 'initial',
  responses JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- SMS logs table
CREATE TABLE IF NOT EXISTS sms_logs (
  id SERIAL PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  alert_id INTEGER REFERENCES alerts(id) ON DELETE CASCADE,
  phone_number TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  twilio_sid TEXT,
  sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_vitals_patient_timestamp ON vitals(patient_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_patient_severity ON alerts(patient_id, severity, acknowledged);
CREATE INDEX IF NOT EXISTS idx_alerts_timestamp ON alerts(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_patient ON chat_sessions(patient_id, session_id);

-- Insert sample patients
INSERT INTO patients (id, name, phone, village, age, gender, emergency_contact, healthworker_phone) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'Rajesh Kumar', '+919876543210', 'Village A', 45, 'Male', '+919876543211', '+919876543212'),
  ('550e8400-e29b-41d4-a716-446655440002', 'Priya Sharma', '+919876543220', 'Village B', 38, 'Female', '+919876543221', '+919876543212'),
  ('550e8400-e29b-41d4-a716-446655440003', 'Amit Singh', '+919876543230', 'Village A', 52, 'Male', '+919876543231', '+919876543212'),
  ('550e8400-e29b-41d4-a716-446655440004', 'Sunita Devi', '+919876543240', 'Village C', 41, 'Female', '+919876543241', '+919876543212')
ON CONFLICT (id) DO NOTHING;
