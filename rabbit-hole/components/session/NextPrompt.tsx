'use client'

import { useState } from 'react'
import { ExitSurface } from '@/components/session/ExitSurface'

export type NextPromptProps = {
  onSubmitNext: (text: string) => void
}

export function NextPrompt({ onSubmitNext }: NextPromptProps) {
  const [text, setText] = useState('')

  return (
    <div className="mt-10">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const next = text.trim()
          if (!next) return
          onSubmitNext(next)
          setText('')
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="go deeper"
          className="w-full bg-transparent text-center text-lg text-neutral-500 placeholder:text-neutral-600 outline-none focus:underline focus:underline-offset-4"
          style={{ fontFamily: 'var(--font-body)' }}
        />
      </form>
      <ExitSurface />
    </div>
  )
}

