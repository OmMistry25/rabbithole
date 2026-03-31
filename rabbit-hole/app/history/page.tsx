import Link from 'next/link'
import { redirect } from 'next/navigation'
import { SessionList } from '@/components/history/SessionList'
import { getUserSessions } from '@/lib/db/sessions'
import { createServerClient } from '@/lib/supabase/server'

export default async function HistoryPage() {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const sessions = await getUserSessions(user.id)

  return (
    <main className="min-h-dvh bg-black px-6 py-10 text-white">
      <div className="mx-auto w-full max-w-[640px]">
        <div className="mb-6 flex items-center justify-between">
          <h1
            className="text-2xl text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            past holes
          </h1>
          <Link
            href="/"
            className="text-xs text-neutral-400 underline-offset-4 hover:text-neutral-200 hover:underline"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            back to surface
          </Link>
        </div>
        <SessionList sessions={sessions} />
      </div>
    </main>
  )
}

