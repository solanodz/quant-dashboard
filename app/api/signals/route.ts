import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
)

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { ticker, signal_type, conviction, thesis, price, change_percent, volume } = body

    if (price !== undefined) {
      await supabase.from('market_data').insert({
        ticker,
        price,
        change_percent,
        volume,
      })
    }

    if (signal_type) {
      await supabase.from('signals').insert({
        ticker,
        signal_type,
        conviction,
        thesis,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error storing signal:', error)
    return NextResponse.json({ error: 'Failed to store signal' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const { data: signals } = await supabase
      .from('signals')
      .select('*')
      .order('created_at', { ascending: false })

    const { data: marketData } = await supabase
      .from('market_data')
      .select('*')
      .order('fetched_at', { ascending: false })

    return NextResponse.json({ signals, marketData })
  } catch (error) {
    console.error('Error fetching data:', error)
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 })
  }
}