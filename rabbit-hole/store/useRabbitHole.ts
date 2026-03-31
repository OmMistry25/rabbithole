import { create } from 'zustand'
import type { AppStatus, Exchange, InputMode, Mode } from '@/types'

export type RabbitHoleState = {
  sessionId: string | null
  status: AppStatus
  inputMode: InputMode
  rawInput: string
  selectedMode: Mode | null
  depth: number
  thread: Exchange[]
  isStreaming: boolean
  streamBuffer: string
  setInput: (text: string) => void
  setMode: (mode: Mode) => void
  setSessionId: (id: string) => void
  appendExchange: (exchange: Exchange) => void
  incrementDepth: () => void
  reset: () => void
}

const initialState: Omit<
  RabbitHoleState,
  | 'setInput'
  | 'setMode'
  | 'setSessionId'
  | 'appendExchange'
  | 'incrementDepth'
  | 'reset'
> = {
  sessionId: null,
  status: 'idle',
  inputMode: 'text',
  rawInput: '',
  selectedMode: null,
  depth: 0,
  thread: [],
  isStreaming: false,
  streamBuffer: '',
}

export const useRabbitHole = create<RabbitHoleState>((set) => ({
  ...initialState,
  setInput: (text: string) => {
    set({ rawInput: text })
  },
  setMode: (mode: Mode) => {
    set({
      selectedMode: mode,
      status: 'descending',
    })
  },
  setSessionId: (id: string) => {
    set({ sessionId: id })
  },
  appendExchange: (exchange: Exchange) => {
    set((state) => ({
      thread: [...state.thread, exchange],
      depth: exchange.depth,
    }))
  },
  incrementDepth: () => {},
  reset: () => {
    set(initialState)
  },
}))

if (
  typeof window !== 'undefined' &&
  process.env.NODE_ENV === 'development'
) {
  ;(window as Window & { __rabbitHole?: typeof useRabbitHole }).__rabbitHole =
    useRabbitHole
}
