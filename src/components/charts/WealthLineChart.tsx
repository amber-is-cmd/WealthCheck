'use client'

import { useState, useMemo, useCallback, useRef } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import type { TimeFrame, LineChartData } from '@/lib/types'
import { formatCurrency, formatCompactCurrency, formatChartDate } from '@/lib/utils/formatters'

interface WealthLineChartProps {
  data: LineChartData[]
  loading?: boolean
}

const TIME_FRAMES: TimeFrame[] = ['1D', '1W', '1M', '3M', '6M', '1Y', 'ALL']

export function WealthLineChart({ data, loading }: WealthLineChartProps) {
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('1M')
  const [zoomDomain, setZoomDomain] = useState<[number, number] | null>(null)
  const chartRef = useRef<HTMLDivElement>(null)

  // Filter data based on time frame
  const filteredData = useMemo(() => {
    if (data.length === 0) return []

    const now = new Date()
    let startDate: Date

    switch (timeFrame) {
      case '1D':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000)
        break
      case '1W':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case '1M':
        startDate = new Date(now.setMonth(now.getMonth() - 1))
        break
      case '3M':
        startDate = new Date(now.setMonth(now.getMonth() - 3))
        break
      case '6M':
        startDate = new Date(now.setMonth(now.getMonth() - 6))
        break
      case '1Y':
        startDate = new Date(now.setFullYear(now.getFullYear() - 1))
        break
      case 'ALL':
      default:
        return data
    }

    return data.filter((d) => new Date(d.date) >= startDate)
  }, [data, timeFrame])

  // Calculate min/max for Y axis
  const { minValue, maxValue } = useMemo(() => {
    if (filteredData.length === 0) return { minValue: 0, maxValue: 100 }

    const values = filteredData.map((d) => d.value)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const padding = (max - min) * 0.1 || max * 0.1

    return {
      minValue: Math.max(0, min - padding),
      maxValue: max + padding,
    }
  }, [filteredData])

  // Calculate trend
  const trend = useMemo(() => {
    if (filteredData.length < 2) return { value: 0, percent: 0 }

    const first = filteredData[0].value
    const last = filteredData[filteredData.length - 1].value
    const change = last - first
    const percent = first > 0 ? (change / first) * 100 : 0

    return { value: change, percent }
  }, [filteredData])

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
            {formatChartDate(label, timeFrame)}
          </p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {formatCurrency(payload[0].value)}
          </p>
        </div>
      )
    }
    return null
  }

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    // Simple zoom implementation - could be enhanced
  }, [])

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
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
          </svg>
          <p>Not enough data yet</p>
          <p className="text-sm mt-1">Historical data will appear as you track your portfolio</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Time frame selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span
            className={`text-lg font-semibold ${
              trend.value >= 0 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {trend.value >= 0 ? '+' : ''}
            {formatCurrency(trend.value)}
          </span>
          <span
            className={`text-sm ${
              trend.value >= 0 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            ({trend.value >= 0 ? '+' : ''}{trend.percent.toFixed(2)}%)
          </span>
        </div>
        <div className="flex rounded-lg bg-gray-100 dark:bg-gray-700 p-1">
          {TIME_FRAMES.map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeFrame(tf)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                timeFrame === tf
                  ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div ref={chartRef} className="h-80" onWheel={handleWheel}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={filteredData}
            margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
          >
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor={trend.value >= 0 ? '#22c55e' : '#ef4444'}
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor={trend.value >= 0 ? '#22c55e' : '#ef4444'}
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#e5e7eb"
              className="dark:stroke-gray-700"
            />
            <XAxis
              dataKey="formatted_date"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#9ca3af' }}
              tickFormatter={(value) => value}
            />
            <YAxis
              domain={[minValue, maxValue]}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#9ca3af' }}
              tickFormatter={(value) => formatCompactCurrency(value)}
              width={60}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={filteredData[0]?.value}
              stroke="#9ca3af"
              strokeDasharray="3 3"
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={trend.value >= 0 ? '#22c55e' : '#ef4444'}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: trend.value >= 0 ? '#22c55e' : '#ef4444' }}
              fillOpacity={1}
              fill="url(#colorValue)"
              animationDuration={500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
