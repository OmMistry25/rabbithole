import { createServerClient } from '@/lib/supabase/server'

type SaveExchangeInput = {
  sessionId: string
  userId: string
  depth: number
  userInput: string
  claudeResponse: string
}

export async function saveExchange({
  sessionId,
  userId,
  depth,
  userInput,
  claudeResponse,
}: SaveExchangeInput) {
  const supabase = await createServerClient()

  const { data, error } = await supabase
    .from('exchanges')
    .insert({
      session_id: sessionId,
      user_id: userId,
      depth,
      user_input: userInput,
      claude_response: claudeResponse,
    })
    .select('id')
    .single()

  if (error) {
    throw new Error(`Failed to save exchange: ${error.message}`)
  }

  return data.id as string
}
