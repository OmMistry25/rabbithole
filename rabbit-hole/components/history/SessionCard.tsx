'use client'

import Link from 'next/link'
import type { SessionRow } from '@/lib/db/sessions'

export type SessionCardProps = {
  session: SessionRow
}

export function SessionCard({ session }: SessionCardProps) {
  const startedAt = new Date(session.started_at)
  const formattedDate = Number.isNaN(startedAt.getTime())
    ? session.started_at
    : startedAt.toLocaleDateString()

  return (
    <Link
      href={`/session/${session.id}`}
      className="block border-b border-white/10 py-5 transition-colors hover:bg-white/[0.02]"
    >
      <p
        className="mb-2 text-xl text-white"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {session.raw_input}
      </p>
      <p
        className="mb-2 text-sm text-white/55"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        {session.mode}
      </p>
      <p
        className="text-[11px] uppercase tracking-wide text-white/55"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        depth {session.depth}
      </p>
      <p
        className="mt-1 text-[11px] text-white/50"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        {formattedDate}
      </p>
    </Link>
  )
}

