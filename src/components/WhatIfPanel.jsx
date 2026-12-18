import React from 'react'
import {
  GitFork,
  PenLine,
  Check,
  Sparkles,
  Scale,
  BookOpen,
  Play,
} from 'lucide-react'
import { CRITICS, CRITIC_ORDER } from '../data/critics'

export default function WhatIfPanel({
  scene,
  selectedAltId,
  customHypothesis,
  useCustom,
  selectedCritics,
  onSelectAlt,
  onChangeCustom,
  onFocusCustom,
  onToggleCritic,
  onSimulate,
}) {
  const canSimulate =
    selectedCritics.length > 0 &&
    (useCustom ? customHypothesis.trim().length >= 3 : Boolean(selectedAltId))

  return (
    <section
      id="what-if-panel"
      className="salon-card gold-shimmer-border mt-8 rounded-3xl p-6 sm:p-8 animate-fade-up"
    >
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-3 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e0c167]">
            <GitFork className="h-3.5 w-3.5" />
            <span>STEP 02 · ‘WHAT IF’ 장면 비틀기 패널</span>
          </div>
          <h2 className="font-serif-kr text-2xl font-bold text-[#f7f2e6]">
            「{scene.title}」의 역사를 어떻게 비틀겠습니까?
          </h2>
        </div>
        <span className="text-xs text-[#9198aa]">
          원작의 분기점에서 새로운 선택지를 고르거나 직접 가설을 입력하세요
        </span>
      </div>

      {/* Canon vs What-If Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Original Choice (원작의 선택지) */}
        <div className="lg:col-span-4">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#090e18]/90 p-5">
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-[#9aa2b5]">
                <BookOpen className="h-4 w-4 text-[#a8986b]" />
                <span>원작의 선택지 (CANON)</span>
              </div>
              <p className="font-serif-kr text-base font-semibold leading-relaxed text-[#e6dfd0]">
                “{scene.causality.originalChoice}”
              </p>
              <div className="mt-4 rounded-xl border border-white/6 bg-white/[0.02] p-3.5 text-xs leading-relaxed text-[#a8afbf]">
                <span className="mb-1 block text-[11px] font-semibold text-[#c5b37f]">
                  원작의 인과적 귀결
                </span>
                {scene.causality.consequence}
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-white/8 pt-3 text-[11px] text-[#7c8497]">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#b89f5d]" />
              <span>이 지점에서 서사가 새로운 평행선으로 분기됩니다</span>
            </div>
          </div>
        </div>

        {/* Right: '만약 ~했다면?' Alternative Choices + Custom 1-line Input */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-8">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#e8c766]">
                <Sparkles className="h-4 w-4" />
                <span>‘만약 ~했다면?’ 대체 선택지</span>
              </span>
              <span className="text-[11px] text-[#848c9f]">
                {scene.alternatives.length}개의 시나리오 준비됨
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {scene.alternatives.map((alt, idx) => {
                const active = !useCustom && selectedAltId === alt.id
                return (
                  <button
                    key={alt.id}
                    type="button"
                    onClick={() => onSelectAlt(alt.id)}
                    className={`group relative flex items-start gap-3.5 rounded-2xl border p-4 text-left transition cursor-pointer ${
                      active
                        ? 'border-[#d4af37]/75 bg-[#d4af37]/[0.11] shadow-[0_0_26px_-10px_rgba(212,175,55,0.45)]'
                        : 'border-white/10 bg-[#0d1424]/75 hover:border-[#d4af37]/40 hover:bg-[#121b2e]/90'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition ${
                        active
                          ? 'border-[#f0d57c] bg-[#d4af37] text-[#070a11]'
                          : 'border-white/15 bg-white/[0.04] text-[#9da4b6] group-hover:border-[#d4af37]/40'
                      }`}
                    >
                      {active ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-[#d4af37]/25 bg-[#d4af37]/10 px-2 py-0.5 text-[10px] font-semibold text-[#ecd07d]">
                          {alt.shortTag}
                        </span>
                        <span className="text-sm font-semibold text-[#f4efe2] sm:text-[15px]">
                          {alt.label}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#aab1c2]">
                        {alt.hypothesis}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Compact Custom 1-line Hypothesis Input */}
            <div
              className={`mt-3 rounded-2xl border px-4 py-3 transition ${
                useCustom
                  ? 'border-emerald-400/60 bg-emerald-500/[0.08]'
                  : 'border-white/10 bg-[#090e18]/75 hover:border-white/20'
              }`}
            >
              <label className="flex items-center gap-2 text-[11px] font-medium text-[#a4acc0]">
                <PenLine className="h-3.5 w-3.5 text-emerald-300" />
                <span>직접 한 줄 가설 입력 (선택 옵션)</span>
                {useCustom && (
                  <span className="ml-auto rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    사용자 가설 활성
                  </span>
                )}
              </label>
              <input
                type="text"
                value={customHypothesis}
                onFocus={onFocusCustom}
                onChange={(e) => onChangeCustom(e.target.value)}
                placeholder="예: 요한을 쏘지 않고 룽게 경부와 공조해 현장을 생중계했다면?"
                className="mt-2 w-full bg-transparent text-xs text-[#f2ede0] placeholder:text-[#687083] focus:outline-none sm:text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Philosopher Panel Toggle Chips + CTA */}
      <div className="mt-7 flex flex-col justify-between gap-5 border-t border-white/10 pt-6 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-[#d8ceb8]">
            <Scale className="h-3.5 w-3.5 text-[#d4af37]" />
            <span>초청할 AI 거장 평론가 패널 선택</span>
            <span className="text-[11px] font-normal text-[#80889b]">
              (최소 1명 이상 선택 · 현재 {selectedCritics.length}명)
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {CRITIC_ORDER.map((criticId) => {
              const critic = CRITICS[criticId]
              const active = selectedCritics.includes(criticId)
              return (
                <button
                  key={criticId}
                  type="button"
                  onClick={() => onToggleCritic(criticId)}
                  className={`inline-flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-left transition cursor-pointer ${
                    active
                      ? `${critic.bgClass} ${critic.borderClass} ${critic.textClass}`
                      : 'border-white/10 bg-white/[0.02] text-[#7a8295] hover:border-white/25 hover:text-[#b7bece]'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                      active
                        ? 'bg-black/35 text-current'
                        : 'bg-white/5 text-[#7a8295]'
                    }`}
                  >
                    {active ? <Check className="h-3 w-3" /> : critic.monogram}
                  </span>
                  <span className="text-xs font-semibold">{critic.name}</span>
                  <span className="hidden text-[11px] opacity-80 sm:inline">
                    · {critic.lens}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Primary Simulation CTA */}
        <button
          type="button"
          disabled={!canSimulate}
          onClick={onSimulate}
          className={`inline-flex shrink-0 items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-semibold transition ${
            canSimulate
              ? 'bg-gradient-to-r from-[#c89f2c] via-[#e2c05b] to-[#c89f2c] text-[#090c14] shadow-[0_14px_38px_-10px_rgba(212,175,55,0.6)] hover:brightness-110 cursor-pointer'
              : 'bg-white/10 text-[#6e7588] cursor-not-allowed'
          }`}
        >
          <Play className="h-4 w-4 fill-current" />
          <span>새로운 결말 시뮬레이션 &amp; 평론회 열기</span>
        </button>
      </div>
    </section>
  )
}
