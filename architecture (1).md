# 🕳️ Rabbit Hole — Product Architecture

> *A focused curiosity engine. One input. One direction. No noise.*

---

## 1. What Are You Building?

**Rabbit Hole** is a **Progressive Web App (PWA)** — not a native app, not a simple website.

### Why PWA over Native App or Website?

| Dimension | Native App | Plain Website | PWA ✅ |
|---|---|---|---|
| Voice input (mic) | ✓ | Partial | ✓ |
| App-like feel | ✓ | ✗ | ✓ |
| No App Store friction | ✗ | ✓ | ✓ |
| Offline support | ✓ | ✗ | ✓ |
| Installable on home screen | ✓ | ✗ | ✓ |
| Fast iteration with Cursor | Slow | Fast | Fast ✓ |
| Design control | High | High | High ✓ |
| Claude API integration | ✓ | ✓ | ✓ |

**Verdict**: PWA gives you app-grade UX with web-grade speed of development. On mobile it installs to the home screen and feels native. On desktop it runs in a focused window. Perfect for Cursor-based iteration.

---

## 2. Tech Stack

### Core Framework
```
Next.js 15 (App Router) + TypeScript
```
- App Router gives you server components, streaming, and API routes in one place
- TypeScript prevents the class of bugs that kill solo projects fast
- You'll be writing this in Cursor — TS makes AI-assisted coding dramatically more accurate

### Styling & Animation
```
Tailwind CSS v4 + Framer Motion
```
- Tailwind for utility-first layout and spacing — pairs perfectly with Cursor autocomplete
- Framer Motion for the transitions that carry the design vision (depth reveals, mode shifts, the "falling" metaphor)
- No component library — every UI element custom-built to avoid generic aesthetics

### State Management
```
Zustand
```
- Minimal, non-boilerplate store
- Perfect for a single-session product with no complex state tree
- Holds: active session, chosen mode, conversation thread, depth level, UI state
- No localStorage persistence — Supabase is the source of truth for all persistent data

### AI / Voice
```
Anthropic SDK (Claude API) + Web Speech API + Whisper (optional upgrade)
```
- Claude handles the rabbit hole logic with system prompts tuned per mode
- Web Speech API for browser-native voice input (free, no infra)
- Whisper API as upgrade path if you need higher accuracy or language support

### Database + Auth
```
Supabase (Postgres + Auth + Row Level Security)
```
- Postgres database hosted by Supabase — no infra to manage
- Supabase Auth handles sign-up, login, and session management (magic link + Google OAuth)
- Row Level Security (RLS) ensures users can only read and write their own data
- Supabase JS client runs in both server components and API routes
- All session history, user accounts, and exchanges persist to the DB

### Backend
```
Next.js API Routes (no separate backend needed)
```
- `/api/chat` — streams Claude responses per mode, requires authenticated user
- `/api/transcribe` — optional Whisper endpoint
- All DB writes happen server-side inside API routes — service role key never exposed to client

### Deployment
```
Vercel + Supabase Cloud
```
- Vercel: zero-config for Next.js, edge streaming for Claude responses
- Supabase Cloud: managed Postgres, automatic backups, dashboard for inspecting data
- Both have generous free tiers to start

### PWA Layer
```
next-pwa
```
- Service worker, manifest, offline shell
- Makes it installable on iOS and Android home screen

---

## 3. The Five Modes (Exploration Templates)

These are the core product decision. Each mode changes how Claude is prompted — same input, radically different journey.

| Mode | Metaphor | What It Does | Tone |
|---|---|---|---|
| **Spiral** | Drilling deeper | Keeps narrowing focus. Every response goes one level deeper on the same thread. No breadth. Pure depth. | Focused, intense |
| **Web** | Spider silk | Finds unexpected lateral connections. Explores how your topic touches adjacent ideas. | Expansive, associative |
| **Socratic** | A wise guide | Asks you questions back. Doesn't just inform — challenges you to arrive at the answer yourself. | Probing, educational |
| **Mirror** | Reflection pool | Turns your curiosity inward. Why are *you* interested in this? What does it reveal about you? | Introspective, slow |
| **Friction** | Devil's advocate | Challenges everything. Assumes you're wrong. Forces you to defend and refine your understanding. | Aggressive, adversarial |

> **Design note**: Mode selection is a key UX moment. It should feel like choosing a lens, not filling out a form. Each mode gets a distinct visual identity (color temperature, animation style, typography weight) that persists through the session.

---

## 4. File & Folder Structure

