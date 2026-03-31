import { NextResponse } from 'next/server'
import { createSession } from '@/lib/db/sessions'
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
    rawInput: 'smoke test session',
  })

  return NextResponse.json({
    ok: true,
    sessionId,
  })
}
