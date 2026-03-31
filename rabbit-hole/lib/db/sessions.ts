import type { Mode } from '@/types'
import { createServerClient } from '@/lib/supabase/server'

type CreateSessionInput = {
  userId: string
  mode: Mode
  rawInput: string
}

export async function createSession({
  userId,
  mode,
  rawInput,
}: CreateSessionInput) {
  const supabase = await createServerClient()

  const { data, error } = await supabase
    .from('sessions')
    .insert({
      user_id: userId,
      mode,
      raw_input: rawInput,
      depth: 0,
    })
    .select('id')
    .single()

  if (error) {
    throw new Error(`Failed to create session: ${error.message}`)
  }

  return data.id as string
}

export async function closeSession(sessionId: string) {
  const supabase = await createServerClient()

  const { error } = await supabase
    .from('sessions')
    .update({
      ended_at: new Date().toISOString(),
    })
    .eq('id', sessionId)

  if (error) {
    throw new Error(`Failed to close session: ${error.message}`)
  }
}

export type SessionRow = {
  id: string
  user_id: string
  mode: Mode
  raw_input: string
  depth: number
  started_at: string
  ended_at: string | null
}

export async function getUserSessions(userId: string): Promise<
  SessionRow[]
> {
  const supabase = await createServerClient()

  const { data, error } = await supabase
    .from('sessions')
    .select('id,user_id,mode,raw_input,depth,started_at,ended_at')
    .eq('user_id', userId)
    .order('started_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to fetch sessions: ${error.message}`)
  }

  return (data ?? []) as SessionRow[]
}