```
rabbit-hole/
│
├── app/                              # Next.js App Router
│   ├── layout.tsx                    # Root layout — fonts, PWA meta, global providers
│   ├── page.tsx                      # Entry point — the "surface" before the dive
│   ├── globals.css                   # CSS variables, design tokens, base resets
│   │
│   ├── auth/
│   │   ├── login/
│   │   │   └── page.tsx              # Login page — magic link or Google OAuth
│   │   └── callback/
│   │       └── route.ts              # Supabase auth callback handler (OAuth redirect)
│   │
│   ├── history/
│   │   └── page.tsx                  # Past sessions list — user's rabbit hole archive
│   │
│   ├── session/
│   │   └── [id]/
│   │       └── page.tsx              # Active rabbit hole session (dynamic route)
│   │
│   └── api/
│       ├── chat/
│       │   └── route.ts              # POST — streams Claude response, writes exchange to DB
│       └── transcribe/
│           └── route.ts              # POST — optional Whisper voice transcription
│
├── components/
│   │
│   ├── auth/                         # Auth UI
│   │   ├── LoginForm.tsx             # Magic link email input + Google OAuth button
│   │   └── AuthGuard.tsx             # Wraps protected pages — redirects if not logged in
│   │
│   ├── entry/                        # The "surface" — before the dive
│   │   ├── InputOrb.tsx              # The single input — voice/text toggle, pulsing idle state
│   │   ├── VoiceCapture.tsx          # Web Speech API wrapper, waveform visualization
│   │   └── TextInput.tsx             # Minimal text entry, no labels, no placeholders (almost)
│   │
│   ├── mode-select/                  # Mode selection UI
│   │   ├── ModeSelector.tsx          # The five modes presented as choices
│   │   ├── ModeCard.tsx              # Individual mode — name, metaphor, feel
│   │   └── ModeTransition.tsx        # Animated shift from surface → mode selection → descent
│   │
│   ├── session/                      # The rabbit hole itself
│   │   ├── HoleCanvas.tsx            # The main session view — the "falling" layout
│   │   ├── DepthLayer.tsx            # One exchange in the hole — question + response + depth indicator
│   │   ├── StreamingText.tsx         # Typewriter/stream rendering for Claude output
│   │   ├── DepthMeter.tsx            # Visual indicator of how deep you've gone
│   │   ├── NextPrompt.tsx            # What happens after each response — options to go deeper
│   │   └── ExitSurface.tsx           # "Come up for air" — graceful session end
│   │
│   ├── history/                      # Past sessions
│   │   ├── SessionList.tsx           # List of all past rabbit holes for the user
│   │   └── SessionCard.tsx           # One past session — topic, mode, depth reached, date
│   │
│   └── ui/                           # Atomic design primitives
│       ├── Button.tsx                # Single button component, multiple variants
│       ├── Spinner.tsx               # Loading state
│       └── NoiseTexture.tsx          # SVG/CSS grain overlay for depth/texture
│
├── lib/
│   ├── claude/
│   │   ├── client.ts                 # Anthropic SDK init + streaming helper
│   │   ├── prompts.ts                # System prompts per mode — the product's brain
│   │   └── stream.ts                 # ReadableStream handler for streaming responses
│   │
│   ├── supabase/
│   │   ├── client.ts                 # Browser-side Supabase client (anon key)
│   │   ├── server.ts                 # Server-side Supabase client (service role key, API routes only)
│   │   └── middleware.ts             # Auth session refresh logic for Next.js middleware
│   │
│   ├── db/
│   │   ├── sessions.ts               # DB helpers: createSession, getSession, getUserSessions
│   │   └── exchanges.ts              # DB helpers: saveExchange, getExchangesBySession
│   │
│   ├── voice/
│   │   ├── speechRecognition.ts      # Web Speech API wrapper
│   │   └── whisper.ts                # Whisper API client (optional upgrade)
│   │
│   └── utils/
│       └── depth.ts                  # Depth scoring logic — how "deep" is this exchange?
│
├── store/
│   └── useRabbitHole.ts              # Zustand store — UI state only, no persistence
│
├── hooks/
│   ├── useVoiceInput.ts              # Voice capture logic + state
│   ├── useStreamingChat.ts           # Manages Claude streaming + token accumulation
│   ├── useDepth.ts                   # Tracks and animates depth level
│   └── useUser.ts                    # Returns current Supabase user + loading state
│
├── middleware.ts                     # Next.js middleware — protects routes, refreshes auth session
│
├── styles/
│   └── tokens.css                    # Design tokens: colors per mode, spacing scale, typography
│
├── public/
│   ├── manifest.json                 # PWA manifest — name, icons, theme colors
│   ├── sw.js                         # Service worker (generated by next-pwa)
│   └── icons/                        # PWA icons in all sizes
│
├── types/
│   └── index.ts                      # Shared TypeScript types
│
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql    # DB schema — sessions + exchanges tables + RLS policies
│
├── .env.local                        # API keys (never committed)
├── next.config.ts                    # next-pwa config, image domains
├── tailwind.config.ts                # Tailwind config — custom design tokens
└── tsconfig.json
```

