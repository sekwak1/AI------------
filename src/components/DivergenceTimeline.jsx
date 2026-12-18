import React, { useEffect, useId } from 'react'
import { GitBranch, GitCommitHorizontal, Users, Sparkles } from 'lucide-react'

const ACCENT_LINE = {
  gold: {
    border: 'border-[#d4af37]/45',
    bg: 'bg-[#d4af37]/[0.07]',
    dot: 'bg-[#e8c766]',
    badge: 'bg-[#d4af37]/20 text-[#f3d98b] border-[#d4af37]/40',
    stroke: '#e8c766',
  },
  emerald: {
    border: 'border-emerald-400/45',
    bg: 'bg-emerald-500/[0.07]',
    dot: 'bg-emerald-400',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    stroke: '#34d399',
  },
  crimson: {
    border: 'border-rose-400/45',
    bg: 'bg-rose-500/[0.07]',
    dot: 'bg-rose-400',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    stroke: '#fb7185',
  },
}

// 연출 타이밍(ms): 줄기 → 두 갈래 → 원작 라인 → 대체 라인
const T = {
  trunk: 0,
  canonBranch: 380,
  altBranch: 560,
  canonRail: 950,
  canonBeat: 1050,
  altRail: 1150,
  altBeat: 1280,
  altBeatGap: 260,
  fates: 2050,
  done: 2300,
}

const ms = (delay, dur) => ({ '--delay': `${delay}ms`, ...(dur ? { '--dur': `${dur}ms` } : {}) })

/**
 * 결과 화면 상단: 원작 줄기에서 대체 줄기가 갈라지며 그려지는 분기 타임라인.
 * animate=false 면 정지 화면(연출 끝 / prefers-reduced-motion).
 */
