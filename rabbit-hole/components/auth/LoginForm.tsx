'use client'

import { type FormEvent, useState } from 'react'
import { createBrowserClient } from '@/lib/supabase/client'

export function LoginForm({
  callbackError,
}: {
  callbackError?: string | null
}) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(callbackError ?? null)

  const inputClass =
    'w-full border-0 bg-transparent text-2xl tracking-tight text-white outline-none ring-0 placeholder:text-neutral-600 focus:ring-0'

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const supabase = createBrowserClient()
      if (mode === 'signin') {
        const { data, error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (err) throw err
        if (!data.session) {
          throw new Error('Sign-in returned no session. Check Supabase email settings.')
        }
      } else {
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        })
        if (err) throw err
        if (!data.session) {
          throw new Error(
            'Account may require email confirmation. Turn off Confirm email in Supabase Auth, or confirm your inbox.',
          )
        }
      }
      /* Hard navigation so Set-Cookie from auth is included on the next request (middleware sees the session). */
      window.location.assign('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-md flex-col gap-8"
    >
      <input
        type="email"
        name="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your email"
        autoComplete="email"
        className={inputClass}
        style={{ fontFamily: 'var(--font-body)' }}
      />
      <input
        type="password"
        name="password"
        required
        minLength={6}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="password"
        autoComplete={
          mode === 'signin' ? 'current-password' : 'new-password'
        }
        className={inputClass}
        style={{ fontFamily: 'var(--font-body)' }}
      />
      {error ? (
        <p
          className="text-sm text-red-400/90"
          style={{ fontFamily: 'var(--font-body)' }}
        >
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={loading}
        className="w-fit border-0 bg-transparent text-left text-xl text-white underline-offset-4 hover:underline disabled:opacity-40"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        {mode === 'signin' ? 'sign in' : 'create account'}
      </button>
      <button
        type="button"
        disabled={loading}
        onClick={() => {
          setMode((m) => (m === 'signin' ? 'signup' : 'signin'))
          setError(null)
        }}
        className="w-fit border-0 bg-transparent text-left text-sm text-neutral-500 underline-offset-4 hover:text-neutral-400 hover:underline disabled:opacity-40"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        {mode === 'signin'
          ? 'need an account? create one'
          : 'already have an account? sign in'}
      </button>
    </form>
  )
}
