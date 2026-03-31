'use client'

import { useState } from 'react'
import { TextInput } from '@/components/entry/TextInput'

export type InputOrbProps = {
  onSubmit: (value: string) => void
}

export function InputOrb({ onSubmit }: InputOrbProps) {
  const [hasTyped, setHasTyped] = useState(false)

  return (
    <div className="flex w-full justify-center">
      <div
        className={`relative w-full max-w-2xl rounded-[999px] px-8 py-10 ${!hasTyped ? 'animate-orb-pulse' : ''}`}
        style={{
          background:
            'radial-gradient(ellipse 85% 70% at 50% 50%, rgba(255,255,255,0.05), transparent 68%)',
        }}
      >
        <TextInput
          onSubmit={onSubmit}
          onValueChange={(v) => setHasTyped(v.length > 0)}
        />
      </div>
    </div>
  )
}
