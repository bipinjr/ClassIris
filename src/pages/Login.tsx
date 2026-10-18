import { useState, type SubmitEvent } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Button } from '@/components/ui/button'

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent'; email: string } | { kind: 'error'; message: string }

export default function Login() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  async function onSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get('email') ?? '').trim()
    setStatus({ kind: 'sending' })
    const { error } = await supabase.auth.signInWithOtp({
      email,
      // Sign-ups are off: only an existing admin account can receive a link.
      options: { shouldCreateUser: false, emailRedirectTo: window.location.origin },
    })
    setStatus(error ? { kind: 'error', message: error.message } : { kind: 'sent', email })
  }

  return (
    <main className="min-h-dvh grid place-items-center p-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold">Sign in to ClassIris</h1>
        <p className="mt-1 text-sm text-muted-foreground">We'll email you a one-time sign-in link.</p>

        {status.kind === 'sent' ? (
          <p role="status" className="mt-6 rounded-md border p-4 text-sm">
            Check <strong>{status.email}</strong> for the sign-in link. You can close this tab.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 grid gap-3">
            <label htmlFor="email" className="text-sm font-medium">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="send"
              required
              defaultValue={import.meta.env.VITE_ADMIN_EMAIL ?? ''}
              className="h-10 rounded-md border bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button type="submit" disabled={status.kind === 'sending'} className="h-10">
              {status.kind === 'sending' ? 'Sending link…' : 'Email me a sign-in link'}
            </Button>
            {status.kind === 'error' && (
              <p role="alert" className="text-sm text-destructive">{status.message}</p>
            )}
          </form>
        )}
      </div>
    </main>
  )
}