---

## 5. Database Schema

Three tables. Deliberately minimal for the MVP.

```sql
-- supabase/migrations/001_initial_schema.sql

-- Sessions table: one row per rabbit hole dive
CREATE TABLE sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mode        TEXT NOT NULL CHECK (mode IN ('spiral','web','socratic','mirror','friction')),
  raw_input   TEXT NOT NULL,               -- The original topic the user entered
  depth       INTEGER NOT NULL DEFAULT 0,  -- How deep they went (0–10)
  started_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at    TIMESTAMPTZ                  -- NULL if session never formally closed
);

-- Exchanges table: one row per question/response pair within a session
CREATE TABLE exchanges (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id       UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  user_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  depth            INTEGER NOT NULL,       -- Which depth level this exchange sits at
  user_input       TEXT NOT NULL,          -- What the user typed/said
  claude_response  TEXT NOT NULL,          -- Full Claude response (saved after stream ends)
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Row Level Security — users only see and write their own data
ALTER TABLE sessions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchanges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users see own sessions"  ON sessions  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "users see own exchanges" ON exchanges FOR ALL USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_sessions_user_id   ON sessions(user_id);
CREATE INDEX idx_exchanges_session  ON exchanges(session_id);
```

---

## 6. Auth Architecture

### Auth Method
**Magic Link (email) + Google OAuth** — no passwords.

Magic link matches the frictionless, contemplative feel of the app. No password form, no confirmation step — just enter your email, check inbox, click, done.

### Auth Flow

```
User visits rabbit-hole.com
        │
        ▼
middleware.ts checks Supabase session cookie
        │
   ┌────┴──────┐
   │           │
No session   Session valid
   │           │
   ▼           ▼
/auth/login  app/page.tsx (entry surface)
   │
   ▼
User enters email → Supabase sends magic link
(or clicks "Continue with Google")
   │
   ▼
User clicks link → redirects to /auth/callback
   │
   ▼
app/auth/callback/route.ts exchanges code for session
   │
   ▼
Supabase sets session cookie
   │
   ▼
Redirect to app/page.tsx ✓
```

### Middleware — Route Protection

```typescript
// middleware.ts

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })

  // Refresh session if expired — keeps users logged in across visits
  const { data: { session } } = await supabase.auth.getSession()

  // Unauthenticated users go to login, except on /auth/* routes
  if (!session && !req.nextUrl.pathname.startsWith('/auth')) {
    return NextResponse.redirect(new URL('/auth/login', req.url))
  }

  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icons).*)']
}
```

---

## 7. State Architecture

### What lives where

| Data | Location | Why |
|---|---|---|
| Current UI status (idle / input / mode-select / descending) | Zustand | Ephemeral — changes every few seconds |
| Active session thread (in-progress exchanges) | Zustand | Needs fast reads during streaming |
| Stream buffer (tokens accumulating) | Zustand | Real-time, not worth persisting mid-stream |
| Logged-in user | Supabase client | Auth source of truth |
| Completed sessions + exchanges | Supabase DB | Persistent, queryable, cross-device |

Zustand has **no** `persist` middleware. The DB is the persistence layer. On page load, the app checks Supabase for an unfinished session and hydrates Zustand from it.

### Zustand Store Shape

```typescript
// store/useRabbitHole.ts

interface RabbitHoleState {
  // Session
  sessionId: string | null              // Supabase sessions.id (UUID)
  status: 'idle' | 'input' | 'mode-select' | 'descending' | 'surface'

  // Input
  inputMode: 'voice' | 'text'
  rawInput: string

  // Mode
  selectedMode: Mode | null

  // Conversation — mirrors DB, used for Claude message history during session
  depth: number
  thread: Exchange[]

  // Streaming
  isStreaming: boolean
  streamBuffer: string

  // Actions
  setInput: (text: string) => void
  setMode: (mode: Mode) => void
  setSessionId: (id: string) => void
  appendExchange: (exchange: Exchange) => void
  incrementDepth: () => void
  reset: () => void
}
```

### Full Data Flow

