import React, { useState } from 'react'
import { ArrowLeft, ArrowRight, GitBranch, Users, Sparkles, ChevronDown } from 'lucide-react'
import { resolveImageUrl } from '../data/works'
import { getMonsterStillUrl } from '../data/monsterStills'

export default function ImpactPreview({ work, scene, alternative, onBack, onStartDebate }) {
  const timeline = alternative?.alternateTimeline || []
  const fates = alternative?.alternateFates || []
  const stillSrc = resolveImageUrl(getMonsterStillUrl(work, alternative))
  const caption = timeline[0]
  const [showTimeline, setShowTimeline] = useState(!stillSrc)

  return (
    <main className="mx-auto max-w-5xl px-4 pt-8 pb-20 sm:px-6 lg:px-8 animate-fade-up">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#b5bece] transition hover:text-[#f0d57c] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        선택지로 돌아가기
      </button>

      <div className="mb-6">
        <div className="mb-1.5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e0c167]">
          <GitBranch className="h-3.5 w-3.5" />
          <span>STEP 03 · 선택 여파</span>
        </div>
        <h1 className="font-serif-kr text-2xl font-bold text-[#f7f2e6] sm:text-3xl">
          《{work.title}》 · 이 선택이 바꿀 흐름
        </h1>
        <p className="mt-2 text-sm text-[#c5ccdb]">
          고른 길: <span className="text-[#f0d57c]">“{alternative.label}”</span>
        </p>
        {alternative.isCustom && (
          <p className="mt-1 text-xs text-emerald-300">직접 써서 재구성한 장면입니다</p>
        )}
        <p className="mt-2 text-xs text-[#8d94a6]">
          원작의 선택: “{scene.causality.originalChoice}”
        </p>
      </div>

      {stillSrc && (
        <figure className="salon-card mb-6 overflow-hidden rounded-3xl">
          <img
            src={stillSrc}
            alt={caption?.title || alternative.shortTag}
            className="aspect-video w-full object-cover"
          />
          {caption && (
            <figcaption className="border-t border-white/8 px-5 py-3.5">
              <div className="text-[10px] font-semibold tracking-wider text-[#e0c472]">{caption.phase}</div>
              <div className="mt-0.5 text-sm font-semibold text-[#faf6ec]">{caption.title}</div>
            </figcaption>
          )}
        </figure>
      )}

      <section className="salon-card rounded-3xl p-6 sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="font-serif-kr text-lg font-bold text-[#f7f2e6]">결과가 미칠 영향</h2>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#d4af37]/35 bg-[#d4af37]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#f0d57c]">
            <Sparkles className="h-2.5 w-2.5" />
            {alternative.shortTag}
          </span>
        </div>

        {stillSrc ? (
          <button
            type="button"
            onClick={() => setShowTimeline((prev) => !prev)}
            className="mb-4 inline-flex items-center gap-1.5 text-xs text-[#d9be74] transition hover:text-[#f0d57c] cursor-pointer"
          >
            <ChevronDown className={`h-3.5 w-3.5 transition ${showTimeline ? 'rotate-180' : ''}`} />
            {showTimeline ? '전개 글 접기' : '전개 글 보기'}
          </button>
        ) : null}

        {showTimeline && (
          <ol className="relative ml-2 space-y-4 border-l-2 border-[#d4af37]/50 pl-5">
            {timeline.map((beat, idx) => (
              <li key={`${beat.phase}-${idx}`} className="relative">
                <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#e8c766] ring-4 ring-[#0c111d]" />
                <div className="text-[10px] font-semibold tracking-wider text-[#e0c472]">{beat.phase}</div>
                <div className="mt-0.5 text-sm font-semibold text-[#faf6ec]">{beat.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-[#cfd5e3]">{beat.detail}</p>
              </li>
            ))}
          </ol>
        )}

        {fates.length > 0 && (
          <div className={`${showTimeline ? 'mt-6 border-t border-white/10 pt-4' : ''}`}>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#e6ca7a]">
              <Users className="h-3.5 w-3.5" />
              <span>변화된 등장인물 서사</span>
            </div>
            <div className="space-y-1.5">
              {fates.map((person) => (
                <div key={person.name} className="flex flex-wrap items-baseline gap-2 text-xs">
                  <span className="font-semibold text-[#f5eedc]">{person.name}</span>
                  <span className="text-[#c8cfde]">{person.fate}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onStartDebate}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#c89f2c] via-[#e2c05b] to-[#c89f2c] px-6 py-3.5 text-sm font-semibold text-[#090c14] cursor-pointer"
        >
          <span>평론가들과 토론하기</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </main>
  )
}
