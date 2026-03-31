'use client'

import type { SessionRow } from '@/lib/db/sessions'
import { SessionCard } from '@/components/history/SessionCard'

export type SessionListProps = {
  sessions: SessionRow[]
}

export function SessionList({ sessions }: SessionListProps) {
  if (!sessions.length) {
    return (
      <p
        className="text-sm text-white/55"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        no rabbit holes yet
      </p>
    )
  }

  return (
    <div className="flex w-full flex-col">
      {sessions.map((session) => (
        <SessionCard key={session.id} session={session} />
      ))}
    </div>
  )
}

