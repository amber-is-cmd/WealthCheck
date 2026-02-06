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
    { symbol: 'NFLX', name: 'Netflix Inc.', exchange: 'NASDAQ' },
      { symbol: 'CRM', name: 'Salesforce Inc.', exchange: 'NYSE' },
        { symbol: 'INTC', name: 'Intel Corporation', exchange: 'NASDAQ' },
          { symbol: 'AMD', name: 'Advanced Micro Devices', exchange: 'NASDAQ' },
            { symbol: 'PYPL', name: 'PayPal Holdings Inc.', exchange: 'NASDAQ' },
              { symbol: 'IBM', name: 'IBM Corporation', exchange: 'NYSE' },
                { symbol: 'ORCL', name: 'Oracle Corporation', exchange: 'NYSE' },
                  { symbol: 'SAP', name: 'SAP SE', exchange: 'NYSE' },
                    { symbol: 'ACN', name: 'Accenture plc', exchange: 'NYSE' },
                      { symbol: 'CSCO', name: 'Cisco Systems Inc.', exchange: 'NASDAQ' },
                        { symbol: 'AVGO', name: 'Broadcom Inc.', exchange: 'NASDAQ' },
                          { symbol: 'MU', name: 'Micron Technology Inc.', exchange: 'NASDAQ' },
                            { symbol: 'QCOM', name: 'Qualcomm Inc.', exchange: 'NASDAQ' },
                              { symbol: 'ADBE', name: 'Adobe Inc.', exchange: 'NASDAQ' },
                                { symbol: 'CRWD', name: 'CrowdStrike Holdings', exchange: 'NASDAQ' },
                                  { symbol: 'NOW', name: 'ServiceNow Inc.', exchange: 'NYSE' },
                                    { symbol: 'SNOW', name: 'Snowflake Inc.', exchange: 'NYSE' },
                                      { symbol: 'DDOG', name: 'Datadog Inc.', exchange: 'NASDAQ' },
                                        { symbol: 'PLTR', name: 'Palantir Technologies Inc.', exchange: 'NYSE' },
                                          { symbol: 'SQ', name: 'Block Inc.', exchange: 'NYSE' },
                                            { symbol: 'DASH', name: 'DoorDash Inc.', exchange: 'NYSE' },
                                              { symbol: 'UBER', name: 'Uber Technologies Inc.', exchange: 'NYSE' },
                                                { symbol: 'LYFT', name: 'Lyft Inc.', exchange: 'NASDAQ' },
                                                  { symbol: 'SPOT', name: 'Spotify Technology SA', exchange: 'NYSE' },
                                                    { symbol: 'ROKU', name: 'Roku Inc.', exchange: 'NASDAQ' },
                                                      { symbol: 'COIN', name: 'Coinbase Global Inc.', exchange: 'NASDAQ' },
                                                        { symbol: 'RIOT', name: 'Riot Platforms Inc.', exchange: 'NASDAQ' },
                                                          { symbol: 'MARA', name: 'Marathon Digital Holdings', exchange: 'NASDAQ' },
                                                            { symbol: 'MSTR', name: 'MicroStrategy Incorporated', exchange: 'NASDAQ' },
                                                              { symbol: 'U', name: 'Unity Software Inc.', exchange: 'NYSE' },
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
  { symbol: 'Page_Down', name: 'Stellar', type: 'crypto' },
    { symbol: 'BCH', name: 'Bitcoin Cash', type: 'crypto' },
      { symbol: 'VET', name: 'VeChain', type: 'crypto' },
        { symbol: 'FIL', name: 'Filecoin', type: 'crypto' },
          { symbol: 'ICP', name: 'Internet Computer', type: 'crypto' },
            { symbol: 'ARB', name: 'Arbitrum', type: 'crypto' },
              { symbol: 'OP', name: 'Optimism', type: 'crypto' },
                { symbol: 'STX', name: 'Stacks', type: 'crypto' },
                  { symbol: 'IMX', name: 'Immutable X', type: 'crypto' },
                    { symbol: 'RNDR', name: 'Render', type: 'crypto' },
                      { symbol: 'NEAR', name: 'NEAR Protocol', type: 'crypto' },
                        { symbol: 'SUI', name: 'Sui', type: 'crypto' },
                          { symbol: 'PEPE', name: 'Pepe', type: 'crypto' },
                            { symbol: 'SHIB', name: 'Shiba Inu', type: 'crypto' },
                              { symbol: 'GALA', name: 'Gala', type: 'crypto' },
                                { symbol: 'SAND', name: 'The Sandbox', type: 'crypto' },
                                  { symbol: 'MANA', name: 'Decentraland', type: 'crypto' },
                                    { symbol: 'ENS', name: 'Ethereum Name Service', type: 'crypto' },
                                      { symbol: 'GRT', name: 'The Graph', type: 'crypto' },
                                        { symbol: 'AAVE', name: 'Aave', type: 'crypto' },
                                          { symbol: 'CRV', name: 'Curve DAO Token', type: 'crypto' },
                                            { symbol: 'LDO', name: 'Lido DAO', type: 'crypto' },
                                              { symbol: 'MKR', name: 'Maker', type: 'crypto' },
                                                { symbol: 'SNX', name: 'Synthetix', type: 'crypto' },
                                                  { symbol: 'YFI', name: 'yearn.finance', type: 'crypto' },
                                                    { symbol: 'COMP', name: 'Compound', type: 'crypto' },
                                                      { symbol: 'BAL', name: 'Balancer', type: 'crypto' },
                                                        { symbol: 'SUSHI', name: 'SushiSwap', type: 'crypto' },
                                                          { symbol: 'ZRX', name: '0x Protocol', type: 'crypto' },
                                                            { symbol: '1INCH', name: '1inch', type: 'crypto' },
                                                              { symbol: 'KNC', name: 'Kyber Network', type: 'crypto' },
                                                                { symbol: 'WBTC', name: 'Wrapped Bitcoin', type: 'crypto' },
                                                                  { symbol: 'USDC', name: 'USD Coin', type: 'crypto' },
                                                                    { symbol: 'USDT', name: 'Tether', type: 'crypto' },
                                                                      { symbol: 'BUSD', name: 'Binance USD', type: 'crypto' },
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
    'BCH': 'bitcoin-cash',
      'VET': 'vechain',
        'FIL': 'filecoin',
          'ICP': 'internet-computer',
            'ARB': 'arbitrum',
              'OP': 'optimism',
                'STX': 'stacks',
                  'IMX': 'immutable-x',
                    'RNDR': 'render-token',
                      'NEAR': 'near',
                        'SUI': 'sui',
                          'PEPE': 'pepe',
                            'SHIB': 'shiba-inu',
                              'GALA': 'gala',
                                'SAND': 'the-sandbox',
                                  'MANA': 'decentraland',
                                    'ENS': 'ethereum-name-service',
                                      'GRT': 'the-graph',
                                        'AAVE': 'aave',
                                          'CRV': 'curve-dao-token',
                                            'LDO': 'lido-dao',
                                              'MKR': 'maker',
                                                'SNX': 'synthetix-network-token',
                                                  'YFI': 'yearn-finance',
                                                    'COMP': 'compound-governance-token',
                                                      'BAL': 'balancer',
                                                        'SUSHI': 'sushi',
                                                          'ZRX': '0x',
                                                            '1INCH': '1inch',
                                                              'KNC': 'kyber-network-crystal',
                                                                'WBTC': 'wrapped-bitcoin',
                                                                  'USDC': 'usd-coin',
                                                                    'USDT': 'tether',
                                                                      'BUSD': 'binance-usd',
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
