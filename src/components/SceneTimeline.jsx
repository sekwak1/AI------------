import React, { useState } from 'react'
import { GitBranch, Eye, ArrowRight, CheckCircle2, ChevronDown } from 'lucide-react'
import SceneVisual from './SceneVisual'

function oneLineSummary(summary) {
  if (!summary) return ''
  const first = summary.split(/(?<=[.!?。]|다\.)\s+/)[0] || summary
  return first.length > 72 ? `${first.slice(0, 72)}…` : first
}

const ACCENT_MAP = {
  gold: {
    pill: 'border-[#d4af37]/35 bg-[#d4af37]/12 text-[#f0d57c]',
    rail: 'from-[#d4af37]/50 via-[#d4af37]/25 to-[#d4af37]/50',
    dotActive: 'bg-[#d4af37] ring-[#d4af37]/35',
  },
  emerald: {
    pill: 'border-emerald-400/35 bg-emerald-500/12 text-emerald-300',
    rail: 'from-emerald-400/50 via-[#d4af37]/25 to-emerald-400/50',
    dotActive: 'bg-emerald-400 ring-emerald-400/35',
  },
  crimson: {
    pill: 'border-rose-400/35 bg-rose-500/12 text-rose-300',
    rail: 'from-rose-400/50 via-[#d4af37]/25 to-rose-400/50',
    dotActive: 'bg-rose-400 ring-rose-400/35',
  },
}

