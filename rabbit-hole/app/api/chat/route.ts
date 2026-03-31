import { NextResponse } from 'next/server'
import { anthropic } from '@/lib/claude/client'
import { getSystemPrompt } from '@/lib/claude/prompts'
import { saveExchange } from '@/lib/db/exchanges'
import { createServerClient } from '@/lib/supabase/server'
import type { Mode } from '@/types'

type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

type ChatBody = {
  messages: ChatMessage[]
  mode: Mode
  sessionId: string
}

const GLOBAL_STYLE_GUARDRAIL = `
Use plain language and keep it concise.
Avoid jargon, buzzwords, and abstract framing unless user used them first.
Do not use preambles, disclaimers, or long summaries.
Prefer concrete wording and actionable next-step thinking.
Keep output to one short block, not multiple paragraphs.
Write in a natural conversational tone, like a smart teammate.
Do not use markdown, bold, headings, lists, or labels like "Underneath:".
Do not use therapy or coaching language unless user explicitly asks for it.
`

export async function POST(request: Request) {
  try {
    const supabase = await createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { messages, mode, sessionId } = (await request.json()) as ChatBody
    void sessionId

    if (!messages?.length || !mode) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }

    const stream = anthropic.messages.stream({
      model: 'claude-sonnet-4-5',
      max_tokens: 160,
      system: `${GLOBAL_STYLE_GUARDRAIL}\n${getSystemPrompt(mode)}`,
      messages,
    })

    const lastUserMessage = [...messages]
      .reverse()
      .find((message) => message.role === 'user')?.content
    const depth = messages.filter((message) => message.role === 'user').length
    let fullResponse = ''

    const readable = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (
              chunk.type === 'content_block_delta' &&
              chunk.delta.type === 'text_delta'
            ) {
              const token = chunk.delta.text
              fullResponse += token
              controller.enqueue(new TextEncoder().encode(token))
            }
          }

          if (sessionId && lastUserMessage && fullResponse) {
            await saveExchange({
              sessionId,
              userId: user.id,
              depth,
              userInput: lastUserMessage,
              claudeResponse: fullResponse,
            })
          }
        } catch (streamError) {
          console.error('Streaming chat failed:', streamError)
        } finally {
          controller.close()
        }
      },
    })

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to generate response'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
