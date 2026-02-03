'use client'

import Link from 'next/link'
import { AuthLayout } from '@/components/auth/AuthLayout'

export default function VerifyEmailPage() {
  return (
    <AuthLayout title="Check your email">
      <div className="text-center">
        <div className="mx-auto w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          We sent a verification link to your email address. Please click the link to verify your account and continue.
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-500 mb-6">
          Didn&apos;t receive the email? Check your spam folder or try signing up again.
        </p>
        <Link href="/login" className="btn-primary">
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  )
}
