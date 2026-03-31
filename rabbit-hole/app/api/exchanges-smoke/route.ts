import { NextResponse } from 'next/server'
import { saveExchange } from '@/lib/db/exchanges'
import { createServerClient } from '@/lib/supabase/server'

export async function POST() {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: sessionRow, error: sessionError } = await supabase
    .from('sessions')
    .insert({
      user_id: user.id,
      mode: 'spiral',
      raw_input: 'smoke test topic',
      depth: 0,
    })
    .select('id')
    .single()

  if (sessionError) {
    return NextResponse.json(
      { error: `Failed to create smoke test session: ${sessionError.message}` },
      { status: 500 },
    )
  }

  const exchangeId = await saveExchange({
    sessionId: sessionRow.id as string,
    userId: user.id,
    depth: 1,
    userInput: 'smoke test input',
    claudeResponse: 'smoke test response',
  })

  return NextResponse.json({
    ok: true,
    sessionId: sessionRow.id,
    exchangeId,
  })
}
