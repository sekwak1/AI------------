import React, { useState } from 'react'
import { MessageSquareQuote, CornerDownRight, Sparkles, ChevronDown } from 'lucide-react'
import { CRITICS } from '../data/critics'

export default function CriticsSalon({ selectedCritics, critiques }) {
  const [focusedCriticId, setFocusedCriticId] = useState(null)
  const [expanded, setExpanded] = useState(false)

  const gridCols =
    selectedCritics.length === 1
      ? 'lg:grid-cols-1 max-w-2xl mx-auto'
      : selectedCritics.length === 2
      ? 'lg:grid-cols-2'
      : 'lg:grid-cols-3'

  return (
    <section className="mt-8 animate-fade-up">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e0c167]">
            <MessageSquareQuote className="h-3.5 w-3.5" />
            <span>평론회 한 줄 평</span>
          </div>
          <h3 className="font-serif-kr text-2xl font-bold text-[#f7f2e6]">
            거장들이 남긴 점수와 한 줄 입장
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs text-[#d9be74] transition hover:text-[#f0d57c] cursor-pointer"
        >
          <ChevronDown className={`h-3.5 w-3.5 transition ${expanded ? 'rotate-180' : ''}`} />
          {expanded ? '평론 전문 접기' : '평론 전문 보기'}
        </button>
      </div>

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
                      </h4>
                      <div className="text-[11px] text-[#8d94a6]">{critic.era}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-white/8 bg-[#090e18]/85 p-3.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] font-medium text-[#9aa1b3]">평가 점수</span>
                    <div className="flex items-baseline gap-1">
                      <span className={`font-serif-display text-3xl font-bold leading-none ${critic.textClass}`}>
                        {review.score}
                      </span>
                      <span className="text-xs text-[#798194]">/ 100</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <blockquote
                    className={`border-l-2 pl-3 font-serif-kr text-[14px] font-semibold leading-relaxed text-[#f4eee0] ${critic.borderClass}`}
                  >
                    “{review.headline}”
                  </blockquote>
                  {expanded && (
                    <p className="mt-3 text-xs leading-relaxed text-[#c3c9d6]">
                      {review.analysis}
                    </p>
                  )}
                </div>
              </div>

              {expanded && targetCritic && (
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
                    </button>
                    <span className="text-[10px] uppercase tracking-wider text-[#6e7689]">
                      REBUTTAL
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#d4d9e5]">{review.rebuttal}</p>
                </div>
              )}

              {!expanded && (
                <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-[#8d94a6]">
                  <Sparkles className="h-3 w-3" />
                  사상 렌즈: {critic.lens}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
