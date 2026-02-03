'use client'

import { StatCard } from '@/components/ui/Card'
import type { PortfolioSummary as PortfolioSummaryType } from '@/lib/types'
import { formatCurrency, formatPercent, formatRelativeTime } from '@/lib/utils/formatters'

interface PortfolioSummaryProps {
  summary: PortfolioSummaryType | null
  loading?: boolean
}

export function PortfolioSummary({ summary, loading }: PortfolioSummaryProps) {
  if (loading || !summary) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCard key={i} title="" value="" loading />
        ))}
      </div>
    )
  }

  const { total_value, today_change, today_change_percent, breakdown, last_updated } = summary

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Portfolio Value"
          value={formatCurrency(total_value)}
          change={
            today_change !== 0
              ? {
                  value: `${formatCurrency(Math.abs(today_change))} (${formatPercent(today_change_percent)})`,
                  positive: today_change >= 0,
                }
              : undefined
          }
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />

        <StatCard
          title="Stocks"
          value={formatCurrency(breakdown.stocks)}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
        />

        <StatCard
          title="Cryptocurrency"
          value={formatCurrency(breakdown.crypto)}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          }
        />

        <StatCard
          title="Cash & Real Estate"
          value={formatCurrency(breakdown.cash + breakdown.real_estate)}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          }
        />
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 text-right">
        Last updated {formatRelativeTime(last_updated)}
      </p>
    </div>
  )
}
