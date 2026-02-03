'use client'

import { useState, useCallback } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
  Sector,
} from 'recharts'
import type { AssetBreakdown } from '@/lib/types'
import { formatCurrency, formatPercent } from '@/lib/utils/formatters'

interface PortfolioPieChartProps {
  breakdown: AssetBreakdown
  loading?: boolean
}

const COLORS = {
  stocks: '#3b82f6',
  crypto: '#f97316',
  cash: '#22c55e',
  real_estate: '#8b5cf6',
}

const LABELS = {
  stocks: 'Stocks',
  crypto: 'Crypto',
  cash: 'Cash',
  real_estate: 'Real Estate',
}

export function PortfolioPieChart({ breakdown, loading }: PortfolioPieChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined)
  const [displayMode, setDisplayMode] = useState<'percent' | 'dollar'>('percent')

  const total = breakdown.stocks + breakdown.crypto + breakdown.cash + breakdown.real_estate

  const data = Object.entries(breakdown)
    .filter(([_, value]) => value > 0)
    .map(([key, value]) => ({
      name: LABELS[key as keyof typeof LABELS],
      value: value,
      color: COLORS[key as keyof typeof COLORS],
      percent: total > 0 ? (value / total) * 100 : 0,
    }))

  const onPieEnter = useCallback((_: any, index: number) => {
    setActiveIndex(index)
  }, [])

  const onPieLeave = useCallback(() => {
    setActiveIndex(undefined)
  }, [])

  const renderActiveShape = (props: any) => {
    const {
      cx,
      cy,
      innerRadius,
      outerRadius,
      startAngle,
      endAngle,
      fill,
      payload,
    } = props

    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 8}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
        <text
          x={cx}
          y={cy - 10}
          textAnchor="middle"
          className="fill-gray-900 dark:fill-white text-lg font-semibold"
        >
          {payload.name}
        </text>
        <text
          x={cx}
          y={cy + 15}
          textAnchor="middle"
          className="fill-gray-600 dark:fill-gray-300 text-sm"
        >
          {displayMode === 'percent'
            ? `${payload.percent.toFixed(1)}%`
            : formatCurrency(payload.value)}
        </text>
      </g>
    )
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <p className="font-medium text-gray-900 dark:text-white">{data.name}</p>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {formatCurrency(data.value)} ({data.percent.toFixed(1)}%)
          </p>
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <div className="h-80 animate-pulse bg-gray-100 dark:bg-gray-700 rounded-lg" />
    )
  }

  if (data.length === 0) {
    return (
      <div className="h-80 flex items-center justify-center text-gray-500 dark:text-gray-400">
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
          </svg>
          <p>No assets to display</p>
          <p className="text-sm mt-1">Add some assets to see your allocation</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Toggle */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-700 p-1">
          <button
            onClick={() => setDisplayMode('percent')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
              displayMode === 'percent'
                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Percentage
          </button>
          <button
            onClick={() => setDisplayMode('dollar')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
              displayMode === 'dollar'
                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Dollar Value
          </button>
        </div>
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              activeIndex={activeIndex}
              activeShape={renderActiveShape}
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              onMouseEnter={onPieEnter}
              onMouseLeave={onPieLeave}
              animationDuration={500}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              formatter={(value, entry: any) => (
                <span className="text-gray-700 dark:text-gray-300">
                  {value}:{' '}
                  {displayMode === 'percent'
                    ? `${entry.payload.percent.toFixed(1)}%`
                    : formatCurrency(entry.payload.value)}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
