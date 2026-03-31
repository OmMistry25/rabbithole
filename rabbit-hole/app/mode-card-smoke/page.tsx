'use client'

import { ModeCard } from '@/components/mode-select/ModeCard'
import type { Mode } from '@/types'

const MODES: Mode[] = ['spiral', 'web', 'socratic', 'mirror', 'friction']

export default function ModeCardSmokePage() {
  return (
    <main className="min-h-screen bg-black px-6 py-12 text-white">
      <div className="mx-auto flex max-w-6xl flex-row flex-wrap items-start gap-4">
        {MODES.map((mode) => (
          <ModeCard
            key={mode}
            mode={mode}
            onClick={() => console.log(mode)}
          />
        ))}
      </div>
    </main>
  )
}
