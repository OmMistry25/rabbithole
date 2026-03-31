export type Mode = 'spiral' | 'web' | 'socratic' | 'mirror' | 'friction'

export type AppStatus =
  | 'idle'
  | 'input'
  | 'mode-select'
  | 'descending'
  | 'surface'

export type InputMode = 'text' | 'voice'

export interface Exchange {
  id: string
  sessionId: string
  depth: number
  userInput: string
  claudeResponse: string
  timestamp: number
}

export interface Session {
  id: string
  userId: string
  mode: Mode
  rawInput: string
  depth: number
  startedAt: string
  endedAt: string | null
}
