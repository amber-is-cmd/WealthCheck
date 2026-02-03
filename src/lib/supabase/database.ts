import { supabase } from './client'
import type { Asset, CreateAssetInput, UpdateAssetInput, PortfolioSnapshot, Profile } from '../types'

// Profile operations
export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) {
    console.error('Error fetching profile:', error)
    return null
  }
  return data
}

export async function updateProfile(userId: string, updates: Partial<Profile>) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }
  return data
}

export async function createProfile(userId: string, email: string) {
  const { data, error } = await supabase
    .from('profiles')
    .insert({ id: userId, email })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }
  return data
}

// Asset operations
export async function getAssets(userId: string): Promise<Asset[]> {
  const { data, error } = await supabase
    .from('assets')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching assets:', error)
    return []
  }
  return data || []
}

export async function getAsset(assetId: string): Promise<Asset | null> {
  const { data, error } = await supabase
    .from('assets')
    .select('*')
    .eq('id', assetId)
    .single()

  if (error) {
    console.error('Error fetching asset:', error)
    return null
  }
  return data
}

export async function createAsset(userId: string, input: CreateAssetInput): Promise<Asset> {
  const { data, error } = await supabase
    .from('assets')
    .insert({
      user_id: userId,
      type: input.type,
      symbol: input.symbol || null,
      name: input.name || null,
      quantity: input.quantity || null,
      purchase_price: input.purchase_price || null,
      manual_value: input.manual_value || null,
      currency: input.currency || 'USD',
    })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }
  return data
}

export async function updateAsset(assetId: string, input: Partial<CreateAssetInput>): Promise<Asset> {
  const { data, error } = await supabase
    .from('assets')
    .update({
      ...input,
      updated_at: new Date().toISOString(),
    })
    .eq('id', assetId)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }
  return data
}

export async function deleteAsset(assetId: string): Promise<void> {
  const { error } = await supabase
    .from('assets')
    .delete()
    .eq('id', assetId)

  if (error) {
    throw new Error(error.message)
  }
}

// Portfolio snapshot operations
export async function getPortfolioSnapshots(
  userId: string,
  startDate?: string,
  endDate?: string
): Promise<PortfolioSnapshot[]> {
  let query = supabase
    .from('portfolio_snapshots')
    .select('*')
    .eq('user_id', userId)
    .order('snapshot_date', { ascending: true })

  if (startDate) {
    query = query.gte('snapshot_date', startDate)
  }
  if (endDate) {
    query = query.lte('snapshot_date', endDate)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching snapshots:', error)
    return []
  }
  return data || []
}

export async function createPortfolioSnapshot(
  userId: string,
  totalValue: number,
  breakdown: { stocks: number; crypto: number; cash: number; real_estate: number }
): Promise<PortfolioSnapshot> {
  const today = new Date().toISOString().split('T')[0]

  // Upsert to handle updates for the same day
  const { data, error } = await supabase
    .from('portfolio_snapshots')
    .upsert({
      user_id: userId,
      snapshot_date: today,
      total_value: totalValue,
      breakdown,
    }, {
      onConflict: 'user_id,snapshot_date',
    })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }
  return data
}

export async function getLatestSnapshot(userId: string): Promise<PortfolioSnapshot | null> {
  const { data, error } = await supabase
    .from('portfolio_snapshots')
    .select('*')
    .eq('user_id', userId)
    .order('snapshot_date', { ascending: false })
    .limit(1)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // No rows returned
    console.error('Error fetching latest snapshot:', error)
    return null
  }
  return data
}
