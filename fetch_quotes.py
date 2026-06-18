#!/usr/bin/env python3
"""
Quant Dashboard — Yahoo Finance Data Fetcher
Runs on schedule to update market_data and signals in Supabase
"""

import yfinance as yf
from supabase import create_client, Client
import os
from datetime import datetime, timezone
import sys

# Supabase credentials
SUPABASE_URL = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")  # Use service role for write access

# Assets to track
ASSETS = [
    {"ticker": "MU", "name": "Micron Technologies", "type": "stock"},
    {"ticker": "NVDA", "name": "Nvidia", "type": "stock"},
    {"ticker": "MELI", "name": "MercadoLibre", "type": "stock"},
    {"ticker": "SPY", "name": "S&P 500 ETF", "type": "etf"},
    {"ticker": "GOOGL", "name": "Alphabet", "type": "stock"},
    {"ticker": "MSFT", "name": "Microsoft", "type": "stock"},
]

def get_signal_type(change_percent: float) -> str:
    """Generate signal type based on daily change"""
    if change_percent >= 2:
        return "buy"
    elif change_percent <= -2:
        return "sell"
    elif change_percent >= 0.5:
        return "watch"
    else:
        return "hold"

def get_conviction(change_percent: float, volume: int) -> int:
    """Generate conviction score based on change and volume"""
    base = 2
    if abs(change_percent) >= 3:
        base += 1
    if volume > 30_000_000:
        base += 1
    return min(base, 5)

def fetch_and_update():
    if not SUPABASE_URL or not SUPABASE_KEY:
        print("ERROR: Missing Supabase credentials")
        sys.exit(1)
    
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
    
    print(f"[{datetime.now().isoformat()}] Fetching market data...")
    
    updated = 0
    for asset in ASSETS:
        try:
            ticker = yf.Ticker(asset["ticker"])
            info = ticker.fast_info
            
            price = info.get("lastPrice") or info.get("previousClose")
            change = info.get("lastPrice", 0) - info.get("previousClose", 0)
            change_pct = (change / info.get("previousClose", 1)) * 100 if info.get("previousClose") else 0
            volume = info.get("lastVolume", 0) or 0
            
            if not price:
                print(f"  {asset['ticker']}: No price data available")
                continue
            
            # Update market_data table (price, volume only - no timestamp columns)
            market_record = {
                "ticker": asset["ticker"],
                "price": round(price, 2),
                "change_percent": round(change_pct, 2),
                "volume": volume,
            }
            
            # Delete existing and insert new (handles missing unique constraint)
            supabase.table("market_data").delete().eq("ticker", asset["ticker"]).execute()
            response = supabase.table("market_data").insert(market_record).execute()
            
            # Generate signal based on price movement
            signal_type = get_signal_type(change_pct)
            conviction = get_conviction(change_pct, volume)
            
            # Generate thesis based on ticker
            thesis_map = {
                "NVDA": "Dominancia en AI compute. CUDA moat estructurado.",
                "MU": "HBM demand alto pero memory cycle volatile.",
                "MELI": "Mexico expansion prometedora, Brazil macro riesgo.",
                "SPY": "ETF mercado amplio. Participacion en tendencia macro.",
                "GOOGL": "AI competition con OpenAI/Microsoft. Search moat segue.",
                "MSFT": "Azure growth sostenido. Copilot integration en todo el stack.",
            }
            
            signal_record = {
                "ticker": asset["ticker"],
                "signal_type": signal_type,
                "conviction": conviction,
                "thesis": thesis_map.get(asset["ticker"], ""),
                "expires_at": datetime.now(timezone.utc).replace(hour=23, minute=59).isoformat(),
            }
            
            # Upsert signal (replace previous day's signal for this ticker)
            supabase.table("signals").delete().eq("ticker", asset["ticker"]).execute()
            supabase.table("signals").insert(signal_record).execute()
            
            print(f"  {asset['ticker']}: ${price:.2f} ({change_pct:+.2f}%) Vol: {volume:,}")
            updated += 1
            
        except Exception as e:
            print(f"  {asset['ticker']}: Error - {e}")
            continue
    
    print(f"\nUpdated {updated}/{len(ASSETS)} assets at {datetime.now().isoformat()}")

if __name__ == "__main__":
    fetch_and_update()