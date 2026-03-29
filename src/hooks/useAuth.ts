import { useState, useEffect } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, ensureGuestSession } from '../lib/supabase'

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function init() {
      try {
        const sess = await ensureGuestSession()
        if (mounted) setSession(sess)
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Auth failed')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    init()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, sess) => {
      if (mounted) setSession(sess)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  return { session, loading, error, userId: session?.user?.id ?? null }
}
