'use client'

import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Input, Select } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { AssetSearch } from './AssetSearch'
import type { Asset, AssetType, CreateAssetInput } from '@/lib/types'

const assetFormSchema = z.object({
  type: z.enum(['stock', 'crypto', 'cash', 'real_estate']),
  symbol: z.string().optional(),
  name: z.string().optional(),
  quantity: z.number().positive().optional(),
  purchase_price: z.number().positive().optional(),
  manual_value: z.number().min(0).optional(),
  currency: z.string().default('USD'),
})

type AssetFormData = z.infer<typeof assetFormSchema>

interface AssetFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CreateAssetInput) => Promise<void>
  asset?: Asset | null
  mode: 'create' | 'edit'
}

const assetTypeOptions = [
  { value: 'stock', label: 'Stock' },
  { value: 'crypto', label: 'Cryptocurrency' },
  { value: 'cash', label: 'Cash Account' },
  { value: 'real_estate', label: 'Real Estate' },
]

export function AssetForm({ isOpen, onClose, onSubmit, asset, mode }: AssetFormProps) {
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<AssetFormData>({
    resolver: zodResolver(assetFormSchema),
    defaultValues: {
      type: 'stock',
      currency: 'USD',
    },
  })

  const assetType = watch('type')

  useEffect(() => {
    if (asset && mode === 'edit') {
      reset({
        type: asset.type,
        symbol: asset.symbol || '',
        name: asset.name || '',
        quantity: asset.quantity || undefined,
        purchase_price: asset.purchase_price || undefined,
        manual_value: asset.manual_value || undefined,
        currency: asset.currency || 'USD',
      })
    } else if (mode === 'create') {
      reset({
        type: 'stock',
        currency: 'USD',
      })
    }
  }, [asset, mode, reset])

  const handleFormSubmit = async (data: AssetFormData) => {
    setLoading(true)
    try {
      await onSubmit({
        type: data.type as AssetType,
        symbol: data.symbol,
        name: data.name,
        quantity: data.quantity,
        purchase_price: data.purchase_price,
        manual_value: data.manual_value,
        currency: data.currency,
      })
      toast.success(mode === 'create' ? 'Asset added successfully' : 'Asset updated successfully')
      onClose()
    } catch (error) {
      toast.error('Failed to save asset')
    } finally {
      setLoading(false)
    }
  }

  const handleSymbolSelect = (symbol: string, name: string) => {
    setValue('symbol', symbol)
    setValue('name', name)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'create' ? 'Add New Asset' : 'Edit Asset'}
      size="lg"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <Controller
          name="type"
          control={control}
          render={({ field }) => (
            <Select
              label="Asset Type"
              options={assetTypeOptions}
              {...field}
              onChange={(e) => {
                field.onChange(e.target.value)
                setValue('symbol', '')
                setValue('name', '')
              }}
            />
          )}
        />

        {(assetType === 'stock' || assetType === 'crypto') && (
          <>
            <div>
              <label className="label">
                {assetType === 'stock' ? 'Stock Symbol' : 'Crypto Symbol'}
              </label>
              <AssetSearch
                type={assetType}
                value={watch('symbol') || ''}
                onSelect={handleSymbolSelect}
              />
              {errors.symbol && (
                <p className="mt-1 text-sm text-danger-500">{errors.symbol.message}</p>
              )}
            </div>

            <Input
              label="Quantity"
              type="number"
              step="any"
              placeholder="e.g., 10"
              error={errors.quantity?.message}
              {...register('quantity', { valueAsNumber: true })}
            />

            <Input
              label="Purchase Price per Unit"
              type="number"
              step="0.01"
              placeholder="e.g., 150.00"
              leftIcon={<span className="text-gray-500">$</span>}
              error={errors.purchase_price?.message}
              {...register('purchase_price', { valueAsNumber: true })}
            />
          </>
        )}

        {assetType === 'cash' && (
          <>
            <Input
              label="Account Name"
              type="text"
              placeholder="e.g., Checking Account"
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Amount"
              type="number"
              step="0.01"
              placeholder="e.g., 10000.00"
              leftIcon={<span className="text-gray-500">$</span>}
              error={errors.manual_value?.message}
              {...register('manual_value', { valueAsNumber: true })}
            />
          </>
        )}

        {assetType === 'real_estate' && (
          <>
            <Input
              label="Property Name/Address"
              type="text"
              placeholder="e.g., 123 Main St, Anytown"
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Current Value"
              type="number"
              step="0.01"
              placeholder="e.g., 500000.00"
              leftIcon={<span className="text-gray-500">$</span>}
              error={errors.manual_value?.message}
              {...register('manual_value', { valueAsNumber: true })}
            />

            <Input
              label="Purchase Price (optional)"
              type="number"
              step="0.01"
              placeholder="e.g., 450000.00"
              leftIcon={<span className="text-gray-500">$</span>}
              error={errors.purchase_price?.message}
              {...register('purchase_price', { valueAsNumber: true })}
            />
          </>
        )}

        <div className="flex justify-end space-x-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {mode === 'create' ? 'Add Asset' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
