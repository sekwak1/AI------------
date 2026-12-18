import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MessageSquareQuote, CornerDownRight, Sparkles, ChevronDown } from 'lucide-react'
import { CRITICS } from '../data/critics'

// 연출 타이밍(ms)
export const SALON_TIMING = {
  enterGap: 450, // 평론가 입장 간격
  countDelay: 350, // 입장 후 점수판이 돌기 시작하기까지
  countMs: 1000, // 점수 0 → 최종 점수
  flightMs: 750, // 반박 말풍선 비행
  afterHitMs: 450, // 맞은 뒤 다음 반박까지
}

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)

/** 0에서 target까지 올라가며 멈추는 점수판 숫자 */
function useCountUp(target, { run, delay }) {
  const [value, setValue] = useState(run ? 0 : target)
  useEffect(() => {
    if (!run) {
      setValue(target)
      return
    }
    setValue(0)
    let raf
    const timer = setTimeout(() => {
      const start = performance.now()
      const tick = (now) => {
        const t = Math.min(1, (now - start) / SALON_TIMING.countMs)
        setValue(Math.round(target * easeOutCubic(t)))
        if (t < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, delay)
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(raf)
    }
  }, [target, run, delay])
  return value
}

function ScoreBoard({ critic, score, run, delay }) {
  const value = useCountUp(score, { run, delay })
  return (
    <div className="mt-4 rounded-2xl border border-white/8 bg-[#090e18]/85 p-3.5">
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] font-medium text-[#9aa1b3]">평가 기준 점수</span>
        <div className="flex items-baseline gap-1">
          <span
            className={`font-serif-display text-3xl font-bold leading-none tabular-nums ${critic.textClass}`}
            aria-label={`${score}점`}
          >
            {value}
          </span>
          <span className="text-xs text-[#798194]">/ 100</span>
        </div>
      </div>
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/8">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${critic.barClass}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <p className="mt-2 text-[11px] leading-snug text-[#7e8699]">{critic.criterionDetail}</p>
    </div>
  )
}

/** 반박 순서: 백엔드 rebuttals 가 있으면 그것, 없으면(더미) critiques 의 1라운드 반박 */
function buildSequence(critiques, rebuttals, selected) {
  const list = rebuttals?.length
    ? rebuttals
    : selected
        .filter((id) => critiques[id]?.rebuttalTo)
        .map((id) => ({ round: 1, from: id, to: critiques[id].rebuttalTo, text: critiques[id].rebuttal }))
  return list.filter((r) => selected.includes(r.from))
}

const keyOf = (r) => `${r.round}-${r.from}`

/**
 * phase: 'waiting'(아직 입장 전) → 'enter'(한 명씩 입장, 점수판) → 'debate'(반박 말풍선) → 'done'
 * animate=false 면 바로 최종 화면.
 */
export default function CriticsSalon({
  selectedCritics,
  critiques,
  rebuttals = [],
  animate = false,
  phase = 'done',
  onEntered,
  onDebated,
}) {
  const [focusedCriticId, setFocusedCriticId] = useState(null)
  const [expanded, setExpanded] = useState(() => new Set())
  const [revealed, setRevealed] = useState(() => new Set())
  const [flight, setFlight] = useState(null)
  const cardRefs = useRef({})
  const bubbleRef = useRef(null)
  const cbRef = useRef({ onEntered, onDebated })
  cbRef.current = { onEntered, onDebated }

  const ids = selectedCritics.filter((id) => CRITICS[id] && critiques[id])
  const sequence = useMemo(
    () => buildSequence(critiques, rebuttals, ids),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [critiques, rebuttals, ids.join(',')]
  )
  const effectivePhase = animate ? phase : 'done'
  const allRevealed = effectivePhase === 'done'

  // 입장 + 점수판이 끝나면 onEntered
  useEffect(() => {
    if (effectivePhase !== 'enter') return
    const total = (ids.length - 1) * SALON_TIMING.enterGap + SALON_TIMING.countDelay + SALON_TIMING.countMs + 200
    const t = setTimeout(() => cbRef.current.onEntered?.(), total)
    return () => clearTimeout(t)
  }, [effectivePhase, ids.length])

  // 반박: 말풍선이 상대 카드로 날아가 부딪히고, 맞은 카드가 흔들림
  useEffect(() => {
    if (effectivePhase !== 'debate') return
    setRevealed(new Set())
    let cancelled = false
    const timers = []
    const wait = (ms) => new Promise((res) => timers.push(setTimeout(res, ms)))
    ;(async () => {
      await wait(250)
      for (const r of sequence) {
        if (cancelled) return
        if (!ids.includes(r.to)) {
          // 고르지 않은 평론가에게 한 반박은 날리지 않고 바로 보여준다
          setRevealed((prev) => new Set(prev).add(keyOf(r)))
          continue
        }
        setFlight({ ...r, id: `${keyOf(r)}-${Date.now()}` })
        await wait(SALON_TIMING.flightMs)
        if (cancelled) return
        setFlight(null)
        cardRefs.current[r.to]?.animate(
          [
            { transform: 'translateX(0)' },
            { transform: 'translateX(-7px) rotate(-0.6deg)' },
            { transform: 'translateX(6px) rotate(0.5deg)' },
            { transform: 'translateX(-4px)' },
            { transform: 'translateX(2px)' },
            { transform: 'translateX(0)' },
          ],
          { duration: 460, easing: 'cubic-bezier(0.36, 0.07, 0.19, 0.97)' }
        )
        setRevealed((prev) => new Set(prev).add(keyOf(r)))
        await wait(SALON_TIMING.afterHitMs)
      }
      if (!cancelled) cbRef.current.onDebated?.()
    })()
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
      setFlight(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectivePhase, sequence])

  // 말풍선 비행 (Web Animations API)
  useLayoutEffect(() => {
    if (!flight || !bubbleRef.current) return
    const from = cardRefs.current[flight.from]?.getBoundingClientRect()
    const to = cardRefs.current[flight.to]?.getBoundingClientRect()
    if (!from || !to) return
    const bw = bubbleRef.current.offsetWidth
    const bh = bubbleRef.current.offsetHeight
    const x0 = from.left + from.width / 2 - bw / 2
    const y0 = from.top + from.height * 0.72 - bh / 2
    const x1 = to.left + to.width / 2 - bw / 2
    const y1 = to.top + to.height * 0.35 - bh / 2
    const lift = Math.min(90, Math.abs(x1 - x0) * 0.18) + 30
    bubbleRef.current.animate(
      [
        { transform: `translate(${x0}px, ${y0}px) scale(0.5)`, opacity: 0 },
        { transform: `translate(${x0}px, ${y0 - 18}px) scale(1)`, opacity: 1, offset: 0.18 },
        { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - lift}px) scale(1.02)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${x1}px, ${y1}px) scale(0.92)`, opacity: 1, offset: 0.9 },
        { transform: `translate(${x1}px, ${y1}px) scale(1.25)`, opacity: 0 },
      ],
      { duration: SALON_TIMING.flightMs, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', fill: 'forwards' }
    )
  }, [flight])

  const toggleExpanded = (id) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const gridCols =
    ids.length === 1 ? 'lg:grid-cols-1 max-w-2xl mx-auto' : ids.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'

  const flyingFrom = flight && CRITICS[flight.from]
  const flyingTo = flight && CRITICS[flight.to]

  return (
    <section className="mt-8">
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
          {effectivePhase === 'waiting'
            ? '평론가들이 입장을 기다리는 중…'
            : effectivePhase === 'enter'
            ? '평론가 입장 중…'
            : effectivePhase === 'debate'
            ? '반박이 오가는 중…'
            : '카드를 누르면 평론 전문이 펼쳐집니다'}
        </p>
      </div>

      <div className={`grid grid-cols-1 gap-5 ${gridCols}`}>
        {ids.map((criticId, idx) => {
          const critic = CRITICS[criticId]
          const review = critiques[criticId]
          const targetCritic = CRITICS[review.rebuttalTo]
          const targetInSalon = ids.includes(review.rebuttalTo)
          const isHighlighted = focusedCriticId === criticId
          const isOpen = expanded.has(criticId)
          const enterDelay = idx * SALON_TIMING.enterGap
          const r1Shown = allRevealed || revealed.has(`1-${criticId}`)
          const laterRounds = sequence.filter((r) => r.round > 1 && r.from === criticId)

          return (
            <article
              key={criticId}
              ref={(el) => (cardRefs.current[criticId] = el)}
              onClick={() => toggleExpanded(criticId)}
              aria-expanded={isOpen}
              className={`salon-card flex flex-col justify-between rounded-3xl p-5 transition-[border-color,box-shadow] duration-300 cursor-pointer ${
                isHighlighted
                  ? 'border-[#d4af37]/80 ring-2 ring-[#d4af37]/35 shadow-[0_24px_55px_-16px_rgba(212,175,55,0.3)]'
                  : 'hover:border-white/20'
              } ${
                effectivePhase === 'waiting' ? 'invisible' : animate && effectivePhase === 'enter' ? 'animate-critic-enter' : ''
              }`}
              style={{ '--delay': `${enterDelay}ms` }}
            >
              <div>
                {/* 이름 / 사상 렌즈 */}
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

                {/* 점수판: 0에서 올라가며 멈춤 */}
                <ScoreBoard
                  critic={critic}
                  score={review.score}
                  run={animate && effectivePhase === 'enter'}
                  delay={enterDelay + SALON_TIMING.countDelay}
                />

                {/* 핵심 비판 한 줄 (항상) + 평론 전문 (접힘) */}
                <div className="mt-4">
                  <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a39a84]">
                    핵심 비판 한 줄
                  </div>
                  <blockquote
                    className={`border-l-2 pl-3 font-serif-kr text-[14px] font-semibold leading-relaxed text-[#f4eee0] ${critic.borderClass}`}
                  >
                    “{review.headline}”
                  </blockquote>

                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="mt-3 text-xs leading-relaxed text-[#c3c9d6]">{review.analysis}</p>
                    </div>
                  </div>
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#8f96a8]">
                    <ChevronDown className={`h-3 w-3 transition ${isOpen ? 'rotate-180' : ''}`} />
                    {isOpen ? '평론 접기' : '평론 전문 펼치기'}
                  </span>
                </div>
              </div>

              {/* 다른 평론가에 대한 반박 */}
              {targetCritic && (
                <div className="mt-5 rounded-2xl border border-white/10 bg-[#0b1120]/95 p-3.5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (targetInSalon) setFocusedCriticId((prev) => (prev === targetCritic.id ? null : targetCritic.id))
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                        targetInSalon
                          ? `${targetCritic.bgClass} ${targetCritic.borderClass} ${targetCritic.textClass} hover:brightness-125 cursor-pointer`
                          : 'border-white/10 bg-white/5 text-[#9aa1b2] cursor-default'
                      }`}
                    >
                      <CornerDownRight className="h-3 w-3" />
                      <span>{targetCritic.shortName}에게 반박</span>
                      {!targetInSalon && <span className="text-[10px] font-normal opacity-75">(외부 논점)</span>}
                    </button>
                    <span className="text-[10px] uppercase tracking-wider text-[#6e7689]">REBUTTAL</span>
                  </div>
                  {r1Shown ? (
                    <p className={`text-xs leading-relaxed text-[#d4d9e5] ${allRevealed ? '' : 'animate-fade-up'}`}>
                      {review.rebuttal}
                    </p>
                  ) : (
                    <p className="text-xs text-[#5f6779]">반박을 준비하는 중…</p>
                  )}

                  {laterRounds.map((r) =>
                    allRevealed || revealed.has(keyOf(r)) ? (
                      <div key={keyOf(r)} className={`mt-3 border-t border-white/8 pt-2.5 ${allRevealed ? '' : 'animate-fade-up'}`}>
                        <div className="mb-1 text-[10px] font-semibold text-[#a39a84]">
                          {r.round}라운드 · {CRITICS[r.to]?.shortName}에게
                        </div>
                        <p className="text-xs leading-relaxed text-[#c3c9d6]">{r.text}</p>
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </article>
          )
        })}
      </div>

      {/* 날아가는 반박 말풍선: 조상 요소의 transform 영향을 받지 않도록 body 로 portal */}
      {flight && flyingFrom && flyingTo && createPortal(
        <div
          ref={bubbleRef}
          aria-hidden="true"
          className={`pointer-events-none fixed top-0 left-0 z-50 max-w-[240px] rounded-2xl rounded-bl-sm border px-3 py-2 text-[11px] leading-snug shadow-[0_18px_40px_-12px_rgba(0,0,0,0.9)] backdrop-blur-md ${flyingFrom.borderClass} bg-[#0d1322]/95`}
          style={{ opacity: 0 }}
        >
          <div className={`mb-0.5 text-[10px] font-semibold ${flyingFrom.textClass}`}>
            {flyingFrom.shortName} → {flyingTo.shortName}
            {flight.round > 1 && <span className="ml-1 text-[#a39a84]">· {flight.round}R</span>}
          </div>
          <div className="line-clamp-2 text-[#e8e2d3]">{flight.text}</div>
        </div>,
        document.body
      )}
    </section>
  )
}
