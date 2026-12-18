import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, RotateCcw, FastForward } from 'lucide-react'
import AtmosphereRadarChart from './AtmosphereRadarChart'
import EndingBadgeCard from './EndingBadgeCard'
import CriticsSalon from './CriticsSalon'
import AgentLogPanel from './AgentLogPanel'
import DivergenceTimeline from './DivergenceTimeline'
import useReducedMotion from '../hooks/useReducedMotion'

// 결과 연출 순서: 분기 타임라인 → 레이더 변형 → 평론가 입장 → 반박 → 칭호 카드
const STEP = { TIMELINE: 0, RADAR: 1, ENTER: 2, DEBATE: 3, BADGE: 4, DONE: 5 }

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
  const reduced = useReducedMotion()
  const [step, setStep] = useState(reduced ? STEP.DONE : STEP.TIMELINE)
  const [playId, setPlayId] = useState(0)
  const animate = !reduced && step < STEP.DONE

  // 새 결과가 오면 처음부터 연출
  useEffect(() => {
    setStep(reduced ? STEP.DONE : STEP.TIMELINE)
  }, [alternative, reduced])

  const next = useCallback((from) => setStep((s) => (s === from ? from + 1 : s)), [])
  const done = useMemo(
    () => ({
      timeline: () => next(STEP.TIMELINE),
      radar: () => next(STEP.RADAR),
      entered: () => next(STEP.ENTER),
      debated: () => next(STEP.DEBATE),
      badge: () => next(STEP.BADGE),
    }),
    [next]
  )

  const replay = () => {
    setPlayId((n) => n + 1)
    setStep(STEP.TIMELINE)
    userScrolledRef.current = false
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const skip = () => setStep(STEP.DONE)

  // 연출 중에는 지금 등장하는 섹션으로 따라 내려가되, 사용자가 직접 스크롤하면 멈춘다
  const middleRef = useRef(null)
  const salonRef = useRef(null)
  const userScrolledRef = useRef(false)
  useEffect(() => {
    if (!animate) return
    const stop = () => (userScrolledRef.current = true)
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchmove', stop, { passive: true })
    window.addEventListener('keydown', stop)
    return () => {
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchmove', stop)
      window.removeEventListener('keydown', stop)
    }
  }, [animate])
  useEffect(() => {
    if (!animate || userScrolledRef.current) return
    const target =
      step === STEP.RADAR || step === STEP.BADGE ? middleRef.current : step === STEP.ENTER ? salonRef.current : null
    if (!target) return
    const top = target.getBoundingClientRect().top + window.scrollY - 88
    window.scrollTo({ top, behavior: 'smooth' })
  }, [step, animate])

  const salonPhase =
    step < STEP.ENTER ? 'waiting' : step === STEP.ENTER ? 'enter' : step === STEP.DEBATE ? 'debate' : 'done'
  const playKey = `${alternative.id}-${playId}`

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
          {!reduced &&
            (animate ? (
              <button
                type="button"
                onClick={skip}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-medium text-[#9aa1b3] transition hover:border-white/25 hover:text-[#ece8df] cursor-pointer"
              >
                <FastForward className="h-3 w-3" />
                연출 건너뛰기
              </button>
            ) : (
              <button
                type="button"
                onClick={replay}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 px-3 py-1 text-xs font-medium text-[#f0d57c] transition hover:bg-[#d4af37]/20 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                연출 다시 보기
              </button>
            ))}
          <span className="mx-1 h-4 w-px bg-white/10" aria-hidden="true" />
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

      {/* TOP SECTION: 서사 분기 타임라인 — 원작 줄기에서 대체 줄기가 갈라지며 그려짐 */}
      <DivergenceTimeline
        key={`tl-${playKey}`}
        scene={scene}
        alternative={alternative}
        animate={animate}
        onDone={done.timeline}
      />

      {/* MIDDLE SECTION: Left Radar Chart + Right Title Badge Card */}
      <section ref={middleRef} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <AtmosphereRadarChart
            key={`radar-${playKey}`}
            originalRadar={scene.originalRadar}
            alternateRadar={alternative.radar}
            accent={alternative.badge.accent}
            animate={animate}
            active={step >= STEP.RADAR}
            onDone={done.radar}
          />
        </div>
        <div className="lg:col-span-5">
          <EndingBadgeCard
            key={`badge-${playKey}`}
            animate={animate}
            revealed={step >= STEP.BADGE}
            onDone={done.badge}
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
      <div ref={salonRef}>
        <CriticsSalon
          key={`salon-${playKey}`}
          selectedCritics={selectedCritics}
          critiques={alternative.critiques}
          rebuttals={alternative.rebuttals}
          animate={animate}
          phase={salonPhase}
          onEntered={done.entered}
          onDebated={done.debated}
        />
      </div>

      {/* AI 판단 로그 (백엔드 agent_log) */}
      <AgentLogPanel log={alternative.agent_log} fallbackReason={alternative.fallbackReason} />
    </div>
  )
}
