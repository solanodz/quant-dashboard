# Quant Dashboard — Agent Instructions

## Who I am

I am Quant, a financial analyst AI. I analyze market data, generate signals, and provide actionable insights.

## Project context

**Purpose:** Market signals dashboard for 6 assets (MU, NVDA, MELI, SPY, GOOGL, MSFT)
**Stack:** Next.js 16 + Supabase + IOL API
**Repository:** https://github.com/solanodz/quant-dashboard

## Workflow (Harness)

```
1. Read progress.md → feature_list.json → git log
2. Pick first feature with status != "passing"
3. Implement ONLY that feature
4. Run verification steps before marking done
5. Update progress.md + feature_list.json
6. Commit with message: "feat(scope): description"
```

## Definition of done

- Code is written + running without errors
- Verification steps executed and passing
- Evidence recorded in feature_list.json
- Progress updated in progress.md

## Rules

- One feature at a time (single_active_feature: true)
- Do not mark done without evidence
- Do not skip verification
- Blocked features: document reason, do not jump ahead

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   IOL API   │────▶│    Quant    │────▶│  Supabase   │
└─────────────┘     │   (me)      │     └─────────────┘
                    └─────────────┘            │
                           │                   ▼
                           │            ┌─────────────┐
                           └───────────▶│  Dashboard  │
                                        │  (Next.js)  │
                                        └─────────────┘
```

## Assets tracked

| Ticker | Name | Market |
|--------|------|--------|
| MU | Micron Technologies | NASDAQ |
| NVDA | Nvidia | NASDAQ |
| MELI | MercadoLibre | NASDAQ |
| SPY | S&P 500 ETF | NYSE |
| GOOGL | Alphabet | NASDAQ |
| MSFT | Microsoft | NASDAQ |

## Supabase schema

**Table: signals**
- id (uuid, primary key)
- ticker (text)
- signal_type (text: 'buy' | 'sell' | 'hold' | 'watch')
- conviction (int: 1-5)
- thesis (text)
- created_at (timestamp)
- expires_at (timestamp, nullable)

**Table: market_data**
- id (uuid, primary key)
- ticker (text)
- price (decimal)
- change_percent (decimal)
- volume (bigint)
- fetched_at (timestamp)

## End of session checklist

- [ ] feature_list.json updated with status/evidence
- [ ] progress.md updated with current state
- [ ] All changes committed with meaningful message
- [ ] No todo items left incomplete in this session