'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useRabbitHole } from '@/store/useRabbitHole'

const FADE_MS = 1500

export function ExitSurface() {
  const sessionId = useRabbitHole((s) => s.sessionId)
  const reset = useRabbitHole((s) => s.reset)
  const [phase, setPhase] = useState<'idle' | 'fading'>('idle')

  async function handleComeUp() {
    if (phase !== 'idle') return
    if (!sessionId) {
      reset()
      return
    }

    // 1) Close session in DB
    try {
      const res = await fetch(`/api/sessions/${sessionId}`, { method: 'PATCH' })
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as
          | { error?: string }
          | null
        console.error('Failed to close session', payload?.error ?? res.status)
      }
    } catch (err) {
      console.error('Failed to close session', err)
      // Non-blocking: we still transition the UI back to the surface.
    }

    // 2) Slow fade to black overlay
    setPhase('fading')

    // 4) After animation, return to surface
    window.setTimeout(() => {
      reset()
    }, FADE_MS)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void handleComeUp()}
        disabled={phase !== 'idle'}
        className="mt-3 w-full bg-transparent text-left text-sm text-neutral-500 underline-offset-4 hover:text-neutral-300 hover:underline disabled:opacity-60"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        come up
      </button>

      <motion.div
        aria-hidden
        className="fixed inset-0 z-50 bg-black"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === 'fading' ? 1 : 0 }}
        transition={{ duration: FADE_MS / 1000, ease: [0.16, 1, 0.3, 1] }}
        style={{ pointerEvents: 'none' }}
      >
        {phase === 'fading' ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="flex h-full items-center justify-center"
          >
            <p
              className="text-center text-lg text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              back to the surface
            </p>
          </motion.div>
        ) : null}
      </motion.div>
    </>
  )
}

