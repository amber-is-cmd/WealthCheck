'use client'

import { AuthLayout } from '@/components/auth/AuthLayout'
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm'

export default function ResetPasswordPage() {
  return (
    <AuthLayout title="Set new password">
      <ResetPasswordForm />
    </AuthLayout>
  )
}
