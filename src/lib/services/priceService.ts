import type { PriceData, SearchResult } from '../types'

// Price cache with TTL
const priceCache = new Map<string, { data: PriceData; expiresAt: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

// API Keys (would come from environment in production)
const ALPHA_VANTAGE_KEY = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY || 'demo'

// Demo prices for when APIs are not configured
const DEMO_STOCK_PRICES: Record<string, number> = {
  AAPL: 178.50,
  GOOGL: 141.80,
  MSFT: 378.25,
  AMZN: 178.35,
  TSLA: 248.50,
  META: 505.75,
  NVDA: 875.30,
  JPM: 195.20,
  V: 275.40,
  JNJ: 156.80,
}

const DEMO_CRYPTO_PRICES: Record<string, number> = {
  BTC: 67250.00,
  ETH: 3485.50,
  SOL: 148.25,
  XRP: 0.52,
  ADA: 0.45,
  DOGE: 0.082,
  DOT: 7.35,
  AVAX: 35.80,
  MATIC: 0.78,
  LINK: 14.25,
}

// Popular stocks for autocomplete
export const POPULAR_STOCKS: SearchResult[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', exchange: 'NASDAQ' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', exchange: 'NASDAQ' },
  { symbol: 'MSFT', name: 'Microsoft Corporation', exchange: 'NASDAQ' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', exchange: 'NASDAQ' },
  { symbol: 'TSLA', name: 'Tesla Inc.', exchange: 'NASDAQ' },
  { symbol: 'META', name: 'Meta Platforms Inc.', exchange: 'NASDAQ' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', exchange: 'NASDAQ' },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', exchange: 'NYSE' },
  { symbol: 'V', name: 'Visa Inc.', exchange: 'NYSE' },
  { symbol: 'JNJ', name: 'Johnson & Johnson', exchange: 'NYSE' },
  { symbol: 'WMT', name: 'Walmart Inc.', exchange: 'NYSE' },
  { symbol: 'PG', name: 'Procter & Gamble Co.', exchange: 'NYSE' },
  { symbol: 'MA', name: 'Mastercard Inc.', exchange: 'NYSE' },
  { symbol: 'HD', name: 'Home Depot Inc.', exchange: 'NYSE' },
  { symbol: 'DIS', name: 'Walt Disney Company', exchange: 'NYSE' },
]

// Popular cryptocurrencies for autocomplete
export const POPULAR_CRYPTOS: SearchResult[] = [
  { symbol: 'BTC', name: 'Bitcoin', type: 'crypto' },
  { symbol: 'ETH', name: 'Ethereum', type: 'crypto' },
  { symbol: 'SOL', name: 'Solana', type: 'crypto' },
  { symbol: 'XRP', name: 'XRP', type: 'crypto' },
  { symbol: 'ADA', name: 'Cardano', type: 'crypto' },
  { symbol: 'DOGE', name: 'Dogecoin', type: 'crypto' },
  { symbol: 'DOT', name: 'Polkadot', type: 'crypto' },
  { symbol: 'AVAX', name: 'Avalanche', type: 'crypto' },
  { symbol: 'MATIC', name: 'Polygon', type: 'crypto' },
  { symbol: 'LINK', name: 'Chainlink', type: 'crypto' },
  { symbol: 'UNI', name: 'Uniswap', type: 'crypto' },
  { symbol: 'ATOM', name: 'Cosmos', type: 'crypto' },
  { symbol: 'LTC', name: 'Litecoin', type: 'crypto' },
  { symbol: 'ETC', name: 'Ethereum Classic', type: 'crypto' },
  { symbol: 'XLM', name: 'Stellar', type: 'crypto' },
]

// Map common crypto symbols to CoinGecko IDs
const CRYPTO_ID_MAP: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  SOL: 'solana',
  XRP: 'ripple',
  ADA: 'cardano',
  DOGE: 'dogecoin',
  DOT: 'polkadot',
  AVAX: 'avalanche-2',
  MATIC: 'matic-network',
  LINK: 'chainlink',
  UNI: 'uniswap',
  ATOM: 'cosmos',
  LTC: 'litecoin',
  ETC: 'ethereum-classic',
  XLM: 'stellar',
}

function getCached(key: string): PriceData | null {
  const cached = priceCache.get(key)
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data
  }
  priceCache.delete(key)
  return null
}

