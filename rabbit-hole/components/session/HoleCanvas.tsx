'use client'

import { nanoid } from 'nanoid'
import { useEffect, useRef, type ReactNode, type RefObject } from 'react'
import { DepthLayer } from '@/components/session/DepthLayer'
import { DepthMeter } from '@/components/session/DepthMeter'
import { NextPrompt } from '@/components/session/NextPrompt'
import { StreamingText } from '@/components/session/StreamingText'
import { useStreamingChat } from '@/hooks/useStreamingChat'
import { useRabbitHole } from '@/store/useRabbitHole'

const streamKickoffBySession = new Set<string>()

export type HoleCanvasProps = {
  children?: ReactNode
}

function HoleSessionBody({
  scrollContainerRef,
}: {
  scrollContainerRef: RefObject<HTMLDivElement | null>
}) {
  const sessionId = useRabbitHole((s) => s.sessionId)
  const selectedMode = useRabbitHole((s) => s.selectedMode)
  const rawInput = useRabbitHole((s) => s.rawInput)
  const thread = useRabbitHole((s) => s.thread)
  const depth = useRabbitHole((s) => s.depth)

  const { sendMessage, streamBuffer, isStreaming, error, resetStream } =
    useStreamingChat()

  const didCommitRef = useRef(false)

  async function handleNextPromptSubmit(nextUserMessage: string) {
    const { thread: currentThread, sessionId: sid } =
      useRabbitHole.getState()
    const mode = selectedMode

    if (!sid || !mode) return

    const historyMessages = currentThread.flatMap((ex) => [
      { role: 'user' as const, content: ex.userInput },
      { role: 'assistant' as const, content: ex.claudeResponse },
    ])

    // TASK 055: full thread history + the new message appended.
    const messages = [
      ...historyMessages,
      { role: 'user' as const, content: nextUserMessage.trim() },
    ]

    // Ensure the commit-to-store logic (which uses store.rawInput) saves
    // the correct user message for this turn.
    useRabbitHole.setState({ rawInput: nextUserMessage.trim() })

    await sendMessage(messages, mode, sid)
  }

  useEffect(() => {
    if (!sessionId || !selectedMode || !rawInput?.trim()) return
    if (streamKickoffBySession.has(sessionId)) return
    streamKickoffBySession.add(sessionId)
    void sendMessage(
      [{ role: 'user', content: rawInput.trim() }],
      selectedMode,
      sessionId,
    )
  }, [sessionId, selectedMode, rawInput, sendMessage])

  useEffect(() => {
    if (isStreaming) {
      didCommitRef.current = false
      return
    }
    if (!streamBuffer || didCommitRef.current) return
    const { appendExchange, sessionId: sid, rawInput: topic, thread: t } =
      useRabbitHole.getState()
    if (!sid || !topic.trim()) return
    didCommitRef.current = true
    appendExchange({
      id: nanoid(),
      sessionId: sid,
      depth: t.length + 1,
      userInput: topic,
      claudeResponse: streamBuffer,
      timestamp: Date.now(),
    })
    resetStream()
  }, [isStreaming, streamBuffer, resetStream])

  useEffect(() => {
    const el = scrollContainerRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [streamBuffer, scrollContainerRef])

  const showLiveTurn = isStreaming || streamBuffer.length > 0
  const liveDepth = thread.length + 1
  const showNextPrompt = !isStreaming && thread.length > 0 && streamBuffer.length === 0

  return (
    <>
      <DepthMeter depth={depth} />
      <div className="mx-auto min-h-full w-full max-w-[640px] px-4 py-8">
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

        {showLiveTurn ? (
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
              {rawInput}
            </p>
            <StreamingText text={streamBuffer} isStreaming={isStreaming} />
          </div>
        ) : null}

        {showNextPrompt ? (
          <NextPrompt
            onSubmitNext={(t) => {
              void handleNextPromptSubmit(t).catch((err) => {
                console.error(err)
              })
            }}
          />
        ) : null}
      </div>
    </>
  )
}

export function HoleCanvas({ children }: HoleCanvasProps) {
  const selectedMode = useRabbitHole((s) => s.selectedMode)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const mode = selectedMode ?? 'spiral'

  useEffect(() => {
    document.body.setAttribute('data-mode', mode)
    return () => {
      document.body.removeAttribute('data-mode')
    }
  }, [mode])

  return (
    <div
      ref={scrollContainerRef}
      data-mode={mode}
      className="relative min-h-dvh w-full overflow-y-auto bg-[var(--mode-bg)] text-[var(--mode-fg)] antialiased"
    >
      {children ?? <HoleSessionBody scrollContainerRef={scrollContainerRef} />}
    </div>
  )
}
