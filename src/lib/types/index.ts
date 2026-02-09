// User profile type
export interface Profile {
  id: string
  email: string
  totp_secret: string | null
  totp_enabled: boolean
  created_at: string
  updated_at: string
}

// Asset types
export type AssetType = 'stock' | 'crypto' | 'cash' | 'real_estate'

export interface Asset {
  id: string
  user_id: string
  type: AssetType
  symbol: string | null
  name: string | null
  quantity: number | null
  purchase_price: number | null
  manual_value: number | null
  currency: string
  created_at: string
  updated_at: string
}

export interface AssetWithPrice extends Asset {
  current_price: number | null
  current_value: number
  gain_loss: number | null
  gain_loss_percent: number | null
  price_updated_at: string | null
}

// Portfolio snapshot
export interface PortfolioSnapshot {
  id: string
  user_id: string
  snapshot_date: string
  total_value: number
  breakdown: AssetBreakdown
  created_at: string
}

export interface AssetBreakdown {
  stocks: number
  crypto: number
  cash: number
  real_estate: number
}

// Price data
export interface PriceData {
  symbol: string
  price: number
  change: number
  change_percent: number
  updated_at: string
}

export interface CachedPrice {
  price: number
  updated_at: string
  expires_at: string
}

// Portfolio summary
export interface PortfolioSummary {
  total_value: number
  today_change: number
  today_change_percent: number
  breakdown: AssetBreakdown
  assets: AssetWithPrice[]
  last_updated: string
}

// Chart data types
export interface PieChartData {
  name: string
  value: number
  color: string
  percent: number
}

export interface LineChartData {
  date: string
  value: number
  formatted_date: string
}

// Form types
export interface CreateAssetInput {
  type: AssetType
  symbol?: string
  name?: string
  quantity?: number
  purchase_price?: number
  manual_value?: number
  currency?: string
}

export interface UpdateAssetInput extends Partial<CreateAssetInput> {
  id: string
}

// Auth types
export interface AuthState {
  user: Profile | null
  loading: boolean
  error: string | null
}

// Time frame for charts
export type TimeFrame = '1D' | '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL'

// API Response types
export interface ApiResponse<T> {
  data?: T
  error?: string
  success: boolean
}

// Stock/Crypto search result
export interface SearchResult {
  symbol: string
  name: string
  type?: 'stock' | 'crypto'
  exchange?: string
  coinGeckoId?: string // For crypto price lookups
}
