#!/bin/bash
# Quant Dashboard — Cron Setup for VPS (Hetzner)
# Run this once on your VPS to set up auto-refresh of market data

set -e

echo "=== Quant Dashboard — Cron Setup ==="

# Check if Python dependencies are installed
if ! python3 -c "import yfinance" 2>/dev/null; then
    echo "Installing Python dependencies..."
    pip install -r requirements.txt
fi

# Ask for Supabase service role key if not set
if [ -z "$SUPABASE_SERVICE_ROLE_KEY" ]; then
    echo "Enter your Supabase service role key:"
    read -r KEY
    export SUPABASE_SERVICE_ROLE_KEY="$KEY"
fi

# Test the script
echo "Testing fetch_quotes.py..."
python3 fetch_quotes.py

# Add to crontab (every 15 minutes)
CRON_JOB="*/15 * * * * cd /home/solanodz/quant-dashboard && /usr/bin/python3 fetch_quotes.py >> /home/solanodz/quant-dashboard/cron.log 2>&1"

# Check if already in crontab
if crontab -l 2>/dev/null | grep -q "fetch_quotes.py"; then
    echo "Cron job already exists. Skipping."
else
    echo "Adding cron job..."
    (crontab -l 2>/dev/null; echo "$CRON_JOB") | crontab -
    echo "Done! Market data will update every 15 minutes."
fi

echo "=== Setup complete ==="