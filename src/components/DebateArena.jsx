import React, { useState } from 'react'
import { MessageSquareQuote, ArrowRight, MessageCircle, Send, CornerDownRight } from 'lucide-react'
import { CRITICS, getCriticOrder } from '../data/critics'
import { REBUTTAL_CHIPS } from '../data/debateEngine'

export default function DebateArena({
  work,
  scene,
  alternative,
  discussedCriticIds = [],
  chatHistories = {},
  pendingCriticId = null,
  preferOppositeOf,
  onPostComment,
  onBack,
  onViewResult,
}) {
  const activeCritics = getCriticOrder(alternative)
  const canViewResult = discussedCriticIds.length > 0
  const [openId, setOpenId] = useState(discussedCriticIds[0] || null)
  const [drafts, setDrafts] = useState({})

  return (
    <main className="mx-auto max-w-5xl px-4 pt-8 pb-20 sm:px-6 lg:px-8 animate-fade-up">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 text-xs font-medium text-[#b5bece] transition hover:text-[#f0d57c] cursor-pointer"
      >
        선택 여파로 돌아가기
      </button>

      <div className="mb-6">
        <div className="mb-1.5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e0c167]">
          <MessageSquareQuote className="h-3.5 w-3.5" />
          <span>STEP 04 · 평론가 코멘트</span>
        </div>
        <h1 className="font-serif-kr text-2xl font-bold text-[#f7f2e6] sm:text-3xl">
          《{work.title}》 · 거장들이 이 선택에 남긴 말
        </h1>
        <p className="mt-2 text-sm text-[#c5ccdb]">
          선택한 길: <span className="text-[#f0d57c]">“{alternative.label}”</span>
        </p>
        {alternative.isCustom && (
          <p className="mt-1 text-xs text-emerald-300">직접 써서 재구성한 장면입니다</p>
        )}
        <p className="mt-2 text-xs text-[#8d94a6]">
          코멘트 달기를 누르면 그 평론가에게 반박 댓글을 남길 수 있습니다
        </p>
        {preferOppositeOf && (
          <p className="mt-2 text-xs text-[#d9be74]">
            이번에는 지난번과 다른 평론가의 코멘트를 열어 보세요.
          </p>
        )}
      </div>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {activeCritics.map((criticId) => {
          const critic = CRITICS[criticId]
          const review = alternative.critiques[criticId]
          if (!critic || !review) return null
          const discussed = discussedCriticIds.includes(criticId)
          const suggested = preferOppositeOf && criticId !== preferOppositeOf
          const open = openId === criticId
          const rawThread = chatHistories[criticId] || []
          const firstUser = rawThread.findIndex((message) => message.role === 'user')
          const thread = firstUser === -1 ? [] : rawThread.slice(firstUser)
          const draft = drafts[criticId] || ''
          const pending = pendingCriticId === criticId

          return (
            <article
              key={criticId}
              className={`salon-card rounded-3xl p-5 ${
                discussed ? 'border-[#d4af37]/70 ring-1 ring-[#d4af37]/35' : ''
              } ${suggested ? 'ring-1 ring-[#d4af37]/20' : ''} ${open ? 'md:col-span-3' : ''}`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl border font-serif-display text-sm font-bold ${critic.bgClass} ${critic.borderClass} ${critic.textClass}`}
                >
                  {critic.monogram}
                </div>
                <div>
                  <h2 className="font-serif-kr text-base font-bold text-[#f6f1e4]">{critic.name}</h2>
                  <p className="text-[11px] text-[#8d94a6]">{critic.lens}</p>
                </div>
              </div>
              <blockquote className="mt-4 font-serif-kr text-sm leading-relaxed text-[#f4eee0]">
                “{review.headline}”
              </blockquote>
              <p className={`mt-3 text-xs leading-relaxed text-[#b8c0d0] ${open ? '' : 'line-clamp-4'}`}>
                {review.analysis}
              </p>

              <button
                type="button"
                onClick={() => setOpenId((prev) => (prev === criticId ? null : criticId))}
                className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  open || discussed
                    ? 'border-[#d4af37]/60 bg-[#d4af37]/20 text-[#f3d98b]'
                    : 'border-white/10 bg-white/[0.03] text-[#c5ccdb] hover:border-[#d4af37]/40'
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {open ? '댓글창 닫기' : discussed ? '댓글 이어 달기' : '코멘트 달기'}
              </button>

              {open && (
                <div className="mt-4 border-t border-white/10 pt-4">
                  <div className="mb-3 text-[11px] font-semibold tracking-wide text-[#c5b99d]">반박 댓글</div>
                  <div className="space-y-2.5">
                    {thread.length === 0 && (
                      <p className="text-xs text-[#8d94a6]">아직 댓글이 없습니다. 한 줄로 반박해 보세요.</p>
                    )}
                    {thread.map((message, index) => {
                      const mine = message.role === 'user'
                      return (
                        <div
                          key={`${criticId}-${index}`}
                          className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                            mine
                              ? 'ml-6 bg-[#d4af37]/16 text-[#f6f0e0]'
                              : 'mr-4 border border-white/8 bg-[#090e18]/90 text-[#e8e2d4]'
                          }`}
                        >
                          <div className={`mb-1 flex items-center gap-1 text-[10px] font-semibold ${mine ? 'text-[#e8c766]' : critic.textClass}`}>
                            {mine ? (
                              '나'
                            ) : (
                              <>
                                <CornerDownRight className="h-3 w-3" />
                                {critic.shortName}의 답글
                              </>
                            )}
                          </div>
                          {message.text}
                        </div>
                      )
                    })}
                    {pending && (
                      <div className="mr-4 rounded-2xl border border-white/8 bg-[#090e18]/90 px-3.5 py-2 text-xs text-[#8d94a6]">
                        답글을 작성하는 중…
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {REBUTTAL_CHIPS.map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setDrafts((prev) => ({ ...prev, [criticId]: chip.text }))}
                        className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-[#b8c0d0] transition hover:border-[#d4af37]/40 hover:text-[#f0d57c] cursor-pointer"
                      >
                        {chip.text}
                      </button>
                    ))}
                  </div>

                  <form
                    className="mt-3 flex gap-2"
                    onSubmit={(event) => {
                      event.preventDefault()
                      const text = draft.trim()
                      if (!text || pending) return
                      onPostComment(criticId, text)
                      setDrafts((prev) => ({ ...prev, [criticId]: '' }))
                    }}
                  >
                    <input
                      type="text"
                      value={draft}
                      onChange={(event) =>
                        setDrafts((prev) => ({ ...prev, [criticId]: event.target.value }))
                      }
                      placeholder={`${critic.shortName}에게 반박 댓글을 남기세요`}
                      className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-[#090e18]/80 px-3.5 py-2.5 text-sm text-[#f2ede0] placeholder:text-[#687083] focus:border-[#d4af37]/40 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim() || pending}
                      className={`inline-flex items-center justify-center rounded-2xl px-3.5 py-2.5 transition ${
                        draft.trim() && !pending
                          ? 'bg-gradient-to-r from-[#c89f2c] via-[#e2c05b] to-[#c89f2c] text-[#090c14] cursor-pointer'
                          : 'bg-white/10 text-[#6e7588] cursor-not-allowed'
                      }`}
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              )}
            </article>
          )
        })}
      </section>

      <p className="mt-3 text-[11px] text-[#7c8497]">{scene.title}에 대한 세 개의 입장입니다.</p>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          disabled={!canViewResult}
          onClick={onViewResult}
          className={`inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold transition ${
            canViewResult
              ? 'bg-gradient-to-r from-[#c89f2c] via-[#e2c05b] to-[#c89f2c] text-[#090c14] cursor-pointer'
              : 'bg-white/10 text-[#6e7588] cursor-not-allowed'
          }`}
        >
          <span>성향표 보기</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </main>
  )
}
