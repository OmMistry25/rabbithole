'use client'

import {
  type FormEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

export type TextInputProps = {
  onSubmit: (value: string) => void
  onValueChange?: (value: string) => void
}

function isSubmitEnter(e: KeyboardEvent<HTMLTextAreaElement>) {
  if (e.shiftKey) return false
  if (e.nativeEvent.isComposing) return false
  return e.key === 'Enter' || e.code === 'Enter' || e.code === 'NumpadEnter'
}

export function TextInput({ onSubmit, onValueChange }: TextInputProps) {
  const [value, setValue] = useState('')
  const valueRef = useRef('')
  const taRef = useRef<HTMLTextAreaElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const syncHeight = useCallback(() => {
    const el = taRef.current
    if (!el) return
    el.style.height = '0px'
    el.style.height = `${el.scrollHeight}px`
  }, [])

  useEffect(() => {
    syncHeight()
  }, [value, syncHeight])

  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    onSubmit(valueRef.current)
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (!isSubmitEnter(e)) return
    e.preventDefault()
    formRef.current?.requestSubmit()
  }

  return (
    <form
      ref={formRef}
      className="w-full"
      onSubmit={handleFormSubmit}
    >
      <textarea
        ref={taRef}
        name="topic"
        value={value}
        onChange={(e) => {
          const v = e.target.value
          valueRef.current = v
          setValue(v)
          onValueChange?.(v)
        }}
        onKeyDown={handleKeyDown}
        placeholder="what are you curious about?"
        rows={1}
        className="w-full resize-none border-0 bg-transparent text-center text-2xl leading-normal tracking-tight text-white outline-none ring-0 placeholder:text-neutral-600 focus:ring-0"
        style={{ fontFamily: 'var(--font-body)' }}
      />
    </form>
  )
}
