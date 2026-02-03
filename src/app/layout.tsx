import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'sonner'
import { Providers } from '@/components/providers/Providers'

export const metadata: Metadata = {
  title: 'WealthCheck - Personal Wealth Tracker',
  description: 'Track your stocks, cryptocurrency, cash, and real estate holdings in one place.',
  keywords: ['wealth tracker', 'portfolio', 'stocks', 'cryptocurrency', 'finance'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">
        <Providers>
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            expand={false}
          />
        </Providers>
      </body>
    </html>
  )
}
