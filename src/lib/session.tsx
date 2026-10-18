import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/integrations/supabase/client'

// Single-teacher demo: sign in silently from .env so the app opens straight onto the dashboard.
// ponytail: credentials ship in the bundle; on a public deploy anyone with the URL is "the teacher".
async function ensureDemoSession(): Promise<Session> {
  const { data } = await supabase.auth.getSession()
  if (data.session) return data.session
  const email = import.meta.env.VITE_DEMO_EMAIL
  const password = import.meta.env.VITE_DEMO_PASSWORD
  if (!email || !password) throw new Error('add VITE_DEMO_EMAIL and VITE_DEMO_PASSWORD to .env')
  const res = await supabase.auth.signInWithPassword({ email, password })
  if (res.error) throw res.error
  return res.data.session
}

type State = { session: Session | null; error: string | null; isAdmin: boolean }
const Ctx = createContext<State>({ session: null, error: null, isAdmin: false })

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    ensureDemoSession().then(setSession, e => setError(e instanceof Error ? e.message : String(e)))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => s && setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  // UI hint only — RLS enforces the real check.
  const isAdmin = session?.user.app_metadata?.role === 'admin'
  return <Ctx.Provider value={{ session, error, isAdmin }}>{children}</Ctx.Provider>
}

export const useSession = () => useContext(Ctx)
