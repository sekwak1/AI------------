import React, { useState } from 'react'
import { MessageSquareQuote, CornerDownRight, Sparkles } from 'lucide-react'
import { CRITICS } from '../data/critics'

export default function CriticsSalon({ selectedCritics, critiques, rebuttals = [] }) {
  const [focusedCriticId, setFocusedCriticId] = useState(null)

  const gridCols =
    selectedCritics.length === 1
      ? 'lg:grid-cols-1 max-w-2xl mx-auto'
      : selectedCritics.length === 2
      ? 'lg:grid-cols-2'
      : 'lg:grid-cols-3'

  return (
    <section className="mt-8 animate-fade-up">
      {/* Salon Section Header */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e0c167]">
            <MessageSquareQuote className="h-3.5 w-3.5" />
            <span>AI MASTERS SALON · 거장 멀티 에이전트 평론회</span>
          </div>
          <h3 className="font-serif-kr text-2xl font-bold text-[#f7f2e6]">
            당신이 바꾼 결말을 둘러싼 사상가들의 치열한 반박 토론
          </h3>
        </div>
        <p className="text-xs text-[#8f96a8]">
          반박 태그를 클릭하면 대상 평론가 카드가 강조됩니다
        </p>
      </div>

      {/* Interactive Critic Debate Cards */}
      <div className={`grid grid-cols-1 gap-5 ${gridCols}`}>
        {selectedCritics.map((criticId) => {
          const critic = CRITICS[criticId]
          const review = critiques[criticId]
          if (!critic || !review) return null

          const targetCritic = CRITICS[review.rebuttalTo]
          const targetInSalon = selectedCritics.includes(review.rebuttalTo)
          const isHighlighted = focusedCriticId === criticId

          return (
            <article
              key={criticId}
              onClick={() =>
                setFocusedCriticId((prev) => (prev === criticId ? null : criticId))
              }
              className={`salon-card flex flex-col justify-between rounded-3xl p-5 transition duration-300 cursor-pointer ${
                isHighlighted
                  ? 'border-[#d4af37]/80 ring-2 ring-[#d4af37]/35 shadow-[0_24px_55px_-16px_rgba(212,175,55,0.3)]'
                  : 'hover:border-white/20'
              }`}
            >
              <div>
                {/* 1. [이름 / 사상 렌즈] */}
                <div className="flex items-start justify-between gap-3 border-b border-white/8 pb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border font-serif-display text-base font-bold ${critic.bgClass} ${critic.borderClass} ${critic.textClass}`}
                    >
                      {critic.monogram}
                    </div>
                    <div>
                      <h4 className="font-serif-kr text-base font-bold text-[#f6f1e4]">
                        {critic.name}
                        <span className="ml-2 inline-block rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 align-middle font-sans text-[10px] font-normal text-[#aab1c2]">
                          {critic.shortName}의 관점을 빌린 AI 평론가
                        </span>
                      </h4>
                      <div className="text-[11px] text-[#8d94a6]">{critic.era}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${critic.bgClass} ${critic.borderClass} ${critic.textClass}`}
                  >
                    <Sparkles className="h-3 w-3" />
                    사상 렌즈: {critic.lens}
                  </span>
                </div>

                {/* 2. [부여 점수] */}
                <div className="mt-4 rounded-2xl border border-white/8 bg-[#090e18]/85 p-3.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] font-medium text-[#9aa1b3]">
                      평가 기준 점수
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span
                        className={`font-serif-display text-3xl font-bold leading-none ${critic.textClass}`}
                      >
                        {review.score}
                      </span>
                      <span className="text-xs text-[#798194]">/ 100</span>
                    </div>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/8">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${critic.barClass} transition-all duration-700`}
                      style={{ width: `${review.score}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] leading-snug text-[#7e8699]">
                    {critic.criterionDetail}
                  </p>
                </div>

                {/* 3. [핵심 비판 한 줄] + 심층 평론 */}
                <div className="mt-4">
                  <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a39a84]">
                    핵심 비판 한 줄
                  </div>
                  <blockquote
                    className={`border-l-2 pl-3 font-serif-kr text-[14px] font-semibold leading-relaxed text-[#f4eee0] ${critic.borderClass}`}
                  >
                    “{review.headline}”
                  </blockquote>
                  <p className="mt-3 text-xs leading-relaxed text-[#c3c9d6]">
                    {review.analysis}
                  </p>
                </div>
              </div>

              {/* 4. [다른 평론가에 대한 반박 코멘트] */}
              {targetCritic && (
                <div className="mt-5 rounded-2xl border border-white/10 bg-[#0b1120]/95 p-3.5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (targetInSalon) {
                          setFocusedCriticId(targetCritic.id)
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                        targetInSalon
                          ? `${targetCritic.bgClass} ${targetCritic.borderClass} ${targetCritic.textClass} hover:brightness-125 cursor-pointer`
                          : 'border-white/10 bg-white/5 text-[#9aa1b2] cursor-default'
                      }`}
                    >
                      <CornerDownRight className="h-3 w-3" />
                      <span>{targetCritic.shortName}에게 반박</span>
                      {!targetInSalon && (
                        <span className="text-[10px] font-normal opacity-75">
                          (외부 논점)
                        </span>
                      )}
                    </button>
                    <span className="text-[10px] uppercase tracking-wider text-[#6e7689]">
                      REBUTTAL
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#d4d9e5]">
                    {review.rebuttal}
                  </p>

                  {/* 진행자가 연 2라운드 반박 */}
                  {rebuttals
                    .filter((r) => r.round > 1 && r.from === criticId)
                    .map((r) => (
                      <div key={`${r.round}-${r.to}`} className="mt-3 border-t border-white/8 pt-2.5">
                        <div className="mb-1 text-[10px] font-semibold text-[#a39a84]">
                          {r.round}라운드 · {CRITICS[r.to]?.shortName}에게
                        </div>
                        <p className="text-xs leading-relaxed text-[#c3c9d6]">{r.text}</p>
                      </div>
                    ))}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
