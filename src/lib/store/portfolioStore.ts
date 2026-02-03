import { create } from 'zustand'
import type { Asset, AssetWithPrice, PortfolioSummary, PriceData, AssetBreakdown } from '../types'
import { getAssets, createAsset, updateAsset, deleteAsset, getPortfolioSnapshots } from '../supabase/database'
import { fetchStockPrice, fetchCryptoPrice } from '../services/priceService'

interface PortfolioState {
  assets: AssetWithPrice[]
  loading: boolean
  error: string | null
  lastUpdated: string | null
  priceCache: Map<string, PriceData>

  // Actions
  loadAssets: (userId: string) => Promise<void>
  addAsset: (userId: string, asset: any) => Promise<Asset>
  editAsset: (assetId: string, updates: any) => Promise<Asset>
  removeAsset: (assetId: string) => Promise<void>
  refreshPrices: () => Promise<void>
  getPortfolioSummary: () => PortfolioSummary
  clear: () => void
}

const ASSET_COLORS: Record<string, string> = {
  stock: '#3b82f6',
  crypto: '#f97316',
  cash: '#22c55e',
  real_estate: '#8b5cf6',
}

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  assets: [],
  loading: false,
  error: null,
  lastUpdated: null,
  priceCache: new Map(),

  loadAssets: async (userId: string) => {
    set({ loading: true, error: null })
    try {
      const assets = await getAssets(userId)
      const assetsWithPrices = await enrichAssetsWithPrices(assets, get().priceCache)
      set({
        assets: assetsWithPrices,
        loading: false,
        lastUpdated: new Date().toISOString(),
      })
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
    }
  },

  addAsset: async (userId: string, assetInput: any) => {
    set({ loading: true, error: null })
    try {
      const newAsset = await createAsset(userId, assetInput)
      const enrichedAsset = await enrichAssetWithPrice(newAsset, get().priceCache)
      set(state => ({
        assets: [enrichedAsset, ...state.assets],
        loading: false,
      }))
      return newAsset
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },

  editAsset: async (assetId: string, updates: any) => {
    set({ loading: true, error: null })
    try {
      const updatedAsset = await updateAsset(assetId, updates)
      const enrichedAsset = await enrichAssetWithPrice(updatedAsset, get().priceCache)
      set(state => ({
        assets: state.assets.map(a => a.id === assetId ? enrichedAsset : a),
        loading: false,
      }))
      return updatedAsset
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },

  removeAsset: async (assetId: string) => {
    set({ loading: true, error: null })
    try {
      await deleteAsset(assetId)
      set(state => ({
        assets: state.assets.filter(a => a.id !== assetId),
        loading: false,
      }))
    } catch (error) {
      set({ error: (error as Error).message, loading: false })
      throw error
    }
  },

  refreshPrices: async () => {
    set({ loading: true })
    const { assets, priceCache } = get()

    // Clear cache to force refresh
    priceCache.clear()

    const enrichedAssets = await enrichAssetsWithPrices(
      assets.map(a => ({
        id: a.id,
        user_id: a.user_id,
        type: a.type,
        symbol: a.symbol,
        name: a.name,
        quantity: a.quantity,
        purchase_price: a.purchase_price,
        manual_value: a.manual_value,
        currency: a.currency,
        created_at: a.created_at,
        updated_at: a.updated_at,
      })),
      priceCache
    )

    set({
      assets: enrichedAssets,
      loading: false,
      lastUpdated: new Date().toISOString(),
    })
  },

  getPortfolioSummary: () => {
    const { assets, lastUpdated } = get()

    const breakdown: AssetBreakdown = {
      stocks: 0,
      crypto: 0,
      cash: 0,
      real_estate: 0,
    }

    assets.forEach(asset => {
      const value = asset.current_value
      switch (asset.type) {
        case 'stock':
          breakdown.stocks += value
          break
        case 'crypto':
          breakdown.crypto += value
          break
        case 'cash':
          breakdown.cash += value
          break
        case 'real_estate':
          breakdown.real_estate += value
          break
      }
    })

    const total_value = breakdown.stocks + breakdown.crypto + breakdown.cash + breakdown.real_estate

    // Calculate today's change (sum of all asset gain/loss)
    const today_change = assets.reduce((sum, asset) => sum + (asset.gain_loss || 0), 0)
    const today_change_percent = total_value > 0 ? (today_change / (total_value - today_change)) * 100 : 0

    return {
      total_value,
      today_change,
      today_change_percent,
      breakdown,
      assets,
      last_updated: lastUpdated || new Date().toISOString(),
    }
  },

  clear: () => {
    set({
      assets: [],
      loading: false,
      error: null,
      lastUpdated: null,
      priceCache: new Map(),
    })
  },
}))

// Helper functions
async function enrichAssetsWithPrices(
  assets: Asset[],
  priceCache: Map<string, PriceData>
): Promise<AssetWithPrice[]> {
  return Promise.all(assets.map(asset => enrichAssetWithPrice(asset, priceCache)))
}

async function enrichAssetWithPrice(
  asset: Asset,
  priceCache: Map<string, PriceData>
): Promise<AssetWithPrice> {
  let current_price: number | null = null
  let price_updated_at: string | null = null

  if (asset.type === 'stock' && asset.symbol) {
    const cached = priceCache.get(`stock:${asset.symbol}`)
    if (cached) {
      current_price = cached.price
      price_updated_at = cached.updated_at
    } else {
      try {
        const priceData = await fetchStockPrice(asset.symbol)
        if (priceData) {
          current_price = priceData.price
          price_updated_at = priceData.updated_at
          priceCache.set(`stock:${asset.symbol}`, priceData)
        }
      } catch (e) {
        console.error('Error fetching stock price:', e)
      }
    }
  } else if (asset.type === 'crypto' && asset.symbol) {
    const cached = priceCache.get(`crypto:${asset.symbol}`)
    if (cached) {
      current_price = cached.price
      price_updated_at = cached.updated_at
    } else {
      try {
        const priceData = await fetchCryptoPrice(asset.symbol)
        if (priceData) {
          current_price = priceData.price
          price_updated_at = priceData.updated_at
          priceCache.set(`crypto:${asset.symbol}`, priceData)
        }
      } catch (e) {
        console.error('Error fetching crypto price:', e)
      }
    }
  }

  // Calculate current value
  let current_value = 0
  if (asset.type === 'cash' || asset.type === 'real_estate') {
    current_value = asset.manual_value || 0
  } else if (current_price && asset.quantity) {
    current_value = current_price * asset.quantity
  } else if (asset.purchase_price && asset.quantity) {
    // Fallback to purchase price if no current price
    current_value = asset.purchase_price * asset.quantity
  }

  // Calculate gain/loss
  let gain_loss: number | null = null
  let gain_loss_percent: number | null = null
  if (asset.purchase_price && asset.quantity && current_price) {
    const cost_basis = asset.purchase_price * asset.quantity
    gain_loss = current_value - cost_basis
    gain_loss_percent = cost_basis > 0 ? (gain_loss / cost_basis) * 100 : 0
  }

  return {
    ...asset,
    current_price,
    current_value,
    gain_loss,
    gain_loss_percent,
    price_updated_at,
  }
}
