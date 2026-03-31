'use client'

import { useCallback, useState } from 'react'
import type { Mode } from '@/types'

type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

export function useStreamingChat() {
  const [streamBuffer, setStreamBuffer] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function sendMessage(
    messages: ChatMessage[],
    mode: Mode,
    sessionId: string,
  ): Promise<string | null> {
    setError(null)
    setStreamBuffer('')
    setIsStreaming(true)
    let fullText = ''

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, mode, sessionId }),
      })

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { error?: string }
          | null
        throw new Error(payload?.error ?? `Request failed (${response.status})`)
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error('Streaming response is not available')
      }

      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const token = decoder.decode(value, { stream: true })
        fullText += token
        setStreamBuffer((prev) => prev + token)
      }
      return fullText
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Streaming failed')
      return null
    } finally {
      setIsStreaming(false)
    }
  }

  const resetStream = useCallback(() => {
    setStreamBuffer('')
  }, [])

  return { sendMessage, streamBuffer, isStreaming, error, resetStream }
}
