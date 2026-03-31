# 🕳️ Rabbit Hole — MVP Build Tasks

> Each task is a single concern. Complete one. Test it. Move to the next.
> Cursor instruction per task: *"Complete only this task. Do not anticipate the next one."*

---

## PHASE 0 — Project Scaffolding

---

### TASK 001 — Create Next.js project with TypeScript
**Start**: Empty directory  
**End**: `npm run dev` shows default Next.js page at `localhost:3000`  
**Command**:
```bash
npx create-next-app@latest rabbit-hole \
  --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*"
```
**Test**: Browser shows Next.js welcome page. No console errors.

---

### TASK 002 — Clean default boilerplate
**Start**: Fresh Next.js scaffold with default content  
**End**: `app/page.tsx` renders only `<main>` with the text `"rabbit hole"` centered on a black screen. All default CSS purged from `globals.css` except Tailwind directives.  
**Test**: `localhost:3000` shows black background, white text, nothing else.

---

### TASK 003 — Install core dependencies
**Start**: Clean project  
**End**: All packages installed with no peer dependency errors  
**Command**:
```bash
npm install @anthropic-ai/sdk framer-motion zustand nanoid
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs
npm install next-pwa
npm install --save-dev @types/node
```
**Test**: `npm run dev` still runs. `package.json` shows all packages present.

---

### TASK 004 — Set up environment variables
**Start**: No `.env.local`  
**End**: `.env.local` created with all five variables:
```bash
ANTHROPIC_API_KEY=sk-ant-...
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder
SUPABASE_SERVICE_ROLE_KEY=placeholder
OPENAI_API_KEY=placeholder
```
`.gitignore` confirmed to include `.env.local`.  
**Test**: `console.log(process.env.ANTHROPIC_API_KEY)` in a server component logs the value. Remove log after confirming.

---

### TASK 005 — Set up TypeScript types file
**Start**: No shared types  
**End**: `types/index.ts` created with:
```typescript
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
```
**Test**: No TypeScript errors when importing types in `app/page.tsx`.

---

### TASK 006 — Set up design tokens CSS file
**Start**: Default `globals.css` with only Tailwind directives  
**End**: `styles/tokens.css` created with all CSS variables from the architecture (root fonts, all 5 mode color sets). Imported in `app/globals.css`.  
**Test**: DevTools → Elements → `:root` shows CSS variables. Set `data-mode="spiral"` on `<body>` manually in DevTools — confirm `--mode-bg` changes value.

---

### TASK 007 — Configure custom fonts
**Start**: Default Next.js fonts  
**End**: `app/layout.tsx` loads `Cormorant_Garamond` (weights: 300, 400, 600) and `DM_Mono` (weights: 400, 500) via `next/font/google`. Both applied as CSS variables `--font-display` and `--font-body` on `<html>`.  
**Test**: DevTools → Computed Styles on `<html>` shows both font variables. Temporarily set `body { font-family: var(--font-display) }` — serif font renders.

---

## PHASE 1 — Supabase Setup

---

### TASK 008 — Create Supabase project
**Start**: No Supabase account or project  
**End**: Supabase project created at supabase.com. Real values for `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` copied from the Supabase dashboard into `.env.local`.  
**Test**: All three env vars have real values (not placeholders). `npm run dev` still starts without errors.

---

