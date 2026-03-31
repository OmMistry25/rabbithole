import { NextResponse } from 'next/server'
import { createSession } from '@/lib/db/sessions'
import { createServerClient } from '@/lib/supabase/server'
import type { Mode } from '@/types'

type CreateSessionBody = {
  mode: Mode
  rawInput: string
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { mode, rawInput } = (await request.json()) as CreateSessionBody
    if (!mode || !rawInput?.trim()) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }

    const sessionId = await createSession({
      userId: user.id,
      mode,
      rawInput: rawInput.trim(),
    })

    return NextResponse.json({ sessionId })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to create session'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