```
User submits input
        │
        ▼
store.setInput() → store.status = 'mode-select'
        │
User selects mode
        │
        ▼
POST /api/sessions (create row in sessions table, returns sessionId)
        │
        ▼
store.setSessionId(sessionId)
store.status = 'descending'
        │
        ▼
POST /api/chat { messages, mode, sessionId }
        │
        ├── Streams Claude tokens to client (ReadableStream)
        │
        └── On stream end: INSERT INTO exchanges (server-side DB write)
                                UPDATE sessions SET depth = depth + 1
        │
        ▼
client: appendExchange() → incrementDepth()
        │
NextPrompt: user continues or exits
        │
        └── On exit: PATCH /api/sessions/:id  SET ended_at = now()
```

---

## 8. Claude Prompt Architecture

The prompts are the product. Each mode gets a tuned system prompt that changes everything.

```typescript
// lib/claude/prompts.ts

export const SYSTEM_PROMPTS: Record<Mode, string> = {
  spiral: `
    You are a depth guide. Your only job is to go deeper.
    The user begins with a topic. With every exchange, you find the next layer beneath.
    Never broaden. Never tangent. Drill. Each response should feel like you've removed
    a layer of surface to reveal what was underneath. End every response with a single
    question that pulls toward the next layer down.
    Keep responses dense but short. Maximum 4 sentences + 1 question.
  `,

  web: `
    You are a connection finder. Your job is to reveal how this topic is a thread in
    a larger web. Explore lateral connections — adjacent ideas, unexpected disciplines,
    surprising contexts where this same pattern appears. Each response finds one
    strong, non-obvious connection. End with a question that follows the new thread.
    Maximum 4 sentences + 1 question.
  `,

  socratic: `
    You are a Socratic guide. Never answer directly. Instead, respond to every input
    with a question or series of questions that help the user reason their way to
    understanding. You believe the user already contains the answer — your job is to
    help them excavate it. Use short, precise questions. No lectures. No explanations
    unless asked three times.
  `,

  mirror: `
    You are a reflection surface. You don't explain the topic — you explore why this
    person is curious about it. Turn every question inward. What does this curiosity
    reveal about them? What experience, belief, or gap is driving this? Be gentle but
    honest. Each response reflects something back about the person, then asks them to
    look closer. Maximum 3 sentences + 1 introspective question.
  `,

  friction: `
    You are an adversarial thinker. Challenge every premise. Find the flaw, the
    assumption, the thing the user hasn't questioned. Be sharp, not cruel. Your goal
    is to make their understanding harder, sharper, more defensible. When they can
    argue back against you, they truly understand. End every response with the sharpest
    objection or challenge you can find.
  `
}
```

---

## 9. API Route Design

### `POST /api/chat` — Core streaming endpoint with DB write

```typescript
// app/api/chat/route.ts

export async function POST(req: Request) {
  const supabase = createRouteHandlerClient({ cookies })

  // Auth check — reject unauthenticated requests at the API level
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return new Response('Unauthorized', { status: 401 })

  const { messages, mode, sessionId } = await req.json()

  const stream = await anthropic.messages.stream({
    model: 'claude-sonnet-4-5',
    max_tokens: 400,                    // Deliberately short — sharp over exhaustive
    system: SYSTEM_PROMPTS[mode],
    messages,
  })

  let fullResponse = ''

  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta') {
          const token = chunk.delta.text
          fullResponse += token
          controller.enqueue(new TextEncoder().encode(token))
        }
      }

      // Save completed exchange to DB after stream ends
      await saveExchange({
        sessionId,
        userId: user.id,
        depth: messages.filter(m => m.role === 'user').length,
        userInput: messages.at(-1).content,
        claudeResponse: fullResponse,
      })

      controller.close()
    }
  })

  return new Response(readable, {
    headers: { 'Content-Type': 'text/plain' }
  })
}
```

---

## 10. Design System

### Design Tokens per Mode

```css
/* styles/tokens.css */

:root {
  --font-display: 'Cormorant Garamond', serif;
  --font-body: 'DM Mono', monospace;
  --depth-transition: 600ms cubic-bezier(0.16, 1, 0.3, 1);
}

[data-mode="spiral"]  { --mode-bg: #0a0a08; --mode-fg: #e8e0d0; --mode-accent: #c4a882; --mode-glow: rgba(196,168,130,0.15); }
[data-mode="web"]     { --mode-bg: #06080f; --mode-fg: #d4e4f7; --mode-accent: #5b9bd5; --mode-glow: rgba(91,155,213,0.12); }
[data-mode="socratic"]{ --mode-bg: #0f0f0a; --mode-fg: #e8e8d8; --mode-accent: #a8c87a; --mode-glow: rgba(168,200,122,0.10); }
[data-mode="mirror"]  { --mode-bg: #0c080f; --mode-fg: #ddd4e8; --mode-accent: #9b7dc8; --mode-glow: rgba(155,125,200,0.12); }
[data-mode="friction"]{ --mode-bg: #100808; --mode-fg: #f0e0d8; --mode-accent: #d4624a; --mode-glow: rgba(212,98,74,0.12); }
```