export default function DivergenceTimeline({ scene, alternative, animate, onDone }) {
  const accent = ACCENT_LINE[alternative.badge.accent] || ACCENT_LINE.gold
  const maskId = useId().replace(/:/g, '')

  useEffect(() => {
    if (!animate) return
    const t = setTimeout(() => onDone?.(), T.done)
    return () => clearTimeout(t)
  }, [animate, onDone])

  const a = (cls) => (animate ? cls : '')

  return (
    <section className="salon-card rounded-3xl p-6 sm:p-7">
      <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e0c167]">
            <GitBranch className="h-3.5 w-3.5" />
            <span>NARRATIVE DIVERGENCE · 서사 분기 타임라인</span>
          </div>
          <h2 className="font-serif-kr text-xl font-bold text-[#f7f2e6] sm:text-2xl">
            원작의 전개 vs 내가 바꾼 대체 전개
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-[#b8bfce]">
          <GitCommitHorizontal className="h-3.5 w-3.5 text-[#d4af37]" />
          분기점: {scene.episodeOrTime}
        </span>
      </div>

      {/* 공통 기점 */}
      <div className="relative z-10 rounded-2xl border border-[#d4af37]/25 bg-[#090e18]/90 px-4 py-3 text-xs text-[#d6cebc]">
        <span className="mr-2 rounded-md bg-[#d4af37]/20 px-2 py-0.5 text-[10px] font-semibold text-[#f0d57c]">
          공통 기점
        </span>
        {scene.causality.cause}
      </div>

      {/* 줄기가 두 갈래로 갈라지는 선 (데스크톱 2열일 때만) */}
      <svg
        aria-hidden="true"
        className="hidden h-[72px] w-full lg:block"
        viewBox="0 0 1000 72"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <mask id={`canon-${maskId}`}>
            <path
              d="M500,30 C500,54 250,40 250,72"
              pathLength="1"
              stroke="white"
              strokeWidth="6"
              className={a('animate-draw')}
              style={ms(T.canonBranch, 700)}
            />
          </mask>
        </defs>
        <path
          d="M500,0 V30"
          pathLength="1"
          stroke="#d4af37"
          strokeOpacity="0.6"
          strokeWidth="2"
          className={a('animate-draw')}
          style={ms(T.trunk, 420)}
        />
        {/* 원작 줄기: 점선 (마스크로 그려지는 효과) */}
        <path
          d="M500,30 C500,54 250,40 250,72"
          stroke="#9ca4b8"
          strokeOpacity="0.7"
          strokeWidth="2"
          strokeDasharray="6 5"
          mask={`url(#canon-${maskId})`}
        />
        {/* 대체 줄기: 강조색 실선 */}
        <path
          d="M500,30 C500,54 750,40 750,72"
          pathLength="1"
          stroke={accent.stroke}
          strokeWidth="2.5"
          className={a('animate-draw')}
          style={ms(T.altBranch, 820)}
        />
        <circle cx="500" cy="30" r="5" fill="#0c111d" stroke="#e8c766" strokeWidth="2"
          className={a('animate-rise')} style={ms(T.canonBranch - 60)} />
      </svg>
      <div className="h-5 lg:hidden" />

      {/* 두 갈래 라인 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* 원작 라인 */}
        <div className={`rounded-2xl border border-white/10 bg-[#090e18]/75 p-5 ${a('animate-rise')}`} style={ms(T.canonBranch + 300)}>
          <div className="mb-4 flex items-center justify-between border-b border-white/8 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#9ca4b8]" />
              <span className="text-xs font-bold tracking-wide text-[#cfd5e2]">원작의 전개 라인 (CANON)</span>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] text-[#98a0b3]">
              기존 인과율
            </span>
          </div>

          <ol className="relative ml-2 space-y-4 pl-5">
            <span
              aria-hidden="true"
              className={`absolute top-0 bottom-0 left-0 border-l border-dashed border-[#6b7387]/50 ${a('animate-grow-y')}`}
              style={ms(T.canonRail, 600)}
            />
            {scene.originalTimeline.map((beat, idx) => (
              <li key={idx} className={`relative ${a('animate-rise')}`} style={ms(T.canonBeat + idx * 120)}>
                <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border border-[#9ca4b8] bg-[#090e18]" />
                <div className="text-[10px] font-semibold tracking-wider text-[#878fa2]">{beat.phase}</div>
                <div className="mt-0.5 text-sm font-semibold text-[#e2dcd0]">{beat.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-[#9fa7b9]">{beat.detail}</p>
              </li>
            ))}
          </ol>

          <div className={`mt-5 border-t border-white/8 pt-3.5 ${a('animate-rise')}`} style={ms(T.fates)}>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#8e96a8]">
              <Users className="h-3.5 w-3.5" />
              <span>원작 등장인물 서사</span>
            </div>
            <div className="space-y-1.5">
              {scene.originalFates.map((c) => (
                <div key={c.name} className="flex flex-wrap items-baseline gap-2 text-xs">
                  <span className="font-semibold text-[#d3cbb9]">{c.name}</span>
                  <span className="text-[#8e96a8]">{c.fate}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 대체 라인 */}
        <div
          className={`rounded-2xl border p-5 ${accent.border} ${accent.bg} ${a('animate-rise')}`}
          style={ms(T.altBranch + 420)}
        >
          <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${accent.dot}`} />
              <span className="text-xs font-bold tracking-wide text-[#f7f2e6]">내가 바꾼 대체 전개 라인 (RE:SCENE)</span>
            </div>
            <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${accent.badge}`}>
              <Sparkles className="h-2.5 w-2.5" />
              {alternative.shortTag}
            </span>
          </div>

          <ol className="relative ml-2 space-y-4 pl-5">
            <span
              aria-hidden="true"
              className={`absolute top-0 bottom-0 left-0 w-0.5 bg-[#d4af37]/50 ${a('animate-grow-y')}`}
              style={ms(T.altRail, T.altBeatGap * 3 + 200)}
            />
            {alternative.alternateTimeline.map((beat, idx) => (
              <li
                key={idx}
                className={`relative ${a('animate-rise')}`}
                style={ms(T.altBeat + idx * T.altBeatGap)}
              >
                <span className={`absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full ${accent.dot} ring-4 ring-[#0c111d]`} />
                <div className="text-[10px] font-semibold tracking-wider text-[#e0c472]">{beat.phase}</div>
                <div className="mt-0.5 text-sm font-semibold text-[#faf6ec]">{beat.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-[#cfd5e3]">{beat.detail}</p>
              </li>
            ))}
          </ol>

          <div className={`mt-5 border-t border-white/10 pt-3.5 ${a('animate-rise')}`} style={ms(T.fates)}>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#e6ca7a]">
              <Users className="h-3.5 w-3.5" />
              <span>변화된 등장인물 서사</span>
            </div>
            <div className="space-y-1.5">
              {alternative.alternateFates.map((c) => (
                <div key={c.name} className="flex flex-wrap items-baseline gap-2 text-xs">
                  <span className="font-semibold text-[#f5eedc]">{c.name}</span>
                  <span className="text-[#c8cfde]">{c.fate}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
