#!/bin/bash
set -e

echo "=== Quant Dashboard — Init ==="

# 1. Verify Supabase credentials
if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ]; then
  echo "⚠ NEXT_PUBLIC_SUPABASE_URL not set"
fi
if [ -z "$NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY" ]; then
  echo "⚠ NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY not set"
fi

# 2. Install dependencies
npm install

# 3. Copy env example
if [ ! -f .env.local ]; then
  cp .env.example .env.local
  echo "⚠ Created .env.local — fill in your Supabase credentials"
fi

# 4. Verify Next.js builds
npm run build

echo ""
echo "=== Ready ==="
echo "Run 'npm run dev' to start development server"
echo "Dashboard: http://localhost:3000"