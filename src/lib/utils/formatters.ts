import { format, formatDistanceToNow, parseISO, subDays, subMonths, subYears } from 'date-fns'
import type { TimeFrame } from '../types'

// Currency formatting
export function formatCurrency(value: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatCompactCurrency(value: number, currency = 'USD'): string {
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`
  }
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(1)}K`
  }
  return formatCurrency(value, currency)
}

// Percentage formatting
export function formatPercent(value: number, decimals = 2): string {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(decimals)}%`
}

// Number formatting
export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatQuantity(value: number): string {
  if (value >= 1) {
    return formatNumber(value, 2)
  }
  // For small quantities (crypto), show more decimals
  return formatNumber(value, 6)
}

// Date formatting
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'MMM d, yyyy')
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'MMM d, yyyy h:mm a')
}

export function formatShortDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'MMM d')
}

export function formatChartDate(date: string | Date, timeFrame: TimeFrame): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  switch (timeFrame) {
    case '1D':
      return format(d, 'h:mm a')
    case '1W':
    case '1M':
      return format(d, 'MMM d')
    case '3M':
    case '6M':
    case '1Y':
      return format(d, 'MMM yyyy')
    case 'ALL':
      return format(d, 'yyyy')
    default:
      return format(d, 'MMM d, yyyy')
  }
}

export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return formatDistanceToNow(d, { addSuffix: true })
}

// Get start date for time frame
export function getStartDate(timeFrame: TimeFrame): Date {
  const now = new Date()
  switch (timeFrame) {
    case '1D':
      return subDays(now, 1)
    case '1W':
      return subDays(now, 7)
    case '1M':
      return subMonths(now, 1)
    case '3M':
      return subMonths(now, 3)
    case '6M':
      return subMonths(now, 6)
    case '1Y':
      return subYears(now, 1)
    case 'ALL':
      return subYears(now, 10) // Far enough back to get all data
    default:
      return subMonths(now, 1)
  }
}

// Asset type display names
export function getAssetTypeName(type: string): string {
  const names: Record<string, string> = {
    stock: 'Stocks',
    crypto: 'Cryptocurrency',
    cash: 'Cash',
    real_estate: 'Real Estate',
  }
  return names[type] || type
}

export function getAssetTypeIcon(type: string): string {
  const icons: Record<string, string> = {
    stock: '📈',
    crypto: '🪙',
    cash: '💵',
    real_estate: '🏠',
  }
  return icons[type] || '💰'
}

// Gain/loss color classes
export function getGainLossColor(value: number | null): string {
  if (value === null) return 'text-gray-500'
  if (value > 0) return 'text-green-600'
  if (value < 0) return 'text-red-600'
  return 'text-gray-500'
}

export function getGainLossBgColor(value: number | null): string {
  if (value === null) return 'bg-gray-100'
  if (value > 0) return 'bg-green-100'
  if (value < 0) return 'bg-red-100'
  return 'bg-gray-100'
}
