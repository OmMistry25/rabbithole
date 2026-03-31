'use client'

import { useMemo, useState } from 'react'
import { nanoid } from 'nanoid'
import { DepthLayer } from '@/components/session/DepthLayer'
import { DepthMeter } from '@/components/session/DepthMeter'
import { NextPrompt } from '@/components/session/NextPrompt'
import { StreamingText } from '@/components/session/StreamingText'
import { useStreamingChat } from '@/hooks/useStreamingChat'
import type { Exchange, Mode } from '@/types'

type SessionReplayProps = {
  sessionId: string
  mode: Mode
  initialThread: Exchange[]
}

export function SessionReplay({
  sessionId,
  mode,
  initialThread,
}: SessionReplayProps) {
  const [thread, setThread] = useState<Exchange[]>(initialThread)
  const [pendingUserInput, setPendingUserInput] = useState<string | null>(null)

  const { sendMessage, streamBuffer, isStreaming, error, resetStream } =
    useStreamingChat()

  const depth = useMemo(
    () => (thread.length ? thread[thread.length - 1].depth : 0),
    [thread],
  )

  async function handleSubmit(nextText?: string) {
    const userText = (nextText ?? '').trim()
    if (!userText || isStreaming) return

    const messages = thread.flatMap((ex) => [
      { role: 'user' as const, content: ex.userInput },
      { role: 'assistant' as const, content: ex.claudeResponse },
    ])
    messages.push({ role: 'user', content: userText })

    setPendingUserInput(userText)
    const fullResponse = await sendMessage(messages, mode, sessionId)
    if (!fullResponse) {
      setPendingUserInput(null)
      return
    }

    setThread((prev) => [
      ...prev,
      {
        id: nanoid(),
        sessionId,
        depth: prev.length + 1,
        userInput: userText,
        claudeResponse: fullResponse,
        timestamp: Date.now(),
      },
    ])
    setPendingUserInput(null)
    resetStream()
  }

  const liveDepth = thread.length + 1

  return (
    <>
      <DepthMeter depth={depth} />

      {error ? (
        <p
          className="mb-6 text-center text-sm text-red-400/90"
          style={{ fontFamily: 'var(--font-body)' }}
        >
          {error}
        </p>
      ) : null}

      {thread.map((exchange) => (
        <DepthLayer key={exchange.id} exchange={exchange} />
      ))}

      {isStreaming || streamBuffer ? (
        <div className="relative mb-14 pt-5">
          <span
            className="absolute left-0 top-0 text-[10px] tracking-wide text-white/25"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            {liveDepth}
          </span>
          <p
            className="mb-4 text-right text-xs leading-relaxed text-white/45"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            {pendingUserInput}
          </p>
          <StreamingText text={streamBuffer} isStreaming={isStreaming} />
        </div>
      ) : null}

      {!isStreaming && !streamBuffer ? (
        <NextPrompt
          onSubmitNext={(value) => {
            void handleSubmit(value)
          }}
        />
      ) : null}
    </>
  )
}

