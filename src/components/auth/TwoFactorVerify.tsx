'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { totpCodeSchema, type TOTPCodeFormData } from '@/lib/validations/schemas'
import { verifyTOTPCode } from '@/lib/services/totpService'
import { useAuth } from '@/lib/hooks/useAuth'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

interface TwoFactorVerifyProps {
  onBack?: () => void
}

export function TwoFactorVerify({ onBack }: TwoFactorVerifyProps) {
  const router = useRouter()
  const { profile, user } = useAuth()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TOTPCodeFormData>({
    resolver: zodResolver(totpCodeSchema),
  })

  const onSubmit = async (data: TOTPCodeFormData) => {
    if (!profile?.totp_secret || !profile?.email) {
      toast.error('2FA configuration not found')
      return
    }

    setLoading(true)
    try {
      const isValid = verifyTOTPCode(profile.totp_secret, profile.email, data.code)

      if (!isValid) {
        toast.error('Invalid code. Please try again.')
        reset()
        return
      }

      toast.success('Verified successfully!')
      router.push('/dashboard')
    } catch (error) {
      toast.error('Verification failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="text-center">
        <div className="mx-auto w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Two-Factor Authentication
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Enter the 6-digit code from your authenticator app
        </p>
      </div>

      <Input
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

      <Button type="submit" loading={loading} className="w-full">
        Verify
      </Button>

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="w-full text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
        >
          Use a different account
        </button>
      )}
    </form>
  )
}