function setCache(key: string, data: PriceData): void {
  priceCache.set(key, { data, expiresAt: Date.now() + CACHE_TTL })
}

export async function fetchStockPrice(symbol: string): Promise<PriceData | null> {
  const cacheKey = `stock:${symbol.toUpperCase()}`
  const cached = getCached(cacheKey)
  if (cached) return cached

  // Use demo prices for development or when API is not available
  const demoPrice = DEMO_STOCK_PRICES[symbol.toUpperCase()]
  if (demoPrice) {
    const variation = (Math.random() - 0.5) * 0.02 // ±1% random variation
    const price = demoPrice * (1 + variation)
    const change = demoPrice * variation
    const priceData: PriceData = {
      symbol: symbol.toUpperCase(),
      price: Number(price.toFixed(2)),
      change: Number(change.toFixed(2)),
      change_percent: Number((variation * 100).toFixed(2)),
      updated_at: new Date().toISOString(),
    }
    setCache(cacheKey, priceData)
    return priceData
  }

  // Try Alpha Vantage API
  if (ALPHA_VANTAGE_KEY && ALPHA_VANTAGE_KEY !== 'demo') {
    try {
      const response = await fetch(
        `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${ALPHA_VANTAGE_KEY}`
      )
      const data = await response.json()

      if (data['Global Quote'] && data['Global Quote']['05. price']) {
        const quote = data['Global Quote']
        const priceData: PriceData = {
          symbol: symbol.toUpperCase(),
          price: parseFloat(quote['05. price']),
          change: parseFloat(quote['09. change'] || '0'),
          change_percent: parseFloat((quote['10. change percent'] || '0%').replace('%', '')),
          updated_at: new Date().toISOString(),
        }
        setCache(cacheKey, priceData)
        return priceData
      }
    } catch (error) {
      console.error('Error fetching stock price from Alpha Vantage:', error)
    }
  }

  // Return null if no price available
  return null
}

export async function fetchCryptoPrice(symbol: string): Promise<PriceData | null> {
  const upperSymbol = symbol.toUpperCase()
  const cacheKey = `crypto:${upperSymbol}`
  const cached = getCached(cacheKey)
  if (cached) return cached

  // Try CoinGecko API
  const coinId = CRYPTO_ID_MAP[upperSymbol]
  if (coinId) {
    try {
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd&include_24hr_change=true`
      )
      const data = await response.json()

      if (data[coinId]) {
        const price = data[coinId].usd
        const changePercent = data[coinId].usd_24h_change || 0
        const priceData: PriceData = {
          symbol: upperSymbol,
          price: price,
          change: price * (changePercent / 100),
          change_percent: changePercent,
          updated_at: new Date().toISOString(),
        }
        setCache(cacheKey, priceData)
        return priceData
      }
    } catch (error) {
      console.error('Error fetching crypto price from CoinGecko:', error)
    }
  }

  // Use demo prices as fallback
  const demoPrice = DEMO_CRYPTO_PRICES[upperSymbol]
  if (demoPrice) {
    const variation = (Math.random() - 0.5) * 0.04 // ±2% random variation for crypto
    const price = demoPrice * (1 + variation)
    const change = demoPrice * variation
    const priceData: PriceData = {
      symbol: upperSymbol,
      price: Number(price.toFixed(2)),
      change: Number(change.toFixed(2)),
      change_percent: Number((variation * 100).toFixed(2)),
      updated_at: new Date().toISOString(),
    }
    setCache(cacheKey, priceData)
    return priceData
  }

  return null
}

export function searchStocks(query: string): SearchResult[] {
  if (!query) return POPULAR_STOCKS.slice(0, 5)

  const lowerQuery = query.toLowerCase()
  return POPULAR_STOCKS.filter(
    stock =>
      stock.symbol.toLowerCase().includes(lowerQuery) ||
      stock.name.toLowerCase().includes(lowerQuery)
  ).slice(0, 10)
}

export function searchCryptos(query: string): SearchResult[] {
  if (!query) return POPULAR_CRYPTOS.slice(0, 5)

  const lowerQuery = query.toLowerCase()
  return POPULAR_CRYPTOS.filter(
    crypto =>
      crypto.symbol.toLowerCase().includes(lowerQuery) ||
      crypto.name.toLowerCase().includes(lowerQuery)
  ).slice(0, 10)
}

export function clearPriceCache(): void {
  priceCache.clear()
}
