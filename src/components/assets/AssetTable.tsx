'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card, EmptyState } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/Modal'
import { TableLoader } from '@/components/ui/LoadingSpinner'
import type { AssetWithPrice, AssetType } from '@/lib/types'
import {
  formatCurrency,
  formatQuantity,
  formatPercent,
  getAssetTypeName,
  getGainLossColor,
} from '@/lib/utils/formatters'

interface AssetTableProps {
  assets: AssetWithPrice[]
  loading?: boolean
  onEdit: (asset: AssetWithPrice) => void
  onDelete: (assetId: string) => Promise<void>
}

const ASSET_TYPE_ORDER: AssetType[] = ['stock', 'crypto', 'cash', 'real_estate']

export function AssetTable({ assets, loading, onEdit, onDelete }: AssetTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deletingId) return
    setDeleting(true)
    try {
      await onDelete(deletingId)
    } finally {
      setDeleting(false)
      setDeletingId(null)
    }
  }

  if (loading) {
    return <TableLoader rows={5} />
  }

  if (assets.length === 0) {
    return (
      <EmptyState
        title="No assets yet"
        description="Add your first asset to start tracking your wealth."
        icon={
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        }
      />
    )
  }

  // Group assets by type
  const groupedAssets = ASSET_TYPE_ORDER.reduce((acc, type) => {
    const typeAssets = assets.filter((a) => a.type === type)
    if (typeAssets.length > 0) {
      acc[type] = typeAssets
    }
    return acc
  }, {} as Record<AssetType, AssetWithPrice[]>)

  return (
    <>
      <div className="space-y-6">
        {Object.entries(groupedAssets).map(([type, typeAssets]) => (
          <Card key={type} padding="none">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {getAssetTypeName(type)}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-800/50">
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {type === 'stock' || type === 'crypto' ? 'Symbol' : 'Name'}
                    </th>
                    {(type === 'stock' || type === 'crypto') && (
                      <>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Quantity
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Price
                        </th>
                      </>
                    )}
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Value
                    </th>
                    {(type === 'stock' || type === 'crypto') && (
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Gain/Loss
                      </th>
                    )}
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {typeAssets.map((asset) => (
                    <tr
                      key={asset.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {asset.symbol || asset.name}
                          </div>
                          {asset.symbol && asset.name && (
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {asset.name}
                            </div>
                          )}
                        </div>
                      </td>
                      {(type === 'stock' || type === 'crypto') && (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-gray-900 dark:text-white">
                            {formatQuantity(asset.quantity || 0)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-gray-900 dark:text-white">
                            {asset.current_price
                              ? formatCurrency(asset.current_price)
                              : '-'}
                          </td>
                        </>
                      )}
                      <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-gray-900 dark:text-white">
                        {formatCurrency(asset.current_value)}
                      </td>
                      {(type === 'stock' || type === 'crypto') && (
                        <td className={`px-6 py-4 whitespace-nowrap text-right ${getGainLossColor(asset.gain_loss)}`}>
                          {asset.gain_loss !== null ? (
                            <div>
                              <div>{formatCurrency(asset.gain_loss)}</div>
                              <div className="text-sm">
                                {formatPercent(asset.gain_loss_percent || 0)}
                              </div>
                            </div>
                          ) : (
                            '-'
                          )}
                        </td>
                      )}
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => onEdit(asset)}
                            className="p-1.5 text-gray-400 hover:text-primary-600 transition-colors"
                            title="Edit"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => setDeletingId(asset.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                            title="Delete"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ))}
      </div>

      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Asset"
        message="Are you sure you want to delete this asset? This action cannot be undone."
        confirmText="Delete"
        loading={deleting}
      />
    </>
  )
}
