import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/integrations/supabase/client'
import { Button } from '@/components/ui/button'
import Login from '@/pages/Login'
import { StorageSelfTest } from '@/components/StorageSelfTest'

function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return null
  if (!session) return <Login />

  // UI hint only — RLS enforces the real check server-side.
  const isAdmin = session.user.app_metadata?.role === 'admin'

  return (
    <main className="min-h-dvh grid place-items-center p-4">
      <div className="text-center">
        <h1 className="text-3xl font-semibold">ClassIris</h1>
        <p className="mt-2 text-muted-foreground">Signed in as {session.user.email}</p>
        {!isAdmin && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            This account is not an admin yet — data access is blocked. Sign out and in again after promotion.
          </p>
        )}
        <Button variant="outline" className="mt-4" onClick={() => supabase.auth.signOut()}>Sign out</Button>
        {isAdmin && <StorageSelfTest />}
      </div>
    </main>
  )
}

export default App
