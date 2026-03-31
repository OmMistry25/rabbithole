'use client'

import { motion } from 'framer-motion'

export type DepthMeterProps = {
  depth: number
}

export function DepthMeter({ depth }: DepthMeterProps) {
  const fill = Math.min(Math.max(depth / 10, 0), 1)

  return (
    <div
      className="pointer-events-none fixed inset-y-0 right-0 z-20 flex w-2 justify-center py-6"
      aria-hidden
    >
      <div className="relative h-full w-px rounded-full bg-white/10">
        <motion.div
          className="absolute left-0 top-0 w-full rounded-full bg-[var(--mode-accent)]"
          initial={false}
          animate={{ scaleY: fill }}
          transition={{ type: 'spring', stiffness: 180, damping: 26 }}
          style={{
            height: '100%',
            transformOrigin: 'top',
          }}
        />
      </div>
    </div>
  )
}