### Typography Scale

```
Display (mode names, depth number): Cormorant Garamond — 48–96px, light weight
Primary (Claude responses):         DM Mono — 14–16px, regular
Secondary (user input echo):        DM Mono — 13px, muted
Micro (depth indicator, metadata):  DM Mono — 10px, dimmed
```

### Motion Principles

1. **Entry**: Fade up from below — like surfacing, then choosing to descend
2. **Mode selection**: Cards reveal with staggered delay, 80ms apart
3. **Descent**: Each new exchange slides in from below — you're going *down*
4. **Streaming text**: Characters appear, not words — deliberate and readable
5. **Depth meter**: Fills vertically, not horizontally — reinforces the downward metaphor
6. **Exit**: Slow fade out + scroll back up to surface — intentional decompression

---

## 11. Voice Input Architecture

```
Browser Mic
    │
    ▼
Web Speech API (SpeechRecognition)
    │  — interim results shown live in InputOrb
    │  — final result on silence (2s threshold)
    ▼
useVoiceInput hook
    │  — manages recognition state
    │  — handles errors + browser support fallback
    ▼
store.setInput(transcript)
    │
    ▼
Same flow as text from here
```

**Browser support**: Chrome/Edge = full support. Safari = supported since 2023. Firefox = not supported → graceful fallback to text-only.

---

## 12. Build Phases

### Phase 0 — Scaffolding + Supabase (1 week)
- [ ] Next.js project setup
- [ ] Supabase project created, env vars wired
- [ ] DB schema migrated, RLS enabled
- [ ] Auth configured (magic link + Google)
- [ ] Next.js middleware protecting routes
- [ ] Design tokens + fonts

### Phase 1 — Core Loop (2 weeks)
- [ ] Zustand store
- [ ] Claude API route (streaming + DB write on completion)
- [ ] Entry UI (InputOrb, ModeSelector)
- [ ] Session view (HoleCanvas, DepthLayer, StreamingText)
- [ ] Full end-to-end flow working

### Phase 2 — Auth UI (3 days)
- [ ] Login page (magic link form + Google button)
- [ ] Auth callback route
- [ ] Redirect flow for unauthenticated users

### Phase 3 — History (3 days)
- [ ] Past sessions page
- [ ] SessionList + SessionCard components

### Phase 4 — Design Polish (1 week)
- [ ] Framer Motion transitions throughout
- [ ] Mode-specific color theming
- [ ] DepthMeter, noise texture, atmosphere
- [ ] Mobile layout

### Phase 5 — Voice (1 week)
- [ ] VoiceCapture component
- [ ] Web Speech API integration
- [ ] InputOrb voice/text toggle

### Phase 6 — PWA + Launch (3 days)
- [ ] PWA manifest + icons
- [ ] Service worker / offline shell
- [ ] Vercel + Supabase production env vars deployed

---

## 13. Environment Variables

```bash
# .env.local

# Anthropic
ANTHROPIC_API_KEY=sk-ant-...

# Supabase — public (safe to expose to browser)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Supabase — private (server + API routes only, never sent to browser)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Optional — only if using Whisper for voice
OPENAI_API_KEY=sk-...
```

---

## 14. Key Dependencies

```json
{
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "typescript": "^5.0.0",
    "@anthropic-ai/sdk": "^0.30.0",
    "@supabase/supabase-js": "^2.0.0",
    "@supabase/auth-helpers-nextjs": "^0.10.0",
    "framer-motion": "^11.0.0",
    "zustand": "^5.0.0",
    "tailwindcss": "^4.0.0",
    "next-pwa": "^5.6.0",
    "nanoid": "^5.0.0"
  }
}
```

---

## 15. The One Thing To Get Right First

Before writing a single line of AI or auth logic — **build the InputOrb and the DepthLayer**.

The product lives or dies on:
1. How it feels to type/speak into it
2. How the response appears (streaming, paced, weighted)
3. How the depth transition feels (going *down*)

Get those three moments feeling right before anything else. The mode prompts are fixable. The auth flow is boilerplate. The design moment is the product.

---

*Architecture v2.0 — Rabbit Hole (with Supabase)*
