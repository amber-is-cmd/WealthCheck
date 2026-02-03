'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/hooks/useAuth'
import { usePortfolioStore } from '@/lib/store/portfolioStore'
import { Button } from '@/components/ui/Button'
import { AssetTable } from '@/components/assets/AssetTable'
import { AssetForm } from '@/components/assets/AssetForm'
import type { AssetWithPrice, CreateAssetInput } from '@/lib/types'

export default function AssetsPage() {
  const { user } = useAuth()
  const { assets, loading, loadAssets, addAsset, editAsset, removeAsset } = usePortfolioStore()
  const [formOpen, setFormOpen] = useState(false)
  const [editingAsset, setEditingAsset] = useState<AssetWithPrice | null>(null)

  useEffect(() => {
    if (user?.id) {
      loadAssets(user.id)
    }
  }, [user?.id, loadAssets])

  const handleAdd = () => {
    setEditingAsset(null)
    setFormOpen(true)
  }

  const handleEdit = (asset: AssetWithPrice) => {
    setEditingAsset(asset)
    setFormOpen(true)
  }

  const handleSubmit = async (data: CreateAssetInput) => {
    if (!user?.id) return

    if (editingAsset) {
      await editAsset(editingAsset.id, data)
    } else {
      await addAsset(user.id, data)
    }
  }

  const handleDelete = async (assetId: string) => {
    await removeAsset(assetId)
  }

  const handleClose = () => {
    setFormOpen(false)
    setEditingAsset(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Assets</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your stocks, crypto, cash, and real estate holdings
          </p>
        </div>
        <Button
          onClick={handleAdd}
          leftIcon={
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          }
        >
          Add Asset
        </Button>
      </div>

      {/* Asset Table */}
      <AssetTable
        assets={assets}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Asset Form Modal */}
      <AssetForm
        isOpen={formOpen}
        onClose={handleClose}
        onSubmit={handleSubmit}
        asset={editingAsset}
        mode={editingAsset ? 'edit' : 'create'}
      />
    </div>
  )
}
