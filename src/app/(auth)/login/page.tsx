'use client'

import { useState } from 'react'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { LoginForm } from '@/components/auth/LoginForm'
import { TwoFactorVerify } from '@/components/auth/TwoFactorVerify'

export default function LoginPage() {
  const [show2FA, setShow2FA] = useState(false)

  return (
    <AuthLayout
      title={show2FA ? 'Two-Factor Authentication' : 'Welcome back'}
      subtitle={show2FA ? undefined : 'Sign in to your account to continue'}
    >
      {show2FA ? (
        <TwoFactorVerify onBack={() => setShow2FA(false)} />
      ) : (
        <LoginForm onNeed2FA={() => setShow2FA(true)} />
      )}
    </AuthLayout>
  )
}
