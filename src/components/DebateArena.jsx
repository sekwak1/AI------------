import React, { useMemo, useState } from 'react'
import { MessageSquareQuote, Check, ArrowRight } from 'lucide-react'
import { CRITICS, getCriticOrder } from '../data/critics'
import { REBUTTAL_CHIPS, buildUserVerdict } from '../data/debateEngine'

export default function DebateArena({
  work,
  scene,
  alternative,
  selectedCritics,
  preferOppositeOf,
  onComplete,
  onBack,
}) {
  const [votedCriticId, setVotedCriticId] = useState(null)
  const [rebuttalTargetId, setRebuttalTargetId] = useState(null)
  const [chipId, setChipId] = useState(null)
  const [customRebuttal, setCustomRebuttal] = useState('')

  const activeCritics = getCriticOrder(alternative)
  const rebuttalText = customRebuttal.trim() || REBUTTAL_CHIPS.find((chip) => chip.id === chipId)?.text || ''
  const canFinish = Boolean(votedCriticId && rebuttalTargetId && rebuttalText)

  const previewVerdict = useMemo(() => {
    if (!canFinish) return null
    return buildUserVerdict({
      alternative,
      selectedCritics: activeCritics,
      votedCriticId,
      rebuttalTargetId,
      rebuttalText,
    })
  }, [canFinish, alternative, activeCritics, votedCriticId, rebuttalTargetId, rebuttalText])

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
          <span>STEP 04 · 평론 토론</span>
        </div>
        <h1 className="font-serif-kr text-2xl font-bold text-[#f7f2e6] sm:text-3xl">
          《{work.title}》 · 이제 당신이 토론에 들어갑니다
        </h1>
        <p className="mt-2 text-sm text-[#c5ccdb]">
          선택한 길: <span className="text-[#f0d57c]">“{alternative.label}”</span>
        </p>
        {alternative.isCustom && (
          <p className="mt-1 text-xs text-emerald-300">직접 써서 재구성한 장면입니다</p>
        )}
        {preferOppositeOf && (
          <p className="mt-2 text-xs text-[#d9be74]">
            이번에는 지난번과 다른 편에 서서 반박해 보세요.
          </p>
        )}
      </div>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {activeCritics.map((criticId) => {
          const critic = CRITICS[criticId]
          const review = alternative.critiques[criticId]
          if (!critic || !review) return null
          const voted = votedCriticId === criticId
          return (
            <article
              key={criticId}
              className={`salon-card rounded-3xl p-5 ${
                voted ? 'border-[#d4af37]/70 ring-1 ring-[#d4af37]/35' : ''
              }`}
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
              <button
                type="button"
                onClick={() => setVotedCriticId(criticId)}
                className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  voted
                    ? 'border-[#d4af37]/60 bg-[#d4af37]/20 text-[#f3d98b]'
                    : 'border-white/10 bg-white/[0.03] text-[#c5ccdb] hover:border-[#d4af37]/40'
                }`}
              >
                {voted && <Check className="h-3.5 w-3.5" />}
                {voted ? '이 편에 섬' : '이 평론가 편에 서기'}
              </button>
            </article>
          )
        })}
      </section>

      {votedCriticId && (
        <section className="salon-card mt-6 rounded-3xl p-6">
          <h2 className="font-serif-kr text-lg font-bold text-[#f7f2e6]">누구에게 반박할까요?</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {activeCritics
              .filter((id) => id !== votedCriticId)
              .map((criticId) => {
                const critic = CRITICS[criticId]
                const active = rebuttalTargetId === criticId
                return (
                  <button
                    key={criticId}
                    type="button"
                    onClick={() => setRebuttalTargetId(criticId)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? `${critic.bgClass} ${critic.borderClass} ${critic.textClass}`
                        : 'border-white/10 text-[#9aa1b3] hover:border-white/25'
                    }`}
                  >
                    {critic.shortName}에게 반박
                  </button>
                )
              })}
          </div>

          {rebuttalTargetId && (
            <div className="mt-5">
              <p className="text-xs text-[#9aa1b3]">반박 칩을 고르거나 한 줄을 직접 쓰세요</p>
              <div className="mt-3 grid grid-cols-1 gap-2">
                {REBUTTAL_CHIPS.map((chip) => {
                  const active = chipId === chip.id && !customRebuttal.trim()
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => {
                        setChipId(chip.id)
                        setCustomRebuttal('')
                      }}
                      className={`rounded-2xl border px-4 py-3 text-left text-sm transition cursor-pointer ${
                        active
                          ? 'border-[#d4af37]/60 bg-[#d4af37]/12 text-[#f3d98b]'
                          : 'border-white/10 text-[#d5dbe8] hover:border-white/25'
                      }`}
                    >
                      {chip.text}
                    </button>
                  )
                })}
              </div>
              <input
                type="text"
                value={customRebuttal}
                onChange={(e) => setCustomRebuttal(e.target.value)}
                placeholder="직접 반박을 한 줄로 적어도 됩니다"
                className="mt-3 w-full rounded-2xl border border-white/10 bg-[#090e18]/80 px-4 py-3 text-sm text-[#f2ede0] placeholder:text-[#687083] focus:border-[#d4af37]/40 focus:outline-none"
              />
            </div>
          )}
        </section>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          disabled={!canFinish}
          onClick={() => onComplete(previewVerdict)}
          className={`inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold transition ${
            canFinish
              ? 'bg-gradient-to-r from-[#c89f2c] via-[#e2c05b] to-[#c89f2c] text-[#090c14] cursor-pointer'
              : 'bg-white/10 text-[#6e7588] cursor-not-allowed'
          }`}
        >
          <span>내 평결 확인하기</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </main>
  )
}
