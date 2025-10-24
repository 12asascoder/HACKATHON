-- Production Database Schema for Health Monitor Platform
-- This schema supports full production deployment with all features

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) DEFAULT 'patient' CHECK (role IN ('patient', 'doctor', 'nurse', 'admin')),
    phone VARCHAR(20),
    date_of_birth DATE,
    gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other')),
    address TEXT,
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE
);

-- Patients table (extends users)
CREATE TABLE IF NOT EXISTS patients (
    id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    patient_id VARCHAR(50) UNIQUE NOT NULL,
    medical_history TEXT,
    allergies TEXT,
    current_medications TEXT,
    chronic_conditions TEXT,
    insurance_provider VARCHAR(100),
    insurance_number VARCHAR(100),
    primary_doctor_id UUID REFERENCES users(id),
    village VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Doctors table (extends users)
CREATE TABLE IF NOT EXISTS doctors (
    id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    license_number VARCHAR(50) UNIQUE NOT NULL,
    specialization VARCHAR(100),
    hospital_affiliation VARCHAR(200),
    consultation_fee DECIMAL(10,2),
    experience_years INTEGER,
    rating DECIMAL(3,2) DEFAULT 0.0,
    total_consultations INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Vital signs table
CREATE TABLE IF NOT EXISTS vitals (
    id SERIAL PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    heart_rate INTEGER CHECK (heart_rate > 0 AND heart_rate < 300),
    spo2 INTEGER CHECK (spo2 >= 0 AND spo2 <= 100),
    systolic INTEGER CHECK (systolic > 0 AND systolic < 300),
    diastolic INTEGER CHECK (diastolic > 0 AND diastolic < 200),
    temperature DECIMAL(4,2) CHECK (temperature > 30 AND temperature < 45),
    respiratory_rate INTEGER CHECK (respiratory_rate > 0 AND respiratory_rate < 50),
    blood_glucose DECIMAL(5,2) CHECK (blood_glucose >= 0 AND blood_glucose < 1000),
    weight DECIMAL(5,2) CHECK (weight > 0 AND weight < 500),
    height DECIMAL(5,2) CHECK (height > 0 AND height < 300),
    bmi DECIMAL(4,2) CHECK (bmi > 0 AND bmi < 100),
    device_id VARCHAR(100),
    device_type VARCHAR(50),
    location_lat DECIMAL(10,8),
    location_lng DECIMAL(11,8),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Alerts table
CREATE TABLE IF NOT EXISTS alerts (
    id SERIAL PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES doctors(id),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    message TEXT NOT NULL,
    acknowledged BOOLEAN DEFAULT FALSE,
    acknowledged_by UUID REFERENCES users(id),
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    escalation_level INTEGER DEFAULT 0,
    sms_sent BOOLEAN DEFAULT FALSE,
    email_sent BOOLEAN DEFAULT FALSE,
    push_notification_sent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- AI Insights table
CREATE TABLE IF NOT EXISTS ai_insights (
    id SERIAL PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    insight_type VARCHAR(50) NOT NULL,
    confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    risk_score DECIMAL(3,2) CHECK (risk_score >= 0 AND risk_score <= 1),
    prediction_data JSONB,
    recommendations JSONB,
    model_version VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Voice Analysis table
CREATE TABLE IF NOT EXISTS voice_analyses (
    id SERIAL PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    session_id VARCHAR(100),
    audio_file_path VARCHAR(500),
    transcription TEXT,
    emotional_state JSONB,
    urgency_level VARCHAR(20) CHECK (urgency_level IN ('low', 'medium', 'high', 'critical')),
    symptoms_detected JSONB,
    confidence_score DECIMAL(3,2),
    processing_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Telemedicine Sessions table
CREATE TABLE IF NOT EXISTS telemedicine_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES doctors(id),
    session_type VARCHAR(50) DEFAULT 'consultation',
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'completed', 'cancelled')),
    scheduled_at TIMESTAMP WITH TIME ZONE,
    started_at TIMESTAMP WITH TIME ZONE,
    ended_at TIMESTAMP WITH TIME ZONE,
    duration_minutes INTEGER,
    notes TEXT,
    prescription_data JSONB,
    recording_file_path VARCHAR(500),
    quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Prescriptions table
CREATE TABLE IF NOT EXISTS prescriptions (
    id SERIAL PRIMARY KEY,
    session_id UUID REFERENCES telemedicine_sessions(id) ON DELETE CASCADE,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES doctors(id),
    medication_name VARCHAR(200) NOT NULL,
    dosage VARCHAR(100),
    frequency VARCHAR(100),
    duration VARCHAR(100),
    instructions TEXT,
    quantity INTEGER,
    refills INTEGER DEFAULT 0,
    prescribed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE
);

-- Medication Compliance table
CREATE TABLE IF NOT EXISTS medication_compliance (
    id SERIAL PRIMARY KEY,
    prescription_id INTEGER REFERENCES prescriptions(id) ON DELETE CASCADE,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    scheduled_time TIMESTAMP WITH TIME ZONE,
    taken_time TIMESTAMP WITH TIME ZONE,
    taken BOOLEAN DEFAULT FALSE,
    skipped_reason VARCHAR(200),
    side_effects TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Health Reports table
CREATE TABLE IF NOT EXISTS health_reports (
    id SERIAL PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES doctors(id),
    report_type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    file_path VARCHAR(500),
    is_urgent BOOLEAN DEFAULT FALSE,
    shared_with_patient BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    action_url VARCHAR(500),
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    read_at TIMESTAMP WITH TIME ZONE
);

-- Device Management table
CREATE TABLE IF NOT EXISTS devices (
    id SERIAL PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    device_id VARCHAR(100) UNIQUE NOT NULL,
    device_type VARCHAR(50) NOT NULL,
    device_name VARCHAR(100),
    manufacturer VARCHAR(100),
    model VARCHAR(100),
    firmware_version VARCHAR(50),
    battery_level INTEGER CHECK (battery_level >= 0 AND battery_level <= 100),
    is_active BOOLEAN DEFAULT TRUE,
    last_sync TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit Log table
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50),
    resource_id VARCHAR(100),
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- System Settings table
CREATE TABLE IF NOT EXISTS system_settings (
    id SERIAL PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    setting_type VARCHAR(50) DEFAULT 'string',
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_vitals_patient_timestamp ON vitals(patient_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_patient_severity ON alerts(patient_id, severity, acknowledged);
CREATE INDEX IF NOT EXISTS idx_ai_insights_patient_timestamp ON ai_insights(patient_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_voice_analyses_patient_timestamp ON voice_analyses(patient_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_telemedicine_sessions_patient ON telemedicine_sessions(patient_id, status);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_action ON audit_logs(user_id, action, created_at DESC);

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_doctors_updated_at BEFORE UPDATE ON doctors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_telemedicine_sessions_updated_at BEFORE UPDATE ON telemedicine_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_health_reports_updated_at BEFORE UPDATE ON health_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_system_settings_updated_at BEFORE UPDATE ON system_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, description, is_public) VALUES
('heart_rate_normal_min', '60', 'integer', 'Minimum normal heart rate', true),
('heart_rate_normal_max', '100', 'integer', 'Maximum normal heart rate', true),
('spo2_normal_min', '95', 'integer', 'Minimum normal SpO2', true),
('temperature_normal_min', '36.1', 'decimal', 'Minimum normal temperature', true),
('temperature_normal_max', '37.2', 'decimal', 'Maximum normal temperature', true),
('systolic_normal_max', '120', 'integer', 'Maximum normal systolic pressure', true),
('diastolic_normal_max', '80', 'integer', 'Maximum normal diastolic pressure', true),
('ai_model_version', '1.0.0', 'string', 'Current AI model version', false),
('platform_version', '1.0.0', 'string', 'Platform version', true),
('maintenance_mode', 'false', 'boolean', 'Maintenance mode flag', true)
ON CONFLICT (setting_key) DO NOTHING;

-- Insert sample data for demo
INSERT INTO users (id, email, password_hash, first_name, last_name, role, phone, date_of_birth, gender) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'rajesh.kumar@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Qz8K2', 'Rajesh', 'Kumar', 'patient', '+91-9876543210', '1985-03-15', 'male'),
('550e8400-e29b-41d4-a716-446655440002', 'priya.sharma@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Qz8K2', 'Priya', 'Sharma', 'patient', '+91-9876543211', '1990-07-22', 'female'),
('550e8400-e29b-41d4-a716-446655440003', 'amit.singh@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Qz8K2', 'Amit', 'Singh', 'patient', '+91-9876543212', '1978-11-08', 'male'),
('550e8400-e29b-41d4-a716-446655440004', 'sunita.devi@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Qz8K2', 'Sunita', 'Devi', 'patient', '+91-9876543213', '1992-05-30', 'female'),
('550e8400-e29b-41d4-a716-446655440005', 'dr.smith@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Qz8K2', 'Dr. John', 'Smith', 'doctor', '+91-9876543214', '1970-01-15', 'male')
ON CONFLICT (id) DO NOTHING;

INSERT INTO patients (id, patient_id, medical_history, allergies, current_medications, chronic_conditions, village) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'P001', 'Hypertension, Diabetes Type 2', 'Penicillin', 'Metformin 500mg, Lisinopril 10mg', 'Hypertension, Diabetes', 'Village A'),
('550e8400-e29b-41d4-a716-446655440002', 'P002', 'Asthma', 'None', 'Albuterol inhaler', 'Asthma', 'Village B'),
('550e8400-e29b-41d4-a716-446655440003', 'P003', 'Heart Disease', 'Aspirin', 'Aspirin 81mg, Atorvastatin 20mg', 'Coronary Artery Disease', 'Village C'),
('550e8400-e29b-41d4-a716-446655440004', 'P004', 'None', 'None', 'None', 'None', 'Village D')
ON CONFLICT (id) DO NOTHING;

INSERT INTO doctors (id, license_number, specialization, hospital_affiliation, consultation_fee, experience_years) VALUES
('550e8400-e29b-41d4-a716-446655440005', 'DOC123456', 'Internal Medicine', 'City General Hospital', 500.00, 15)
ON CONFLICT (id) DO NOTHING;

-- Insert sample vital signs
INSERT INTO vitals (patient_id, heart_rate, spo2, systolic, diastolic, temperature, respiratory_rate, weight, height, bmi, device_id, device_type) VALUES
('550e8400-e29b-41d4-a716-446655440001', 75, 98, 120, 80, 36.5, 16, 70.0, 170.0, 24.2, 'DEV001', 'smartwatch'),
('550e8400-e29b-41d4-a716-446655440002', 85, 96, 110, 75, 36.8, 18, 55.0, 160.0, 21.5, 'DEV002', 'smartwatch'),
('550e8400-e29b-41d4-a716-446655440003', 95, 94, 140, 90, 37.1, 20, 80.0, 175.0, 26.1, 'DEV003', 'smartwatch'),
('550e8400-e29b-41d4-a716-446655440004', 70, 99, 105, 70, 36.3, 14, 60.0, 165.0, 22.0, 'DEV004', 'smartwatch')
ON CONFLICT DO NOTHING;