### TASK 009 — Create browser-side Supabase client
**Start**: Supabase installed but no client  
**End**: `lib/supabase/client.ts` created and exports a `createBrowserClient()` function using `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. This client is used in React components and hooks.
```typescript
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
export const createBrowserClient = () => createClientComponentClient()
```
**Test**: Import and call `createBrowserClient()` in `app/page.tsx`. No errors. Log the returned object — it should be a Supabase client instance.

---

### TASK 010 — Create server-side Supabase client
**Start**: Only browser client exists  
**End**: `lib/supabase/server.ts` created and exports `createServerClient()` for use inside Next.js API routes and server components. Uses `createRouteHandlerClient` from auth-helpers.  
**Test**: Import in a temporary API route that calls `supabase.auth.getUser()`. Returns `{ user: null }` (no user logged in yet). No errors.

---

### TASK 011 — Write DB schema migration file
**Start**: Empty Supabase project  
**End**: `supabase/migrations/001_initial_schema.sql` created with the full schema from the architecture doc: `sessions` table, `exchanges` table, RLS policies on both, and indexes. File is ready to run but not yet executed.  
**Test**: Open the file — SQL is valid and complete. Both tables defined, both RLS policies present, both indexes present.

---

### TASK 012 — Run DB migration in Supabase
**Start**: Schema file written but DB is empty  
**End**: Migration SQL executed in the Supabase dashboard SQL editor. Both `sessions` and `exchanges` tables exist in the database with the correct columns.  
**Test**: Supabase dashboard → Table Editor — both `sessions` and `exchanges` tables are visible with correct columns. RLS is shown as enabled on both.

---

### TASK 013 — Enable Supabase Auth providers
**Start**: Supabase Auth not configured  
**End**: In Supabase dashboard → Auth → Providers:
- Email (magic link) is enabled, "Confirm email" is turned OFF for frictionless onboarding
- Google OAuth is enabled with a Client ID and Secret from Google Cloud Console  

**Test**: Supabase dashboard → Auth → Providers — Email shows as enabled. Google shows as enabled with credentials filled in.

---

### TASK 014 — Create Next.js middleware for auth
**Start**: No route protection  
**End**: `middleware.ts` created at the project root. Refreshes the Supabase auth session on every request. Redirects unauthenticated users to `/auth/login` for all routes except `/auth/*`, `/_next/*`, and `/icons/*`.  
**Test**: Visit `localhost:3000` without being logged in — browser redirects to `localhost:3000/auth/login`. Visiting `/auth/login` directly does not redirect.

---

### TASK 015 — Create login page shell
**Start**: `/auth/login` redirects but shows a 404  
**End**: `app/auth/login/page.tsx` created and renders a centered page with the text `"sign in"` in display font on a black background. No form logic yet.  
**Test**: Visiting `localhost:3000/auth/login` shows the login page without redirecting. No 404.

---

### TASK 016 — Build `LoginForm` component — magic link
**Start**: Login page is a static shell  
**End**: `components/auth/LoginForm.tsx` renders:
- A single email `<input>` — no border, no label, large mono font, placeholder `"your email"`
- A submit button: `"send link"`
- On submit: calls `supabase.auth.signInWithOtp({ email })` and shows confirmation text `"check your inbox"`  

**Test**: Enter a real email address and submit. Check inbox — Supabase magic link email arrives. Clicking the link doesn't work yet (callback route not built), but the email sending works.

---

### TASK 017 — Build auth callback route
**Start**: Magic link click leads to a 404  
**End**: `app/auth/callback/route.ts` created. Exchanges the auth code from the URL for a Supabase session, then redirects to `/`.  
**Test**: Click the magic link from the inbox email. Browser redirects to `localhost:3000` (or wherever the app is running). Middleware now sees a valid session and does not redirect to login.

---

### TASK 018 — Add Google OAuth button to `LoginForm`
**Start**: Login form only supports magic link  
**End**: `LoginForm` gains a `"continue with google"` button below the email input. On click, calls `supabase.auth.signInWithOAuth({ provider: 'google', redirectTo: '/auth/callback' })`.  
**Test**: Click "continue with google" — redirected to Google's OAuth consent screen. After approving, redirected back to the app and logged in.

---

### TASK 019 — Create `useUser` hook
**Start**: No way to access the current user in components  
**End**: `hooks/useUser.ts` exports a hook that returns `{ user, loading }` using the browser Supabase client. Subscribes to `onAuthStateChange` to stay in sync.  
**Test**: Call the hook in `app/page.tsx` and log the result. When logged in — `user` is populated with the Supabase user object. `loading` is false after the check completes.

---

### TASK 020 — Add sign-out to app
**Start**: No way to log out  
**End**: A small, very dimmed `"sign out"` text link is added to the top-right corner of `app/page.tsx`. On click, calls `supabase.auth.signOut()` and the middleware immediately redirects to `/auth/login`.  
**Test**: Click "sign out" — redirected to login page. Visiting `/` redirects back to login. Sign in again — `useUser` returns the user.

---

## PHASE 2 — Zustand Store

---

### TASK 021 — Create Zustand store skeleton
**Start**: No store  
**End**: `store/useRabbitHole.ts` created with all state fields and action stubs (stubs log `"called"` to console). Imported and called in `app/page.tsx` with `console.log(useRabbitHole.getState())`.  
**Test**: Console shows the full initial state object on page load.

---

### TASK 022 — Implement `setInput` action
**Start**: `setInput` is a stub  
**End**: `setInput(text: string)` updates `rawInput` in the store. Wire a temporary `<input>` in `app/page.tsx` that calls it on change.  
**Test**: Type in temp input → `rawInput` updates in store. Remove temp input after confirming.

---

### TASK 023 — Implement `setMode` action
**Start**: `setMode` is a stub  
**End**: `setMode(mode: Mode)` updates `selectedMode` and sets `status` to `'descending'`.  
**Test**: Call from a temp button. Confirm both fields update. Remove temp button.

---

### TASK 024 — Implement `setSessionId` action
**Start**: `setSessionId` is a stub  
**End**: `setSessionId(id: string)` updates `sessionId` in the store.  
**Test**: Call with a fake UUID string from `page.tsx`. Log store — `sessionId` is set.

---

### TASK 025 — Implement `appendExchange` action
**Start**: `appendExchange` is a stub  
**End**: `appendExchange(exchange: Exchange)` pushes to `thread[]` and sets `depth` to `exchange.depth`.  
**Test**: Call twice with mock exchanges. Log `store.thread` — two items. `store.depth` matches last exchange's depth.

---

### TASK 026 — Implement `reset` action
**Start**: `reset` is a stub  
**End**: `reset()` returns all store fields to initial values — including clearing `sessionId`, `thread`, `depth`, and `selectedMode`.  
**Test**: Set mode, set sessionId, add an exchange. Call `reset()`. Log state — everything is back to default.

---

## PHASE 3 — Claude API Route

---

### TASK 027 — Create system prompts file
**Start**: No prompt logic  
**End**: `lib/claude/prompts.ts` exports `SYSTEM_PROMPTS` with all 5 mode prompts and a `getSystemPrompt(mode: Mode): string` helper.  
**Test**: Import and `console.log(getSystemPrompt('friction'))` — returns the correct prompt string.

---

### TASK 028 — Initialise Anthropic SDK client
**Start**: No Anthropic client  
**End**: `lib/claude/client.ts` exports a single `anthropic` client instance using `ANTHROPIC_API_KEY`. Throws a descriptive error if the key is missing.  
**Test**: Import in a server component — no errors. Remove key from `.env.local` temporarily — descriptive error appears in terminal.

---

### TASK 029 — Create DB helper: `saveExchange`
**Start**: No DB write logic  
**End**: `lib/db/exchanges.ts` exports `saveExchange({ sessionId, userId, depth, userInput, claudeResponse })` that inserts one row into the `exchanges` table using the server Supabase client.  
**Test**: Call directly from a temporary API route with hardcoded test data. Check Supabase dashboard → Table Editor → exchanges — one row appears with correct values.

---

### TASK 030 — Create DB helper: `createSession`
**Start**: No session creation logic  
**End**: `lib/db/sessions.ts` exports `createSession({ userId, mode, rawInput })` that inserts one row into the `sessions` table and returns the new session's `id`.  
**Test**: Call from a temporary API route. Check Supabase → sessions table — one row appears. Returned `id` is a valid UUID.

---

### TASK 031 — Create DB helper: `closeSession`
**Start**: Sessions never get `ended_at` set  
**End**: `lib/db/sessions.ts` exports `closeSession(sessionId: string)` that updates the sessions row with `ended_at = now()`.  
**Test**: Call after `createSession`. Check Supabase → sessions table — `ended_at` is now populated for that row.

---

### TASK 032 — Create `/api/chat` route — non-streaming first
**Start**: No API route  
**End**: `app/api/chat/route.ts` accepts `POST { messages, mode, sessionId }`. Checks auth via server Supabase client — returns 401 if no session. Calls Claude (non-streaming), returns `{ response: string }`.  
**Test**:
```bash
# This should 401 without auth cookie
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"What is consciousness?"}],"mode":"spiral","sessionId":"test"}'
```
When logged in via the browser, the same call via browser `fetch` returns Claude's response.

---

### TASK 033 — Upgrade `/api/chat` to streaming
**Start**: Non-streaming route  
**End**: Route uses `anthropic.messages.stream()` and pipes tokens into a `ReadableStream`. After stream ends, calls `saveExchange()` to write the completed exchange to the DB.  
**Test**: From browser console (logged in), call:
```javascript
const r = await fetch('/api/chat', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({messages:[{role:'user',content:'What is gravity?'}], mode:'spiral', sessionId:'test-id'}) })
const reader = r.body.getReader()
// Read chunks — confirm they arrive incrementally
```
After stream ends, check Supabase → exchanges table — one row saved.

---

### TASK 034 — Create `useStreamingChat` hook
**Start**: Streaming API route works but has no React integration  
**End**: `hooks/useStreamingChat.ts` exports:
- `sendMessage(messages, mode, sessionId)` — POSTs to `/api/chat`, reads the stream
- `streamBuffer: string` — accumulates tokens
- `isStreaming: boolean`
- `error: string | null`  

**Test**: Call from a temp button in `page.tsx` with hardcoded args. `streamBuffer` builds token by token. `isStreaming` flips false when done. DB row appears in Supabase.

---

### TASK 035 — Create `POST /api/sessions` route
**Start**: No way to create a session from the client  
**End**: `app/api/sessions/route.ts` accepts `POST { mode, rawInput }`. Checks auth. Calls `createSession()`. Returns `{ sessionId }`.  
**Test**: From browser console (logged in):
```javascript
const r = await fetch('/api/sessions', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({mode:'spiral', rawInput:'What is time?'}) })
const { sessionId } = await r.json()
console.log(sessionId) // Valid UUID
```
Check Supabase → sessions table — row present.

---

### TASK 036 — Create `PATCH /api/sessions/[id]` route
**Start**: Sessions never close  
**End**: `app/api/sessions/[id]/route.ts` accepts `PATCH` with no body. Checks auth. Calls `closeSession(id)`. Returns `{ ok: true }`.  
**Test**: From browser console with a real sessionId:
```javascript
await fetch('/api/sessions/YOUR_SESSION_ID', { method: 'PATCH' })
```
Check Supabase → sessions table — `ended_at` is populated.

---

## PHASE 4 — Entry UI (The Surface)

---

### TASK 037 — Build page layout shell
**Start**: `page.tsx` has placeholder text  
**End**: `page.tsx` renders a full-viewport black `<main>` with three zones: top (10%), center (80%), bottom (10%). No content yet — just the scaffold with zone comments.  
**Test**: DevTools — three divs fill the viewport correctly on mobile and desktop.

---

### TASK 038 — Build `TextInput` component
**Start**: No input component  
**End**: `components/entry/TextInput.tsx` renders:
- A single `<textarea>` — no border, no background, no label
- Placeholder: `"what are you curious about?"`
- Font: `var(--font-body)`, centered, 24px
- Auto-grows vertically with content
- Calls `onSubmit(value)` on `Enter` key (Shift+Enter = newline)  

**Test**: Mount in `page.tsx`. Type multi-line text — textarea grows. Press Enter — `onSubmit` fires. Shift+Enter adds a newline.

---

### TASK 039 — Wire `TextInput` to store
**Start**: `TextInput` fires `onSubmit` in isolation  
**End**: `onSubmit` calls `store.setInput(value)` and sets `store.status` to `'mode-select'`.  
**Test**: Type a topic, press Enter. Log store — `rawInput` has the text, `status` is `'mode-select'`.

---

### TASK 040 — Build `InputOrb` container component
**Start**: Raw `TextInput` mounted directly  
**End**: `components/entry/InputOrb.tsx` wraps `TextInput` with:
- A centered container with soft radial glow (neutral white at 5% opacity)
- Pulsing CSS animation when idle (scale 1.0 → 1.02, 3s loop)
- Pulse stops when user starts typing  

**Test**: Load page — orb pulses. Start typing — pulse stops.

---

### TASK 041 — Build `ModeCard` component
**Start**: No mode UI  
**End**: `components/mode-select/ModeCard.tsx` renders one mode:
- Name in display font, large
- One-line metaphor in mono font, dimmed
- Hover: accent color bleeds in on left border
- `onClick` prop  

**Test**: Render all 5 in a temp row. Hover each — border accent appears. Click — logs mode name.

---

### TASK 042 — Build `ModeSelector` component
**Start**: Individual `ModeCard` works  
**End**: `components/mode-select/ModeSelector.tsx` renders all 5 ModeCards in a vertical stack. Accepts `onSelect(mode: Mode)` prop.  
**Test**: Mount in `page.tsx`. Click any card — `onSelect` fires with the correct mode string.

---

### TASK 043 — Wire `ModeSelector` to store and session creation
**Start**: `ModeSelector` fires `onSelect` in isolation  
**End**: `onSelect` does three things in sequence:
1. Calls `POST /api/sessions` with `{ mode, rawInput: store.rawInput }`
2. Calls `store.setSessionId(sessionId)` with the returned UUID
3. Calls `store.setMode(mode)` which sets `status` to `'descending'`  

**Test**: Select a mode. Log store — `selectedMode` set, `sessionId` is a real UUID, `status` is `'descending'`. Check Supabase → sessions — row present.

---

### TASK 044 — Implement status-based view switching
**Start**: Everything renders at once  
**End**: `page.tsx` renders conditionally on `store.status`:
- `idle` / `input` → `InputOrb`
- `mode-select` → `ModeSelector`
- `descending` → placeholder `<div>"session view coming soon"</div>`  

**Test**: Full flow — InputOrb → ModeSelector → placeholder. Each transition is instant (no animation yet).

---

### TASK 045 — Add entry transition animation
**Start**: View switches are instant  
**End**: Framer Motion `AnimatePresence` wraps each view. Each fades in (opacity 0→1, y: 20→0, 400ms). ModeCard list staggers in with 80ms delay between cards.  
**Test**: Go through the flow — InputOrb to ModeSelector to placeholder. Each transition animates. No layout shift.

---

## PHASE 5 — Session View (The Hole)

---

### TASK 046 — Build `HoleCanvas` layout
**Start**: Placeholder session view  
**End**: `components/session/HoleCanvas.tsx` renders:
- Full viewport, black bg, `overflow-y: scroll`
- Centered column, max-width 640px
- `data-mode` attribute set from `store.selectedMode`  

**Test**: Mount when `status === 'descending'`. DevTools confirms `data-mode` is correct. Mode CSS variables apply.

---

### TASK 047 — Build `DepthLayer` component
**Start**: No exchange rendering  
**End**: `components/session/DepthLayer.tsx` accepts an `Exchange` prop and renders:
- User input: small, dimmed, mono font, right-aligned
- Claude response: larger, accent color, display font, left-aligned
- Depth number: tiny, very dimmed, top-left  

**Test**: Render a hardcoded mock Exchange. Layout matches spec.

---

### TASK 048 — Build `StreamingText` component
**Start**: Static text only  
**End**: `components/session/StreamingText.tsx` accepts `text: string` and `isStreaming: boolean`. Renders a blinking cursor `▋` after the last character while streaming.  
**Test**: Update `text` every 100ms via `setInterval`. Cursor blinks while streaming. Disappears when `isStreaming` is false.

---

### TASK 049 — Build `DepthMeter` component
**Start**: No depth indicator  
**End**: `components/session/DepthMeter.tsx` renders a thin vertical bar on the right edge of the viewport. Fills top-to-bottom based on `depth / 10`. Fill color: `var(--mode-accent)`. Animates smoothly with Framer Motion `scaleY`.  
**Test**: Mount with `depth={0}` — empty. `depth={5}` — half full, animated. `depth={10}` — full.

---

### TASK 050 — Wire first message on session start
**Start**: HoleCanvas mounts but nothing happens  
**End**: When `HoleCanvas` mounts, it automatically calls `useStreamingChat.sendMessage` with:
- `messages: [{ role: 'user', content: store.rawInput }]`
- `mode: store.selectedMode`
- `sessionId: store.sessionId`  

**Test**: Enter topic → select mode → Claude's first response streams automatically. No button press needed.

---

### TASK 051 — Render streaming response live
**Start**: Stream fires but nothing renders  
**End**: `HoleCanvas` renders:
- User's input (right-aligned, dimmed)
- `StreamingText` fed by `streamBuffer`  

**Test**: Full flow — enter topic, pick mode — input echoes and Claude streams in real time.

---

### TASK 052 — Commit completed exchange to store
**Start**: Stream ends but store doesn't update  
**End**: When `isStreaming` flips false, call `store.appendExchange()` with the completed exchange. `DepthMeter` updates.  
**Test**: Complete a full exchange. Log `store.thread` — one Exchange. `store.depth` is 1. DepthMeter shows 10% fill. Supabase → exchanges — row already saved (from Task 033).

---

### TASK 053 — Render full thread from store
**Start**: Only live streaming exchange shows  
**End**: `HoleCanvas` maps over `store.thread` and renders a `DepthLayer` for each completed exchange, then the live streaming exchange below.  
**Test**: Complete 2 exchanges. Both render stacked, newest at bottom. Scroll up — first exchange visible.

---

### TASK 054 — Build `NextPrompt` component
**Start**: After each response nothing happens  
**End**: `components/session/NextPrompt.tsx` renders after streaming ends:
- A text input for the next message (`"go deeper"` placeholder)
- A dimmed `"come up"` link  

Minimal styling: no borders, no boxes — text and underline on hover only.  
**Test**: After Claude responds, `NextPrompt` appears. Input accepts text. "Come up" logs `"exit"`.

---

### TASK 055 — Wire `NextPrompt` to continue the thread
**Start**: `NextPrompt` input does nothing  
**End**: Submitting calls `useStreamingChat.sendMessage` with the full `store.thread` as message history (mapped to `{role, content}` pairs) plus the new user message appended.  
**Test**: Have a 2-exchange conversation. Third message — Claude responds with awareness of prior context.

---

### TASK 056 — Auto-scroll to bottom on new content
**Start**: New content appears but viewport doesn't follow  
**End**: `HoleCanvas` uses a `useEffect` + `ref` to scroll to bottom whenever `streamBuffer` updates.  
**Test**: Long streaming response — viewport follows it down. User can scroll up without being snapped back until new content arrives.

---

### TASK 057 — Build `ExitSurface` component and close session in DB
**Start**: "Come up" link logs to console  
**End**: `components/session/ExitSurface.tsx` triggers on "come up" click:
1. Calls `PATCH /api/sessions/:id` to set `ended_at`
2. Slow fade to black overlay (1.5s)
3. Centered text: `"back to the surface"` in display font
4. After animation, calls `store.reset()` and returns to `status: 'idle'`  

**Test**: Click "come up" — overlay fades in, text appears, returns to InputOrb. Supabase → sessions — `ended_at` is now set.

---

## PHASE 6 — History Page

---

### TASK 058 — Create DB helper: `getUserSessions`
**Start**: No way to query past sessions  
**End**: `lib/db/sessions.ts` exports `getUserSessions(userId: string)` that returns all sessions for the user ordered by `started_at DESC`. Joins nothing — returns raw session rows.  
**Test**: Call from a temporary server component. Returns array of session objects (or empty array if no sessions yet).

---

### TASK 059 — Build `SessionCard` component
**Start**: No history UI  
**End**: `components/history/SessionCard.tsx` renders one past session:
- The `raw_input` topic in display font
- Mode name in mono font, dimmed
- Depth reached (e.g. `"depth 7"`) in micro font
- Date in micro font, dimmed  

**Test**: Render with a mock Session object. All four pieces of info display correctly.

---

### TASK 060 — Build `SessionList` component
**Start**: Individual SessionCard works  
**End**: `components/history/SessionList.tsx` accepts `sessions: Session[]` and maps over them to render `SessionCard`s in a vertical list. Shows `"no rabbit holes yet"` if the array is empty.  
**Test**: Render with 3 mock sessions — 3 cards appear. Render with empty array — empty state text appears.

---

### TASK 061 — Build history page
**Start**: No history page  
**End**: `app/history/page.tsx` is a server component that:
1. Gets the current user from Supabase
2. Calls `getUserSessions(user.id)`
3. Renders `SessionList` with the results  

**Test**: Navigate to `/history` after completing a session. Past sessions appear. Empty state shown if no sessions exist.

---

### TASK 062 — Add history link to main surface
**Start**: No navigation between entry and history  
**End**: A small, dimmed `"past holes"` text link is added to the bottom zone of `app/page.tsx`. Links to `/history`.  
**Test**: Click "past holes" from the entry surface — navigates to `/history`. Back button returns to entry.

---

## PHASE 7 — Mode Theming

---

### TASK 063 — Apply mode color to `HoleCanvas`
**Start**: Session view is always black  
**End**: `HoleCanvas` sets `document.body.setAttribute('data-mode', selectedMode)` on mount and removes it on unmount. CSS variables from `tokens.css` drive session colors.  
**Test**: Run through all 5 modes. Each session has a distinct accent color. Body `data-mode` in DevTools matches the selected mode.

---

### TASK 064 — Apply mode-specific accent to `ModeCard` hover
**Start**: All ModeCards hover with the same color  
**End**: Each `ModeCard` has its own accent color (matching `tokens.css`) applied as a hover style on the left border.  
**Test**: Hover each card — 5 distinct accent colors appear.

---

### TASK 065 — Transition `InputOrb` glow on mode selection
**Start**: InputOrb always has neutral glow  
**End**: After `store.selectedMode` is set (during session), `InputOrb`'s glow transitions to `var(--mode-glow)` with a 600ms ease.  
**Test**: Select "friction" — orb glow shifts red-tinted. Select "mirror" — violet-tinted.

---

## PHASE 8 — Voice Input

---

### TASK 066 — Create `speechRecognition.ts` utility
**Start**: No voice logic  
**End**: `lib/voice/speechRecognition.ts` exports:
- `isSupported(): boolean`
- `startListening(onResult, onEnd, onError)`
- `stopListening()`  

**Test**: Call `isSupported()` in browser console. `true` in Chrome, `false` in Firefox. In Chrome: call `startListening` and speak — `onResult` fires with transcript.

---

### TASK 067 — Create `useVoiceInput` hook
**Start**: Raw speech utility  
**End**: `hooks/useVoiceInput.ts` exports `{ isListening, transcript, startListening, stopListening, isSupported }`.  
**Test**: Temp button in `page.tsx` starts listening. Speak — `transcript` updates live. `isListening` true while recording, false after.

---

### TASK 068 — Build `VoiceCapture` component
**Start**: Voice hook works in isolation  
**End**: `components/entry/VoiceCapture.tsx` renders:
- A single mic SVG button
- While listening: button pulses with `var(--mode-accent)`, live transcript shows below in italic
- On finish: calls `onCapture(text)` prop  

**Test**: Click mic — pulses. Speak — transcript appears. Stop — `onCapture` fires.

---

### TASK 069 — Add voice/text toggle to `InputOrb`
**Start**: `InputOrb` is text-only  
**End**: `InputOrb` shows a small mic icon in the corner. Clicking switches to `VoiceCapture`. After capture, transcript passed to `store.setInput` and advances to mode-select.  
**Test**: Click mic, speak "What is dark matter", stop — mode selection appears with that input. Switching back to text shows the textarea.

---

### TASK 070 — Handle voice unsupported gracefully
**Start**: Mic icon always shows  
**End**: If `isSupported` is false, mic icon is hidden entirely. No error shown — just absent.  
**Test**: Open in Firefox — mic icon not visible. Text input works normally.

---

## PHASE 9 — Polish & Edge Cases

---

### TASK 071 — Add loading state before first token
**Start**: Gap between submit and first token arriving  
**End**: `HoleCanvas` shows a pulsing `▋` cursor while `isStreaming` is true but `streamBuffer` is empty (waiting for first token).  
**Test**: DevTools → throttle to Slow 3G. Submit topic — pulsing cursor appears before text arrives.

---

### TASK 072 — Add error state for failed API calls
**Start**: If Claude API fails, nothing happens  
**End**: If `useStreamingChat` catches an error, display `"the hole collapsed. try again."` with a retry button that re-sends the last message.  
**Test**: Temporarily remove `ANTHROPIC_API_KEY` from `.env.local`. Submit — error message appears. Restore key, click retry — works.

---

### TASK 073 — Prevent empty input submission
**Start**: Empty Enter press advances to mode-select  
**End**: `TextInput` does not call `onSubmit` if `value.trim()` is empty. `VoiceCapture` does not call `onCapture` if transcript is empty.  
**Test**: Press Enter on empty textarea — nothing happens. Speak silence and stop — nothing advances.

---

### TASK 074 — Add session depth cap
**Start**: Sessions can go infinitely deep  
**End**: At `depth === 10`, `NextPrompt` hides the "go deeper" input and shows only `"you've reached the bottom. come up."`. Store and Claude still hold the full history.  
**Test**: Mock `store.depth = 10` temporarily. `NextPrompt` shows only the exit option.

---

### TASK 075 — Add "start over" option to session
**Start**: Only "come up" exits  
**End**: A very small, very dimmed `"start over"` text link in the session footer. Clicking it calls `closeSession`, then `store.reset()`, returning to `idle`.  
**Test**: Mid-session, click "start over" — returns to InputOrb. Supabase → sessions — `ended_at` is set.

---

### TASK 076 — Mobile viewport and keyboard handling
**Start**: Mobile layout untested  
**End**: On mobile, keyboard opening doesn't break the layout. Active input stays above the keyboard. `InputOrb` textarea minimum 44px touch target.  
**Test**: Open on iOS Safari. Full flow — entry, mode select, session. Keyboard appears and disappears without layout breaking.

---

### TASK 077 — Final responsive pass
**Start**: Designed primarily for one viewport  
**End**: Layout tested and fixed at 375px (iPhone SE), 768px (tablet), 1280px (desktop). Max content width 640px centered. Font sizes scale on mobile.  
**Test**: Resize browser across all three breakpoints. No overflow, no clipping, no broken layout.

---

## PHASE 10 — PWA Setup

---

### TASK 078 — Create PWA manifest
**Start**: No manifest  
**End**: `public/manifest.json` created with name, short_name, display: standalone, background and theme color `#0a0a08`, icon paths. Linked in `app/layout.tsx`.  
**Test**: DevTools → Application → Manifest — all fields appear correctly.

---

### TASK 079 — Create PWA icons
**Start**: Manifest references missing icons  
**End**: Two PNG icons created (192×192 and 512×512) — white circle on black with a small center dot. Placed in `public/icons/`.  
**Test**: DevTools → Application → Manifest → Icons — both load without 404.

---

### TASK 080 — Configure `next-pwa`
**Start**: No service worker  
**End**: `next.config.ts` configured with `next-pwa`. Service worker generated on build. Offline fallback serves the app shell.  
**Test**: `npm run build && npm start`. DevTools → Application → Service Workers — registered and active.

---

### TASK 081 — Test PWA install on mobile
**Start**: PWA configured but untested on device  
**End**: Open on iPhone/Android in Safari/Chrome. Add to Home Screen works. Opens in standalone mode — no browser chrome.  
**Test**: Install to home screen. Open — no URL bar, black background, full screen. ✓

---

## PHASE 11 — Deployment

---

### TASK 082 — Deploy to Vercel
**Start**: Local only  
**End**: Project pushed to GitHub. Connected to Vercel. All five env vars added to Vercel's environment variable settings. Successful production deploy.  
**Test**: Visit production URL. Landing page loads. Middleware redirects to login for unauthenticated visit.

---

### TASK 083 — Set Supabase auth redirect URLs for production
**Start**: Auth callbacks only work on localhost  
**End**: In Supabase dashboard → Auth → URL Configuration:
- Site URL set to the production Vercel URL
- Redirect URLs include both `localhost:3000/auth/callback` and `https://your-app.vercel.app/auth/callback`  

**Test**: On the production URL — click magic link from inbox — auth completes successfully and redirects to the live app.

---

### TASK 084 — Verify streaming works on Vercel
**Start**: Streaming tested only locally  
**End**: On the production Vercel URL, Claude responses stream token by token (not all at once). No timeout errors.  
**Test**: Log in on production. Submit a topic. Response streams visibly.

---

### TASK 085 — End-to-end smoke test on production
**Start**: Individual features tested in isolation  
**End**: Full user journey completed on production:
1. Visit URL → redirected to login
2. Magic link sign in
3. Enter a topic via text
4. Select a mode
5. Claude responds (streaming)
6. Continue with a follow-up
7. Click "come up"
8. Visit `/history` — session appears
9. Sign out — redirected to login  

**Test**: All 9 steps complete without errors. Supabase dashboard shows the session and exchanges written correctly.

---

## ✅ MVP Complete

At the end of Task 085, Rabbit Hole MVP is:
- Fully functional on web + mobile
- PWA installable
- Voice + text input
- All 5 modes working with Claude
- Auth via magic link + Google OAuth
- Session history persisted to Supabase Postgres
- Past sessions viewable in `/history`
- Production deployed on Vercel + Supabase Cloud

---

*Total tasks: 85*  
*Suggested Cursor instruction per task*: `"Complete only Task [N]. Do not implement anything from future tasks. Stop when the test condition is met."`
