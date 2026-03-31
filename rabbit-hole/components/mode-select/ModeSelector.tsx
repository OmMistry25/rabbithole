'use client'

import { motion } from 'framer-motion'
import { ModeCard } from '@/components/mode-select/ModeCard'
import type { Mode } from '@/types'

const MODES: Mode[] = ['spiral', 'web', 'socratic', 'mirror', 'friction']

const list = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0 },
  },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  },
}

export type ModeSelectorProps = {
  onSelect: (mode: Mode) => void
  disabled?: boolean
}

export function ModeSelector({ onSelect, disabled = false }: ModeSelectorProps) {
  return (
    <motion.div
      className="flex w-full max-w-md flex-col gap-0"
      variants={list}
      initial="hidden"
      animate="show"
    >
      {MODES.map((mode) => (
        <motion.div key={mode} variants={item}>
          <ModeCard
            mode={mode}
            disabled={disabled}
            onClick={() => onSelect(mode)}
          />
        </motion.div>
      ))}
    </motion.div>
  )
}
