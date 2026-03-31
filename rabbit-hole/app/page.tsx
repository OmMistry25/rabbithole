'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { InputOrb } from '@/components/entry/InputOrb'
import { ModeSelector } from '@/components/mode-select/ModeSelector'
import { HoleCanvas } from '@/components/session/HoleCanvas'
import type { Mode } from '@/types'
import { useRabbitHole } from '@/store/useRabbitHole'

const entryTransition = {
  duration: 0.4,
  ease: [0.16, 1, 0.3, 1] as const,
}

const surfaceMotion = {
  /* Avoid brief fully-transparent frames that can reveal the body default (white). */
  initial: { opacity: 0.01, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0.01, y: 20 },
  transition: entryTransition,
}

/* Fade-from-zero on the hole branch has been unreliable with AnimatePresence + React 19;
   keep full opacity and only slide slightly so the session view never “disappears”. */
const holeEnterMotion = {
  initial: { opacity: 1, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 12 },
  transition: entryTransition,
}

export default function Home() {
  const status = useRabbitHole((s) => s.status)
  const [isSelectingMode, setIsSelectingMode] = useState(false)
  const [modeSelectError, setModeSelectError] = useState<string | null>(null)

  async function handleModeSelect(mode: Mode) {
    if (isSelectingMode) return
    setModeSelectError(null)
    setIsSelectingMode(true)

    try {
      const { rawInput, setSessionId, setMode } = useRabbitHole.getState()
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, rawInput }),
      })
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as
          | { error?: string }
          | null
        throw new Error(payload?.error ?? `Could not create session (${res.status})`)
      }
      const { sessionId } = (await res.json()) as { sessionId: string }
      setSessionId(sessionId)
      setMode(mode)
    } catch (err) {
      setModeSelectError(err instanceof Error ? err.message : 'Could not select mode')
    } finally {
      setIsSelectingMode(false)
    }
  }

  return (
    <AnimatePresence mode="wait">
      {status === 'descending' ? (
        <motion.div
          key="descending"
          className="min-h-dvh w-full"
          initial={holeEnterMotion.initial}
          animate={holeEnterMotion.animate}
          exit={holeEnterMotion.exit}
          transition={holeEnterMotion.transition}
        >
          <HoleCanvas />
        </motion.div>
      ) : (
        <motion.main
          key="surface"
          className="flex h-screen min-h-0 flex-col bg-black text-white"
          initial={surfaceMotion.initial}
          animate={surfaceMotion.animate}
          exit={surfaceMotion.exit}
          transition={surfaceMotion.transition}
        >
          <div className="h-[10%] min-h-0 shrink-0" />

          <div className="flex h-[80%] min-h-0 shrink-0 flex-col items-center justify-center overflow-hidden px-6">
            <AnimatePresence mode="wait">
              {status === 'mode-select' ? (
                <motion.div
                  key="mode-select"
                  className="flex w-full max-w-md justify-center"
                  initial={surfaceMotion.initial}
                  animate={surfaceMotion.animate}
                  exit={surfaceMotion.exit}
                  transition={surfaceMotion.transition}
                >
                  <ModeSelector
                    disabled={isSelectingMode}
                    onSelect={(mode) => {
                      void handleModeSelect(mode).catch((err) => {
                        console.error(err)
                      })
                    }}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="entry"
                  className="flex w-full justify-center"
                  initial={surfaceMotion.initial}
                  animate={surfaceMotion.animate}
                  exit={surfaceMotion.exit}
                  transition={surfaceMotion.transition}
                >
                  <InputOrb
                    onSubmit={(value) => {
                      useRabbitHole.setState({
                        rawInput: value,
                        status: 'mode-select',
                      })
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
            {status === 'mode-select' && isSelectingMode ? (
              <p
                className="mt-4 text-xs text-neutral-400"
                style={{ fontFamily: 'var(--font-body)' }}
              >
                entering hole...
              </p>
            ) : null}
            {status === 'mode-select' && modeSelectError ? (
              <p
                className="mt-2 max-w-md text-center text-xs text-red-400/90"
                style={{ fontFamily: 'var(--font-body)' }}
              >
                {modeSelectError}
              </p>
            ) : null}
          </div>

          <div className="flex h-[10%] min-h-0 shrink-0 items-center justify-center">
            <Link
              href="/history"
              className="text-xs text-neutral-400 underline-offset-4 transition-colors hover:text-neutral-200 hover:underline"
              style={{ fontFamily: 'var(--font-body)' }}
            >
              past holes
            </Link>
          </div>
        </motion.main>
      )}
    </AnimatePresence>
  )
}
