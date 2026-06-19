'use client'

import { createClient } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
)

const ASSETS = [
  { ticker: 'MU', name: 'Micron Technologies', market: 'NASDAQ' },
  { ticker: 'NVDA', name: 'Nvidia', market: 'NASDAQ' },
  { ticker: 'MELI', name: 'MercadoLibre', market: 'NASDAQ' },
  { ticker: 'SPY', name: 'S&P 500 ETF', market: 'NYSE' },
  { ticker: 'GOOGL', name: 'Alphabet', market: 'NASDAQ' },
  { ticker: 'MSFT', name: 'Microsoft', market: 'NASDAQ' },
]

type Signal = {
  ticker: string
  signal_type: string
  conviction: number
  thesis: string
  created_at: string
}

type MarketData = {
  ticker: string
  price: number
  change_percent: number
  volume: number
  fetched_at: string
}

type AssetData = {
  signal: Signal | null
  market: MarketData | null
}

function SignalBadge({ type }: { type: string }) {
  const colors: Record<string, string> = {
    buy: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    sell: 'bg-red-500/20 text-red-400 border-red-500/30',
    hold: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    watch: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  }
  return (
    <span className={`px-2 py-1 rounded text-xs font-medium border ${colors[type] || colors.hold}`}>
      {type.toUpperCase()}
    </span>
  )
}

function ConvictionStars({ level }: { level: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`text-sm ${n <= level ? 'text-yellow-400' : 'text-white/20'}`}>★</span>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const [assetsData, setAssetsData] = useState<AssetData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const results = await Promise.all(
        ASSETS.map(async (asset) => {
          const [signalRes, marketRes] = await Promise.all([
            supabase
              .from('signals')
              .select('ticker, signal_type, conviction, thesis, created_at')
              .eq('ticker', asset.ticker)
              .order('created_at', { ascending: false })
              .limit(1)
              .single(),
            supabase
              .from('market_data')
              .select('ticker, price, change_percent, volume, fetched_at')
              .eq('ticker', asset.ticker)
              .order('fetched_at', { ascending: false })
              .limit(1)
              .single(),
          ])
          return {
            signal: signalRes.data as Signal | null,
            market: marketRes.data as MarketData | null,
          }
        })
      )
      setAssetsData(results)
      setLoading(false)
    }
    fetchData()
  }, [])

  const nowArgentina = new Date().toLocaleString('es-AR', {
    timeZone: 'America/Buenos_Aires',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">Market Signals</h2>
        <p className="text-white/50">Real-time analysis for tracked assets</p>
      </div>

      {loading ? (
        <p className="text-white/50">Loading...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ASSETS.map((asset, i) => {
            const { signal, market } = assetsData[i] || { signal: null, market: null }

            return (
              <div key={asset.ticker} className="bg-white/5 border border-white/10 rounded-xl p-5 hover:border-white/20 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-white">{asset.ticker}</h3>
                    <p className="text-sm text-white/40">{asset.name}</p>
                  </div>
                  {signal && <SignalBadge type={signal.signal_type} />}
                </div>

                {market ? (
                  <div className="space-y-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-white">${Number(market.price).toFixed(2)}</span>
                      <span className={`text-sm ${Number(market.change_percent) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {Number(market.change_percent) >= 0 ? '+' : ''}{Number(market.change_percent).toFixed(2)}%
                      </span>
                    </div>
                    <p className="text-xs text-white/30">Vol: {Number(market.volume).toLocaleString()}</p>
                  </div>
                ) : (
                  <p className="text-white/30 text-sm">No market data yet</p>
                )}

                {signal ? (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-white/40">Conviction</span>
                      <ConvictionStars level={signal.conviction} />
                    </div>
                    {signal.thesis && (
                      <p className="text-sm text-white/60 line-clamp-3">{signal.thesis}</p>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-sm text-white/30">No signal generated yet</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-8 text-center">
        <p className="text-white/30 text-sm">
          Signals update every 5 minutes. Last update: {nowArgentina} (ART)
        </p>
      </div>
    </div>
  )
}