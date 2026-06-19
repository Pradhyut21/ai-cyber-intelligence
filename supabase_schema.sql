-- Supabase PostgreSQL Schema for ANVESHA (ಅನ್ವೇಷಣೆ)
-- Karnataka State Police Crime Analytics Platform

-- 1. Cases Table
CREATE TABLE IF NOT EXISTS cases (
    id VARCHAR(50) PRIMARY KEY,
    fir_number VARCHAR(100) UNIQUE NOT NULL,
    title TEXT NOT NULL,
    title_kn TEXT NOT NULL,
    description TEXT NOT NULL,
    description_kn TEXT NOT NULL,
    status VARCHAR(50) CHECK (status IN ('open', 'closed', 'under_investigation')) NOT NULL,
    crime_type VARCHAR(100) CHECK (crime_type IN ('theft', 'assault', 'cybercrime', 'financial fraud', 'organized crime', 'trafficking', 'narcotics', 'homicide')) NOT NULL,
    date_reported DATE NOT NULL,
    district VARCHAR(100) NOT NULL,
    station VARCHAR(150) NOT NULL,
    latitude DECIMAL(9,6) NOT NULL,
    longitude DECIMAL(9,6) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Accused Table
CREATE TABLE IF NOT EXISTS accused (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    alias VARCHAR(150),
    age INT NOT NULL,
    gender VARCHAR(50) NOT NULL,
    nationality VARCHAR(100) DEFAULT 'Indian',
    address TEXT NOT NULL,
    risk_score INT CHECK (risk_score BETWEEN 0 AND 100) NOT NULL,
    modus_operandi TEXT NOT NULL,
    modus_operandi_kn TEXT NOT NULL,
    total_cases INT DEFAULT 0,
    repeat_offender BOOLEAN DEFAULT FALSE,
    photo_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Victims Table
CREATE TABLE IF NOT EXISTS victims (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    age INT NOT NULL,
    gender VARCHAR(50) NOT NULL,
    address TEXT NOT NULL,
    case_id VARCHAR(50) REFERENCES cases(id) ON DELETE CASCADE,
    statement_summary TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Case Accused Junction Table
CREATE TABLE IF NOT EXISTS case_accused (
    case_id VARCHAR(50) REFERENCES cases(id) ON DELETE CASCADE,
    accused_id VARCHAR(50) REFERENCES accused(id) ON DELETE CASCADE,
    role VARCHAR(150) NOT NULL,
    PRIMARY KEY (case_id, accused_id)
);

-- 5. Relationships Table
CREATE TABLE IF NOT EXISTS relationships (
    id VARCHAR(50) PRIMARY KEY,
    entity_a_id VARCHAR(50) NOT NULL,
    entity_a_type VARCHAR(50) NOT NULL,
    entity_b_id VARCHAR(50) NOT NULL,
    entity_b_type VARCHAR(50) NOT NULL,
    relationship_type VARCHAR(100) NOT NULL,
    strength INT CHECK (strength BETWEEN 1 AND 10) NOT NULL
);

-- 6. Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
    id VARCHAR(50) PRIMARY KEY,
    accused_id VARCHAR(50) REFERENCES accused(id) ON DELETE CASCADE,
    amount DECIMAL(15,2) NOT NULL,
    transaction_type VARCHAR(50) CHECK (transaction_type IN ('deposit', 'withdrawal', 'transfer')) NOT NULL,
    flagged BOOLEAN DEFAULT FALSE,
    linked_case_id VARCHAR(50) REFERENCES cases(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    description TEXT
);

-- 7. Crime Trends Table
CREATE TABLE IF NOT EXISTS crime_trends (
    id VARCHAR(50) PRIMARY KEY,
    district VARCHAR(100) NOT NULL,
    crime_type VARCHAR(100) NOT NULL,
    month VARCHAR(50) NOT NULL,
    year INT NOT NULL,
    count INT DEFAULT 0
);

-- 8. Users Table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) CHECK (role IN ('investigator', 'analyst', 'supervisor', 'policymaker')) NOT NULL,
    district VARCHAR(100) NOT NULL,
    station VARCHAR(150) NOT NULL
);

-- 9. Conversations Table
CREATE TABLE IF NOT EXISTS conversations (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Messages Table
CREATE TABLE IF NOT EXISTS messages (
    id VARCHAR(50) PRIMARY KEY,
    conversation_id VARCHAR(50) REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(50) CHECK (role IN ('user', 'assistant')) NOT NULL,
    content TEXT NOT NULL,
    language VARCHAR(10) CHECK (language IN ('EN', 'KN')) NOT NULL,
    citations JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- CREATE INDICES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_cases_district ON cases(district);
CREATE INDEX IF NOT EXISTS idx_cases_crime_type ON cases(crime_type);
CREATE INDEX IF NOT EXISTS idx_accused_risk ON accused(risk_score);
CREATE INDEX IF NOT EXISTS idx_transactions_accused ON transactions(accused_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
