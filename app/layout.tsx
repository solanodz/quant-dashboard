import type { Metadata } from 'next'
import { Barlow } from 'next/font/google'
import './globals.css'

const barlow = Barlow({
  variable: '--font-barlow',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: 'Quant Dashboard',
  description: 'Market signals and analysis by Quant AI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${barlow.variable} antialiased min-h-screen`}>
        <header className="border-b border-white/10 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-white">Quant</h1>
              <p className="text-sm text-white/50">Market signals and analysis</p>
            </div>
            <div className="text-sm text-white/30">
              Powered by Hermes AI
            </div>
          </div>
        </header>
        <main className="px-6 py-8">
          {children}
        </main>
      </body>
    </html>
  )
}