'use client'

import type { Exchange } from '@/types'

export type DepthLayerProps = {
  exchange: Exchange
}

export function DepthLayer({ exchange }: DepthLayerProps) {
  return (
    <article className="relative mb-14 pt-5">
      <span
        className="absolute left-0 top-0 text-[10px] tracking-wide text-white/25"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        {exchange.depth}
      </span>
      <p
        className="mb-4 text-right text-xs leading-relaxed text-white/45"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        {exchange.userInput}
      </p>
      <p
        className="text-left text-xl font-normal leading-snug tracking-tight text-[var(--mode-accent)]"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {exchange.claudeResponse}
      </p>
    </article>
  )
}
