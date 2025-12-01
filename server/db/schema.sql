-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Pools Table (Products)
CREATE TABLE IF NOT EXISTS pools (
    id VARCHAR(50) PRIMARY KEY, -- e.g., 'semilla', 'impulso'
    name VARCHAR(100) NOT NULL,
    description TEXT,
    risk_level VARCHAR(20), -- 'Bajo', 'Medio', 'Alto'
    min_entry DECIMAL(10, 2),
    total_capacity INTEGER,
    current_users INTEGER DEFAULT 0,
    base_yield DECIMAL(5, 2) -- e.g., 12.50
);

-- Investments Table (User <-> Pool Relationship)
CREATE TABLE IF NOT EXISTS investments (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    pool_id VARCHAR(50) REFERENCES pools(id) ON DELETE CASCADE,
    amount DECIMAL(15, 2) NOT NULL,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, pool_id) -- One active investment per pool per user
);

-- Initial Seed Data (Safe to run multiple times due to conflict handling)
INSERT INTO pools (id, name, description, risk_level, min_entry, total_capacity, current_users, base_yield)
VALUES 
    ('semilla', 'Pool Semilla', 'Deuda Gubernamental (Cetes/Bonos). Ideal para tu fondo de emergencia.', 'Bajo', 100.00, 15000, 12403, 11.50),
    ('impulso', 'Pool Impulso', 'Multiestrategia (BlackRock/Vanguard). Balance entre seguridad y crecimiento.', 'Medio', 1000.00, 30000, 28150, 14.20),
    ('unicornio', 'Pool Unicornio', 'Rondas de Venture Capital & Tech. Alto riesgo, alto potencial.', 'Alto', 5000.00, 5000, 4200, 18.40)
ON CONFLICT (id) DO NOTHING;
