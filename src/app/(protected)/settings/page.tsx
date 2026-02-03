'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '@/lib/hooks/useAuth'
import { updateProfile } from '@/lib/supabase/database'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { TwoFactorSetup } from '@/components/auth/TwoFactorSetup'

export default function SettingsPage() {
  const { user, profile, signOut, refreshProfile } = useAuth()
  const [show2FASetup, setShow2FASetup] = useState(false)
  const [disabling2FA, setDisabling2FA] = useState(false)

  const handleDisable2FA = async () => {
    if (!user?.id) return

    setDisabling2FA(true)
    try {
      await updateProfile(user.id, {
        totp_secret: null,
        totp_enabled: false,
      })
      await refreshProfile()
      toast.success('Two-factor authentication disabled')
    } catch (error) {
      toast.error('Failed to disable 2FA')
    } finally {
      setDisabling2FA(false)
    }
  }

  const handle2FAComplete = async () => {
    setShow2FASetup(false)
    await refreshProfile()
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your account settings and security
        </p>
      </div>

      {/* Account Info */}
      <Card>
        <CardHeader title="Account Information" />
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</label>
            <p className="text-gray-900 dark:text-white">{user?.email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Account Created</label>
            <p className="text-gray-900 dark:text-white">
              {profile?.created_at
                ? new Date(profile.created_at).toLocaleDateString()
                : 'N/A'}
            </p>
          </div>
        </div>
      </Card>

      {/* Two-Factor Authentication */}
      <Card>
        <CardHeader
          title="Two-Factor Authentication"
          subtitle="Add an extra layer of security to your account"
        />
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  profile?.totp_enabled
                    ? 'bg-green-100 text-green-600'
                    : 'bg-gray-100 text-gray-400 dark:bg-gray-700'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  Authenticator App
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {profile?.totp_enabled
                    ? 'Enabled - Your account is protected'
                    : 'Not enabled - We recommend enabling 2FA'}
                </p>
              </div>
            </div>
            {profile?.totp_enabled ? (
              <Button
                variant="danger"
                onClick={handleDisable2FA}
                loading={disabling2FA}
              >
                Disable
              </Button>
            ) : (
              <Button onClick={() => setShow2FASetup(true)}>
                Enable
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card>
        <CardHeader
          title="Danger Zone"
          subtitle="Irreversible account actions"
        />
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
            <div>
              <p className="font-medium text-red-800 dark:text-red-200">Sign Out</p>
              <p className="text-sm text-red-600 dark:text-red-300">
                Sign out of your account on this device
              </p>
            </div>
            <Button variant="danger" onClick={signOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </Card>

      {/* 2FA Setup Modal */}
      <Modal
        isOpen={show2FASetup}
        onClose={() => setShow2FASetup(false)}
        title="Set Up Two-Factor Authentication"
        size="lg"
      >
        <TwoFactorSetup
          onComplete={handle2FAComplete}
          onCancel={() => setShow2FASetup(false)}
        />
      </Modal>
    </div>
  )
}
