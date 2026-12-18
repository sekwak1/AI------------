import React from 'react'
import {
  ArrowLeft,
  GitBranch,
  GitCommitHorizontal,
  Users,
  Sparkles,
} from 'lucide-react'
import AtmosphereRadarChart from './AtmosphereRadarChart'
import EndingBadgeCard from './EndingBadgeCard'
import CriticsSalon from './CriticsSalon'
import AgentLogPanel from './AgentLogPanel'

const ACCENT_LINE = {
  gold: {
    border: 'border-[#d4af37]/45',
    bg: 'bg-[#d4af37]/[0.07]',
    dot: 'bg-[#e8c766]',
    badge: 'bg-[#d4af37]/20 text-[#f3d98b] border-[#d4af37]/40',
  },
  emerald: {
    border: 'border-emerald-400/45',
    bg: 'bg-emerald-500/[0.07]',
    dot: 'bg-emerald-400',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
  },
  crimson: {
    border: 'border-rose-400/45',
    bg: 'bg-rose-500/[0.07]',
    dot: 'bg-rose-400',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
  },
}

export default function ResultDashboard({
  work,
  scene,
  alternative,
  selectedCritics,
  isSaved,
  onBackToTwist,
  onQuickSwitchAlternative,
  onSaveToCodex,
  onOpenCodex,
}) {
  const accentStyle = ACCENT_LINE[alternative.badge.accent] || ACCENT_LINE.gold

  const scores = selectedCritics
    .map((id) => alternative.critiques[id]?.score)
    .filter((s) => typeof s === 'number')
  const averageScore = scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Top Control & Quick Twist Switcher */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center">
        <div>
          <button
            type="button"
            onClick={onBackToTwist}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#b5bece] transition hover:text-[#f0d57c] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>장면 선택 &amp; ‘What If’ 패널로 돌아가기</span>
          </button>
          <h1 className="font-serif-kr text-2xl font-bold text-[#f7f2e6] sm:text-3xl">
            《{work.title}》 · 「{scene.title}」 대체 결말 리포트
          </h1>
          <p className="mt-1 text-xs text-[#a5acbe] sm:text-sm">
            선택된 가설: <span className="font-medium text-[#f0d57c]">“{alternative.label}”</span>
          </p>
        </div>

        {/* Live Switcher between preset alternatives of this scene */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-[#80889b]">다른 분기 비교:</span>
          {scene.alternatives.map((alt) => {
            const active = alt.id === alternative.id
            return (
              <button
                key={alt.id}
                type="button"
                onClick={() => onQuickSwitchAlternative(alt)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'border-[#d4af37]/60 bg-[#d4af37]/20 text-[#f3d98b]'
                    : 'border-white/10 bg-white/[0.03] text-[#9aa1b3] hover:border-white/25 hover:text-[#ece8df]'
                }`}
              >
                {alt.shortTag}
              </button>
            )
          })}
        </div>
      </div>

      {/* TOP SECTION: 서사 분기 타임라인 (Narrative Divergence Timeline) */}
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

        {/* Turning Point Origin Anchor */}
        <div className="mb-5 rounded-2xl border border-[#d4af37]/25 bg-[#090e18]/90 px-4 py-3 text-xs text-[#d6cebc]">
          <span className="mr-2 rounded-md bg-[#d4af37]/20 px-2 py-0.5 text-[10px] font-semibold text-[#f0d57c]">
            공통 기점
          </span>
          {scene.causality.cause}
        </div>

        {/* Parallel Diverging Tracks */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Track A: Original Canon Line */}
          <div className="rounded-2xl border border-white/10 bg-[#090e18]/75 p-5">
            <div className="mb-4 flex items-center justify-between border-b border-white/8 pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#9ca4b8]" />
                <span className="text-xs font-bold tracking-wide text-[#cfd5e2]">
                  원작의 전개 라인 (CANON)
                </span>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] text-[#98a0b3]">
                기존 인과율
              </span>
            </div>

            <ol className="relative ml-2 space-y-4 border-l border-dashed border-[#6b7387]/50 pl-5">
              {scene.originalTimeline.map((beat, idx) => (
                <li key={idx} className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border border-[#9ca4b8] bg-[#090e18]" />
                  <div className="text-[10px] font-semibold tracking-wider text-[#878fa2]">
                    {beat.phase}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[#e2dcd0]">
                    {beat.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#9fa7b9]">
                    {beat.detail}
                  </p>
                </li>
              ))}
            </ol>

            {/* Original Character Fates */}
            <div className="mt-5 border-t border-white/8 pt-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#8e96a8]">
                <Users className="h-3.5 w-3.5" />
                <span>원작 등장인물 서사</span>
              </div>
              <div className="space-y-1.5">
                {scene.originalFates.map((c) => (
                  <div
                    key={c.name}
                    className="flex flex-wrap items-baseline gap-2 text-xs"
                  >
                    <span className="font-semibold text-[#d3cbb9]">{c.name}</span>
                    <span className="text-[#8e96a8]">{c.fate}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Track B: User's Alternate Line */}
          <div
            className={`rounded-2xl border p-5 ${accentStyle.border} ${accentStyle.bg}`}
          >
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${accentStyle.dot}`} />
                <span className="text-xs font-bold tracking-wide text-[#f7f2e6]">
                  내가 바꾼 대체 전개 라인 (RE:SCENE)
                </span>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${accentStyle.badge}`}
              >
                <Sparkles className="h-2.5 w-2.5" />
                {alternative.shortTag}
              </span>
            </div>

            <ol className="relative ml-2 space-y-4 border-l-2 border-[#d4af37]/50 pl-5">
              {alternative.alternateTimeline.map((beat, idx) => (
                <li key={idx} className="relative">
                  <span
                    className={`absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full ${accentStyle.dot} ring-4 ring-[#0c111d]`}
                  />
                  <div className="text-[10px] font-semibold tracking-wider text-[#e0c472]">
                    {beat.phase}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[#faf6ec]">
                    {beat.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#cfd5e3]">
                    {beat.detail}
                  </p>
                </li>
              ))}
            </ol>

            {/* Alternate Character Fates */}
            <div className="mt-5 border-t border-white/10 pt-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#e6ca7a]">
                <Users className="h-3.5 w-3.5" />
                <span>변화된 등장인물 서사</span>
              </div>
              <div className="space-y-1.5">
                {alternative.alternateFates.map((c) => (
                  <div
                    key={c.name}
                    className="flex flex-wrap items-baseline gap-2 text-xs"
                  >
                    <span className="font-semibold text-[#f5eedc]">{c.name}</span>
                    <span className="text-[#c8cfde]">{c.fate}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MIDDLE SECTION: Left Radar Chart + Right Title Badge Card */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <AtmosphereRadarChart
            originalRadar={scene.originalRadar}
            alternateRadar={alternative.radar}
            accent={alternative.badge.accent}
          />
        </div>
        <div className="lg:col-span-5">
          <EndingBadgeCard
            badge={alternative.badge}
            averageScore={averageScore}
            criticCount={selectedCritics.length}
            isSaved={isSaved}
            onSaveToCodex={onSaveToCodex}
            onOpenCodex={onOpenCodex}
          />
        </div>
      </section>

      {/* BOTTOM SECTION: AI Masters Salon Multi-Agent Debate */}
      <CriticsSalon
        selectedCritics={selectedCritics}
        critiques={alternative.critiques}
        rebuttals={alternative.rebuttals}
      />

      {/* AI 판단 로그 (백엔드 agent_log) */}
      <AgentLogPanel log={alternative.agent_log} fallbackReason={alternative.fallbackReason} />
    </div>
  )
}
