'use client'

import type { Mode } from '@/types'

const MODE_TITLE: Record<Mode, string> = {
  spiral: 'Spiral',
  web: 'Web',
  socratic: 'Socratic',
  mirror: 'Mirror',
  friction: 'Friction',
}

const MODE_METAPHOR: Record<Mode, string> = {
  spiral: 'Drilling deeper',
  web: 'Spider silk',
  socratic: 'A wise guide',
  mirror: 'Reflection pool',
  friction: "Devil's advocate",
}

export type ModeCardProps = {
  mode: Mode
  onClick: () => void
  disabled?: boolean
}

export function ModeCard({ mode, onClick, disabled = false }: ModeCardProps) {
  return (
    <button
      type="button"
      data-mode={mode}
      disabled={disabled}
      onClick={onClick}
      className="group w-full min-w-[140px] border-l-[3px] border-l-transparent bg-transparent py-3 pl-4 pr-2 text-left transition-[border-color] duration-300 ease-out hover:border-l-[var(--mode-accent)] disabled:cursor-wait disabled:opacity-60"
    >
      <span
        className="block text-3xl font-normal tracking-tight text-white"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {MODE_TITLE[mode]}
      </span>
      <span
        className="mt-1 block text-sm leading-snug text-neutral-500 transition-colors group-hover:text-neutral-400"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        {MODE_METAPHOR[mode]}
      </span>
    </button>
  )
}
