const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xbnlraGh1Ynd5dmNrZXRkaGlmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MTc2MDkyOCwiZXhwIjoyMDk3MzM2OTI4fQ.oEEz0IUTSphwOs6r63OrMc0lTrMf_yJGal9Hk2A1Ysc';

const ASSETS = [
  { ticker: 'MU', price: 98.50, change: 1.8, volume: 12500000 },
  { ticker: 'NVDA', price: 135.50, change: 2.3, volume: 45000000 },
  { ticker: 'MELI', price: 1850.00, change: -0.5, volume: 800000 },
  { ticker: 'SPY', price: 542.30, change: 0.9, volume: 85000000 },
  { ticker: 'GOOGL', price: 178.20, change: 1.2, volume: 28000000 },
  { ticker: 'MSFT', price: 425.80, change: 1.5, volume: 32000000 },
];

const SIGNALS = [
  { ticker: 'NVDA', type: 'buy', conviction: 4, thesis: 'Dominancia en AI compute. CUDA moat estructurado. Capex de hyperscalers sigue fuerte.' },
  { ticker: 'MU', type: 'watch', conviction: 3, thesis: 'HBM demand alto pero memory cycle volatile. Entrada atractiva en dips.' },
  { ticker: 'MELI', type: 'hold', conviction: 3, thesis: 'Expansión Mexico prometedora, pero Brazil macro sigue siendo riesgo. Valuation premium.' },
  { ticker: 'SPY', type: 'buy', conviction: 4, thesis: 'ETF de mercado amplio. Participación en tendencia macro.' },
  { ticker: 'GOOGL', type: 'hold', conviction: 3, thesis: 'AI competition con OpenAI/Microsoft. Search moat sigue pero monetización IA tardía.' },
  { ticker: 'MSFT', type: 'buy', conviction: 4, thesis: 'Azure growth sostenido. Copilot integration en todo el stack. Cloud leader.' },
];

async function insertMarketData() {
  for (const a of ASSETS) {
    const res = await fetch('https://nqnykhhubwyvcketdhif.supabase.co/rest/v1/market_data', {
      method: 'POST',
      headers: {
        'apikey': SERVICE_KEY,
        'Authorization': `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        ticker: a.ticker,
        price: a.price,
        change_percent: a.change,
        volume: a.volume,
      })
    });
    const data = await res.json();
    console.log(`${a.ticker}: ${res.status === 201 ? 'OK' : 'FAIL'}`, data.ticker || data.message);
  }
}

async function insertSignals() {
  for (const s of SIGNALS) {
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const res = await fetch('https://nqnykhhubwyvcketdhif.supabase.co/rest/v1/signals', {
      method: 'POST',
      headers: {
        'apikey': SERVICE_KEY,
        'Authorization': `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        ticker: s.ticker,
        signal_type: s.type,
        conviction: s.conviction,
        thesis: s.thesis,
        expires_at: expires,
      })
    });
    const data = await res.json();
    console.log(`${s.ticker} ${s.type}: ${res.status === 201 ? 'OK' : 'FAIL'}`, data.ticker || data.message);
  }
}

(async () => {
  console.log('Inserting market data...');
  await insertMarketData();
  console.log('\nInserting signals...');
  await insertSignals();
  console.log('\nDone!');
})();