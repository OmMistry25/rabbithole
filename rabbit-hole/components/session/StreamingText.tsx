'use client'

export type StreamingTextProps = {
  text: string
  isStreaming: boolean
}

export function StreamingText({ text, isStreaming }: StreamingTextProps) {
  return (
    <p
      className="whitespace-pre-wrap text-left text-xl font-normal leading-snug tracking-tight text-[var(--mode-accent)]"
      style={{ fontFamily: 'var(--font-display)' }}
    >
      {text}
      {isStreaming ? (
        <span className="animate-stream-cursor ml-px inline-block align-baseline">
          ▋
        </span>
      ) : null}
    </p>
  )
}
