import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'

type HistoryDetailPageProps = {
  params: Promise<{ id: string }>
}

export default async function HistoryDetailPage({
  params,
}: HistoryDetailPageProps) {
  const { id } = await params
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: session, error } = await supabase
    .from('sessions')
    .select('id,raw_input,mode,depth,started_at,ended_at')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !session) {
    notFound()
  }

  return (
    <main className="min-h-dvh bg-black px-6 py-10 text-white">
      <div className="mx-auto w-full max-w-[640px]">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/history"
            className="text-xs text-neutral-500 underline-offset-4 hover:text-neutral-300 hover:underline"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            back to history
          </Link>
          <Link
            href="/"
            className="text-xs text-neutral-500 underline-offset-4 hover:text-neutral-300 hover:underline"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            back to surface
          </Link>
        </div>

        <h1
          className="mb-3 text-3xl text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {session.raw_input}
        </h1>
        <p
          className="mb-1 text-sm text-white/55"
          style={{ fontFamily: 'var(--font-body)' }}
        >
          {session.mode}
        </p>
        <p
          className="text-[11px] uppercase tracking-wide text-white/40"
          style={{ fontFamily: 'var(--font-body)' }}
        >
          depth {session.depth}
        </p>
        <p
          className="mt-1 text-[11px] text-white/40"
          style={{ fontFamily: 'var(--font-body)' }}
        >
          {new Date(session.started_at).toLocaleString()}
        </p>
      </div>
    </main>
  )
}

