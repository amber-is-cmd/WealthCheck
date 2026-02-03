'use client'

import { useEffect, useState, useCallback } from 'react'
import { User, AuthError } from '@supabase/supabase-js'
import { supabase, isSupabaseConfigured } from '../supabase/client'
import { getProfile, createProfile } from '../supabase/database'
import type { Profile } from '../types'

interface AuthState {
  user: User | null
  profile: Profile | null
  loading: boolean
  error: string | null
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    loading: true,
    error: null,
  })

  const loadProfile = useCallback(async (user: User) => {
    if (!isSupabaseConfigured) return null
    try {
      let profile = await getProfile(user.id)
      if (!profile) {
        // Create profile if it doesn't exist
        profile = await createProfile(user.id, user.email || '')
      }
      return profile
    } catch (error) {
      console.error('Error loading profile:', error)
      return null
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setState(prev => ({ ...prev, loading: false }))
      return
    }

    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const profile = await loadProfile(session.user)
        setState({
          user: session.user,
          profile,
          loading: false,
          error: null,
        })
      } else {
        setState(prev => ({ ...prev, loading: false }))
      }
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const profile = await loadProfile(session.user)
        setState({
          user: session.user,
          profile,
          loading: false,
          error: null,
        })
      } else if (event === 'SIGNED_OUT') {
        setState({
          user: null,
          profile: null,
          loading: false,
          error: null,
        })
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [loadProfile])

  const signUp = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      return { user: null, error: 'Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.' }
    }
    setState(prev => ({ ...prev, loading: true, error: null }))
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/verify-email`,
        },
      })

      if (error) throw error

      setState(prev => ({ ...prev, loading: false }))
      return { user: data.user, error: null }
    } catch (error) {
      const authError = error as AuthError
      setState(prev => ({ ...prev, loading: false, error: authError.message }))
      return { user: null, error: authError.message }
    }
  }

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      return { user: null, profile: null, error: 'Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.' }
    }
    setState(prev => ({ ...prev, loading: true, error: null }))
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      const profile = data.user ? await loadProfile(data.user) : null
      setState({
        user: data.user,
        profile,
        loading: false,
        error: null,
      })
      return { user: data.user, profile, error: null }
    } catch (error) {
      const authError = error as AuthError
      setState(prev => ({ ...prev, loading: false, error: authError.message }))
      return { user: null, profile: null, error: authError.message }
    }
  }

  const signOut = async () => {
    setState(prev => ({ ...prev, loading: true }))
    await supabase.auth.signOut()
    setState({
      user: null,
      profile: null,
      loading: false,
      error: null,
    })
  }

  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) throw error
      return { success: true, error: null }
    } catch (error) {
      const authError = error as AuthError
      return { success: false, error: authError.message }
    }
  }

  const updatePassword = async (newPassword: string) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      })
      if (error) throw error
      return { success: true, error: null }
    } catch (error) {
      const authError = error as AuthError
      return { success: false, error: authError.message }
    }
  }

  const refreshProfile = async () => {
    if (state.user) {
      const profile = await loadProfile(state.user)
      setState(prev => ({ ...prev, profile }))
    }
  }

  return {
    user: state.user,
    profile: state.profile,
    loading: state.loading,
    error: state.error,
    isAuthenticated: !!state.user,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
    refreshProfile,
  }
}
