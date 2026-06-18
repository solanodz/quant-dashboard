# Quant Dashboard

Market signals and analysis powered by Hermes AI + Yahoo Finance.

## Stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS v4
- **Backend:** Supabase (Postgres)
- **Data:** Yahoo Finance (free, no API key needed)
- **Hosting:** Vercel

## Assets Tracked

- MU — Micron Technologies
- NVDA — Nvidia
- MELI — MercadoLibre
- SPY — S&P 500 ETF
- GOOGL — Alphabet
- MSFT — Microsoft

## Setup (VPS - Hetzner)

```bash
# Clone the repo
git clone https://github.com/solanodz/quant-dashboard.git
cd quant-dashboard

# Install Python dependencies
pip install -r requirements.txt

# Get your Supabase service role key:
# https://supabase.com/dashboard → Your project → Settings → API → service_role key

# Create .env.server with your credentials
cp .env.server .env
# Edit .env and add your SUPABASE_SERVICE_ROLE_KEY

# Test the data fetcher
python3 fetch_quotes.py

# Setup cron (every 15 minutes)
chmod +x setup-cron.sh
./setup-cron.sh
```

## Environment Variables

For the server-side data fetcher (.env.server):

```
NEXT_PUBLIC_SUPABASE_URL=https://nqnykhhubwyvcketdhif.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

For the Next.js frontend (Vercel environment variables):

```
NEXT_PUBLIC_SUPABASE_URL=https://nqnykhhubwyvcketdhif.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_anon_key
```

## Database Schema

Tables in Supabase:

- `market_data` — ticker, price, change_percent, volume, updated_at
- `signals` — ticker, signal_type (buy/sell/hold/watch), conviction (1-5), thesis, expires_at

## Local Development

```bash
npm install
npm run dev
```

## Deploy

1. Push to GitHub
2. Connect repo to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

## Data Refresh

Market data refreshes every 15 minutes via cron on the VPS. 
The Next.js frontend reads from Supabase — no API keys needed in the browser.
