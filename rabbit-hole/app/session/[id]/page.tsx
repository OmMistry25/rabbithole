import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { SessionReplay } from '@/components/session/SessionReplay'
import { createServerClient } from '@/lib/supabase/server'
import type { Exchange, Mode } from '@/types'

type SessionPageProps = {
  params: Promise<{ id: string }>
}

type SessionRow = {
  id: string
  user_id: string
  mode: Mode
  raw_input: string
}

type ExchangeRow = {
  id: string
  session_id: string
  depth: number
  user_input: string
  claude_response: string
  created_at: string
}

export default async function SessionPage({ params }: SessionPageProps) {
  const { id } = await params
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: session, error: sessionError } = await supabase
    .from('sessions')
    .select('id,user_id,mode,raw_input')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (sessionError || !session) notFound()

  const { data: exchanges, error: exchangesError } = await supabase
    .from('exchanges')
    .select('id,session_id,depth,user_input,claude_response,created_at')
    .eq('session_id', id)
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })

  if (exchangesError) {
    throw new Error(`Failed to load session exchanges: ${exchangesError.message}`)
  }

  const sessionData = session as SessionRow
  const exchangeRows = (exchanges ?? []) as ExchangeRow[]

  const thread: Exchange[] = exchangeRows.map((row) => ({
    id: row.id,
    sessionId: row.session_id,
    depth: row.depth,
    userInput: row.user_input,
    claudeResponse: row.claude_response,
    timestamp: Date.parse(row.created_at),
  }))

  return (
    <main
      data-mode={sessionData.mode}
      className="min-h-dvh bg-[var(--mode-bg)] text-[var(--mode-fg)]"
    >
      <div className="mx-auto w-full max-w-[640px] px-6 py-8">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/history"
            className="text-xs text-neutral-400 underline-offset-4 hover:text-neutral-200 hover:underline"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            back to history
          </Link>
          <Link
            href="/"
            className="text-xs text-neutral-400 underline-offset-4 hover:text-neutral-200 hover:underline"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            back to surface
          </Link>
        </div>

        {thread.length ? (
          <SessionReplay
            sessionId={sessionData.id}
            mode={sessionData.mode}
            initialThread={thread}
          />
        ) : (
          <>
            <p
              className="text-sm text-white/55"
              style={{ fontFamily: 'var(--font-body)' }}
            >
              no exchanges yet
            </p>
            <SessionReplay
              sessionId={sessionData.id}
              mode={sessionData.mode}
              initialThread={[]}
            />
          </>
        )}
      </div>
    </main>
  )
}

