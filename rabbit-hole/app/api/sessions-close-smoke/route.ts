import { NextResponse } from 'next/server'
import { closeSession, createSession } from '@/lib/db/sessions'
import { createServerClient } from '@/lib/supabase/server'

export async function POST() {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const sessionId = await createSession({
    userId: user.id,
    mode: 'spiral',
    rawInput: 'close-session smoke test',
  })

  await closeSession(sessionId)

  const { data, error } = await supabase
    .from('sessions')
    .select('ended_at')
    .eq('id', sessionId)
    .single()

  if (error) {
    return NextResponse.json(
      { error: `Failed to fetch closed session: ${error.message}` },
      { status: 500 },
    )
  }

  return NextResponse.json({
    ok: true,
    sessionId,
    endedAt: data.ended_at,
  })
}
