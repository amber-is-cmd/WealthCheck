'use client'

import { useEffect, useState, useMemo } from 'react'
import { useAuth } from '@/lib/hooks/useAuth'
import { usePortfolioStore } from '@/lib/store/portfolioStore'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { PortfolioSummary } from '@/components/dashboard/PortfolioSummary'
import { PortfolioPieChart } from '@/components/charts/PortfolioPieChart'
import { WealthLineChart } from '@/components/charts/WealthLineChart'
import { formatChartDate } from '@/lib/utils/formatters'
import type { LineChartData, TimeFrame } from '@/lib/types'

// Generate demo historical data for the line chart
function generateDemoHistoricalData(): LineChartData[] {
  const data: LineChartData[] = []
  const now = new Date()
  let baseValue = 100000

  // Generate 365 days of historical data
  for (let i = 365; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)

    // Add some realistic variation
    const dailyChange = (Math.random() - 0.48) * 0.02 // Slight upward bias
    baseValue = baseValue * (1 + dailyChange)

    data.push({
      date: date.toISOString(),
      value: Math.round(baseValue * 100) / 100,
      formatted_date: formatChartDate(date, '1M'),
    })
  }

  return data
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { assets, loading, loadAssets, refreshPrices, getPortfolioSummary } = usePortfolioStore()
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (user?.id) {
      loadAssets(user.id)
    }
  }, [user?.id, loadAssets])

  const summary = useMemo(() => getPortfolioSummary(), [assets])

  // Generate historical data based on current portfolio
  const historicalData = useMemo(() => {
    if (assets.length === 0) return []

    // If user has assets, generate historical data based on their portfolio value
    const baseValue = summary.total_value || 100000
    const data: LineChartData[] = []
    const now = new Date()

    for (let i = 365; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)

      // Simulate historical values with some variation
      const progress = (365 - i) / 365
      const variation = Math.sin(i / 30) * 0.05 + (Math.random() - 0.5) * 0.02
      const historicalValue = baseValue * (0.7 + progress * 0.3 + variation)

      data.push({
        date: date.toISOString(),
        value: Math.round(historicalValue * 100) / 100,
        formatted_date: formatChartDate(date, '1M'),
      })
    }

    // Ensure the last value matches current total
    if (data.length > 0) {
      data[data.length - 1].value = summary.total_value
    }

    return data
  }, [assets, summary.total_value])

  const handleRefresh = async () => {
    setRefreshing(true)
    await refreshPrices()
    setRefreshing(false)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track your portfolio performance at a glance
          </p>
        </div>
        <Button
          onClick={handleRefresh}
          loading={refreshing}
          variant="secondary"
          leftIcon={
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          }
        >
          Refresh Prices
        </Button>
      </div>

      {/* Portfolio Summary */}
      <PortfolioSummary summary={summary} loading={loading} />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <Card>
          <CardHeader
            title="Portfolio Allocation"
            subtitle="Distribution of assets by type"
          />
          <PortfolioPieChart breakdown={summary.breakdown} loading={loading} />
        </Card>

        {/* Line Chart */}
        <Card>
          <CardHeader
            title="Wealth Over Time"
            subtitle="Historical portfolio value"
          />
          <WealthLineChart data={historicalData} loading={loading} />
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="text-center">
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{assets.length}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Assets</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-primary-600">
            {assets.filter(a => a.type === 'stock').length}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Stocks</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-orange-500">
            {assets.filter(a => a.type === 'crypto').length}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Cryptocurrencies</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-green-500">
            {assets.filter(a => a.type === 'cash' || a.type === 'real_estate').length}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Other Assets</p>
        </Card>
      </div>
    </div>
  )
}