export default function SceneTimeline({ work, selectedSceneId, onSelectScene }) {
  const theme = ACCENT_MAP[work.accent] || ACCENT_MAP.gold
  const [expandedSceneId, setExpandedSceneId] = useState(null)

  return (
    <section className="animate-fade-up">
      <style>{`
        @keyframes monsterKenBurns {
          0% { transform: scale(1) translate3d(0, 0, 0); }
          100% { transform: scale(1.08) translate3d(-1.5%, -1%, 0); }
        }
        @keyframes monsterLightFlicker {
          0%, 100% { opacity: 0.08; }
          42% { opacity: 0.2; }
          58% { opacity: 0.1; }
          73% { opacity: 0.18; }
        }
        .monster-kenburns-image {
          animation: monsterKenBurns 16s ease-in-out infinite alternate;
          transform-origin: 62% 42%;
        }
        .monster-light-flicker {
          background: radial-gradient(ellipse 55% 45% at 62% 18%, rgba(255, 244, 210, 0.55), transparent 70%);
          animation: monsterLightFlicker 5.5s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .monster-kenburns-image,
          .monster-light-flicker {
            animation: none;
          }
        }
      `}</style>
      {/* Work Archive Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
        <div>
          <div className="mb-2.5 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wider ${theme.pill}`}
            >
              {work.archiveCode}
            </span>
            <span className="text-xs text-[#9198aa]">
              {work.year} · {work.genre || work.medium} · 감독 {work.director}
            </span>
          </div>

          <h1 className="font-serif-kr text-3xl font-bold tracking-tight text-[#f6f1e4] sm:text-4xl">
            《{work.title}》
            <span className="ml-3 font-serif-display text-xl font-normal italic text-[#9c947f] sm:text-2xl">
              {work.originalTitle}
            </span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#b5bac8]">
            {work.tagline}
          </p>
        </div>

        <div className="shrink-0 text-left md:text-right">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#c8b275]">
            STEP 01 · SELECT TURNING POINT
          </div>
          <p className="mt-1 text-xs text-[#8f96a8]">
            비틀고 싶은 핵심 분기점 명장면 하나를 선택하세요
          </p>
        </div>
      </div>

      {/* Horizontal Timeline Rail (Desktop) */}
      <div className="relative">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-[22px] right-12 left-12 hidden h-px bg-gradient-to-r lg:block ${theme.rail}`}
        />

        {/* 3 Horizontal Timeline Cards */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {work.scenes.map((scene, idx) => {
            const isSelected = scene.id === selectedSceneId
            const isExpanded = expandedSceneId === scene.id
            return (
              <div key={scene.id} className="flex flex-col">
                {/* Timeline Node Indicator */}
                <div className="mb-3 flex items-center gap-2.5 px-1">
                  <span
                    className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition ${
                      isSelected
                        ? `${theme.dotActive} border-white/40 text-[#070a11] ring-4`
                        : 'border-[#d4af37]/30 bg-[#0d1322] text-[#d9c17c]'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold tracking-[0.18em] text-[#c8b06f]">
                      {scene.indexLabel}
                    </div>
                    <div className="truncate text-xs text-[#9097aa]">
                      {scene.episodeOrTime}
                    </div>
                  </div>
                </div>

                {/* Scene Card */}
                <div
                  className={`salon-card salon-card-hover group flex h-full flex-col justify-between rounded-2xl p-5 text-left ${
                    isSelected
                      ? 'border-[#d4af37]/70 ring-1 ring-[#d4af37]/40 shadow-[0_20px_50px_-18px_rgba(212,175,55,0.28)]'
                      : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectScene(scene)}
                    className="flex flex-1 flex-col text-left cursor-pointer"
                  >
                    <SceneVisual
                      work={work}
                      scene={scene}
                      alt={`${work.title} · ${scene.title}`}
                      className="-mx-5 -mt-5 mb-4 h-44 rounded-t-2xl"
                      kenBurns={scene.id === 'mn-scene-1'}
                      flicker={scene.id === 'mn-scene-1'}
                    />

                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-serif-kr text-lg font-semibold leading-snug text-[#f5efe0] group-hover:text-[#f2d684] transition">
                        {scene.title}
                      </h2>
                      {isSelected && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#d4af37]/20 px-2 py-0.5 text-[10px] font-semibold text-[#f3d98b]">
                          <CheckCircle2 className="h-3 w-3" />
                          선택됨
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-[13px] leading-relaxed text-[#cfd4e0]">
                      {oneLineSummary(scene.summary)}
                    </p>
                  </button>

                  {isExpanded && (
                    <div className="mt-4 space-y-4">
                      <div className="rounded-xl border border-white/6 bg-white/[0.025] p-3">
                        <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#d9be74]">
                          <Eye className="h-3 w-3" />
                          <span>연출 · 상징의 철학적 의미</span>
                        </div>
                        <p className="text-xs leading-relaxed text-[#b9bfd0]">
                          {scene.symbolism}
                        </p>
                      </div>

                      <div className="space-y-2 border-t border-white/8 pt-3.5 text-xs">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-emerald-300/90">
                          <GitBranch className="h-3 w-3" />
                          <span>원작 인과관계</span>
                        </div>
                        <div className="grid grid-cols-[44px_1fr] gap-y-1.5 text-[12px]">
                          <span className="text-[#81899c]">발단</span>
                          <span className="text-[#c8cedb]">{scene.causality.cause}</span>
                          <span className="text-[#d4af37]">선택</span>
                          <span className="font-medium text-[#f0e6ce]">
                            {scene.causality.originalChoice}
                          </span>
                          <span className="text-rose-300/90">귀결</span>
                          <span className="text-[#b8bfce]">{scene.causality.consequence}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/8 pt-3.5 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSceneId((prev) => (prev === scene.id ? null : scene.id))
                      }
                      className="inline-flex items-center gap-1 text-[#9aa1b2] transition hover:text-[#f0d57c] cursor-pointer"
                    >
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition ${isExpanded ? 'rotate-180' : ''}`}
                      />
                      <span>{isExpanded ? '장면 접기' : '장면 자세히'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectScene(scene)}
                      className={`inline-flex items-center gap-1 cursor-pointer ${
                        isSelected ? 'text-[#f0d57c]' : 'text-[#9aa1b2] group-hover:text-[#ece6d8]'
                      }`}
                    >
                      <span>{isSelected ? '선택지 고르는 중' : '이 장면 비틀기'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
