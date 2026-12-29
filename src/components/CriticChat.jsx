import React, { useEffect, useRef, useState } from 'react'
import { ArrowRight, Send } from 'lucide-react'
import { CRITICS } from '../data/critics'
import { replyToUser } from '../data/criticChatEngine'

export default function CriticChat({
  work,
  scene,
  alternative,
  criticId,
  history = [],
  onHistoryChange,
  onBack,
  onViewResult,
}) {
  const critic = CRITICS[criticId]
  const review = alternative?.critiques?.[criticId]
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const scrollerRef = useRef(null)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [criticId])

  useEffect(() => {
    const node = scrollerRef.current
    if (!node) return
    node.scrollTop = node.scrollHeight
  }, [history, pending])

  if (!critic) return null

  const handleSend = () => {
    const text = draft.trim()
    if (!text || pending) return
    const nextUser = [...history, { role: 'user', text }]
    onHistoryChange(nextUser)
    setDraft('')
    setPending(true)
    window.setTimeout(() => {
      const reply = replyToUser({
        criticId,
        critic,
        review,
        work,
        scene,
        alternative,
        history: nextUser,
        userText: text,
      })
      onHistoryChange([...nextUser, { role: 'assistant', text: reply }])
      setPending(false)
    }, 320)
  }

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-3xl flex-col px-4 pt-8 pb-8 sm:px-6 animate-fade-up">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 self-start text-xs font-medium text-[#b5bece] transition hover:text-[#f0d57c] cursor-pointer"
      >
        코멘트로 돌아가기
      </button>

      <div className="mb-4 flex items-center gap-3">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-2xl border font-serif-display text-sm font-bold ${critic.bgClass} ${critic.borderClass} ${critic.textClass}`}
        >
          {critic.monogram}
        </div>
        <div>
          <h1 className="font-serif-kr text-xl font-bold text-[#f7f2e6]">{critic.name}</h1>
          <p className="text-[11px] text-[#8d94a6]">{critic.lens} · “{alternative.label}”</p>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="salon-card flex-1 space-y-3 overflow-y-auto rounded-3xl p-4 sm:p-5"
      >
        {history.map((message, index) => {
          const mine = message.role === 'user'
          return (
            <div key={`${message.role}-${index}`} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  mine
                    ? 'bg-[#d4af37]/18 text-[#f6f0e0]'
                    : 'border border-white/8 bg-[#090e18]/90 text-[#e8e2d4]'
                }`}
              >
                {!mine && (
                  <div className={`mb-1 text-[10px] font-semibold ${critic.textClass}`}>{critic.shortName}</div>
                )}
                {message.text}
              </div>
            </div>
          )
        })}
        {pending && (
          <div className="flex justify-start">
            <div className="rounded-2xl border border-white/8 bg-[#090e18]/90 px-3.5 py-2 text-xs text-[#8d94a6]">
              답을 고르는 중…
            </div>
          </div>
        )}
      </div>

      <form
        className="mt-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          handleSend()
        }}
      >
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={`${critic.shortName}에게 한 줄로 반박하거나 질문하세요`}
          className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-[#090e18]/80 px-4 py-3 text-sm text-[#f2ede0] placeholder:text-[#687083] focus:border-[#d4af37]/40 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!draft.trim() || pending}
          className={`inline-flex items-center justify-center rounded-2xl px-4 py-3 transition ${
            draft.trim() && !pending
              ? 'bg-gradient-to-r from-[#c89f2c] via-[#e2c05b] to-[#c89f2c] text-[#090c14] cursor-pointer'
              : 'bg-white/10 text-[#6e7588] cursor-not-allowed'
          }`}
        >
          <Send className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onViewResult}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#d4af37]/35 bg-[#d4af37]/10 px-5 py-3 text-sm font-semibold text-[#f2db94] cursor-pointer"
        >
          <span>평결 보기</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </main>
  )
}
