const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://postgres:Sdzsolano321.@db.nqnykhhubwyvcketdhif.supabase.co:5432/postgres',
  ssl: { rejectUnauthorized: false }
});

const schema = `
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Signals table
CREATE TABLE IF NOT EXISTS signals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticker TEXT NOT NULL,
  signal_type TEXT NOT NULL CHECK (signal_type IN ('buy', 'sell', 'hold', 'watch')),
  conviction INTEGER NOT NULL CHECK (conviction >= 1 AND conviction <= 5),
  thesis TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE
);

-- Market data table
CREATE TABLE IF NOT EXISTS market_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticker TEXT NOT NULL,
  price DECIMAL(18, 4),
  change_percent DECIMAL(10, 4),
  volume BIGINT,
  fetched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_signals_ticker ON signals(ticker);
CREATE INDEX IF NOT EXISTS idx_signals_created_at ON signals(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_data_ticker ON market_data(ticker);
CREATE INDEX IF NOT EXISTS idx_market_data_fetched_at ON market_data(fetched_at DESC);

-- Row Level Security
ALTER TABLE signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_data ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY IF NOT EXISTS "Public read signals" ON signals FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Public read market_data" ON market_data FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Insert signals" ON signals FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Insert market_data" ON market_data FOR INSERT WITH CHECK (true);
`;

async function run() {
  try {
    console.log('Connecting to Supabase...');
    await client.connect();
    console.log('Connected. Running schema...');
    await client.query(schema);
    console.log('Schema created successfully!');
    
    // Verify
    const res = await client.query('SELECT tablename FROM pg_tables WHERE schemaname = \'public\'');
    console.log('Tables:', res.rows.map(r => r.tablename).join(', '));
    
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.end();
  }
}

run();