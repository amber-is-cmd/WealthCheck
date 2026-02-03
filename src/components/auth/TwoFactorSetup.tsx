'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { totpCodeSchema, type TOTPCodeFormData } from '@/lib/validations/schemas'
import { setupTOTP, verifyTOTPCode } from '@/lib/services/totpService'
import { updateProfile } from '@/lib/supabase/database'
import { useAuth } from '@/lib/hooks/useAuth'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

interface TwoFactorSetupProps {
  onComplete?: () => void
  onCancel?: () => void
}

export function TwoFactorSetup({ onComplete, onCancel }: TwoFactorSetupProps) {
  const { user, profile, refreshProfile } = useAuth()
  const [step, setStep] = useState<'qr' | 'verify'>('qr')
  const [loading, setLoading] = useState(true)
  const [verifying, setVerifying] = useState(false)
  const [setupData, setSetupData] = useState<{
    secret: string
    qrCodeUrl: string
  } | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TOTPCodeFormData>({
    resolver: zodResolver(totpCodeSchema),
  })

  useEffect(() => {
    async function initSetup() {
      if (!profile?.email) return
      try {
        const data = await setupTOTP(profile.email)
        setSetupData(data)
      } catch (error) {
        toast.error('Failed to generate 2FA setup')
      } finally {
        setLoading(false)
      }
    }
    initSetup()
  }, [profile?.email])

  const onSubmit = async (data: TOTPCodeFormData) => {
    if (!setupData || !profile?.email || !user?.id) return

    setVerifying(true)
    try {
      const isValid = verifyTOTPCode(setupData.secret, profile.email, data.code)

      if (!isValid) {
        toast.error('Invalid code. Please try again.')
        reset()
        return
      }

      // Save the TOTP secret to the database
      await updateProfile(user.id, {
        totp_secret: setupData.secret,
        totp_enabled: true,
      })

      await refreshProfile()
      toast.success('Two-factor authentication enabled!')
      onComplete?.()
    } catch (error) {
      toast.error('Failed to enable 2FA')
    } finally {
      setVerifying(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <LoadingSpinner size="lg" className="mx-auto" />
        <p className="mt-4 text-gray-600 dark:text-gray-400">Setting up 2FA...</p>
      </div>
    )
  }

  if (!setupData) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">Failed to initialize 2FA setup</p>
        <Button onClick={onCancel} variant="secondary" className="mt-4">
          Go back
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {step === 'qr' ? (
        <>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Scan QR Code
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
            </p>
          </div>

          <div className="flex justify-center">
            <div className="p-4 bg-white rounded-xl shadow-inner">
              <img
                src={setupData.qrCodeUrl}
                alt="2FA QR Code"
                className="w-48 h-48"
              />
            </div>
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-500 mb-2">
              Can&apos;t scan? Enter this code manually:
            </p>
            <code className="px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded text-sm font-mono break-all">
              {setupData.secret}
            </code>
          </div>

          <div className="flex space-x-3">
            <Button onClick={onCancel} variant="secondary" className="flex-1">
              Cancel
            </Button>
            <Button onClick={() => setStep('verify')} className="flex-1">
              Continue
            </Button>
          </div>
        </>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Verify Code
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              Enter the 6-digit code from your authenticator app
            </p>
          </div>

          <Input
            label="Verification code"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            placeholder="000000"
            error={errors.code?.message}
            autoFocus
            className="text-center text-2xl tracking-widest"
            {...register('code')}
          />

          <div className="flex space-x-3">
            <Button
              type="button"
              onClick={() => setStep('qr')}
              variant="secondary"
              className="flex-1"
            >
              Back
            </Button>
            <Button type="submit" loading={verifying} className="flex-1">
              Enable 2FA
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
