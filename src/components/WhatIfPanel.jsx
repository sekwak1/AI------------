import React, { useMemo } from 'react'
import {
  GitFork,
  PenLine,
  Check,
  Sparkles,
  BookOpen,
  Play,
} from 'lucide-react'
import { buildCustomAlternative } from '../data/customHypothesisEngine'
import { resolveImageUrl } from '../data/works'
import { getMonsterStillUrl } from '../data/monsterStills'

export default function WhatIfPanel({
  work,
  scene,
  choices,
  selectedAltId,
  customHypothesis,
  useCustom,
  customOpen,
  onSelectAlt,
  onChangeCustom,
  onOpenCustom,
  onSimulate,
}) {
  const selectedChoice = choices.find((alt) => alt.id === selectedAltId) || null
  const reconstructed = useMemo(() => {
    if (!useCustom || customHypothesis.trim().length < 3) return null
    return buildCustomAlternative(work, scene, customHypothesis)
  }, [useCustom, customHypothesis, work, scene])

  const canSimulate = useCustom ? customHypothesis.trim().length >= 3 : Boolean(selectedAltId)

  return (
    <section
      id="what-if-panel"
      className="salon-card gold-shimmer-border mt-8 rounded-3xl p-6 sm:p-8 animate-fade-up"
    >
      <div className="mb-6 flex flex-col justify-between gap-3 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e0c167]">
            <GitFork className="h-3.5 w-3.5" />
            <span>STEP 02 · 장면의 갈림길</span>
          </div>
          <h2 className="font-serif-kr text-2xl font-bold text-[#f7f2e6]">
            「{scene.title}」에서 어떤 길을 고르겠습니까?
          </h2>
        </div>
        <span className="text-xs text-[#9198aa]">
          선택지 세 개 중 하나를 고르거나, 마음에 드는 길이 없으면 직접 쓰세요
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#090e18]/90 p-5">
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-[#9aa2b5]">
                <BookOpen className="h-4 w-4 text-[#a8986b]" />
                <span>원작의 선택</span>
              </div>
              <p className="font-serif-kr text-base font-semibold leading-relaxed text-[#e6dfd0]">
                “{scene.causality.originalChoice}”
              </p>
            </div>
            <p className="mt-5 border-t border-white/8 pt-3 text-[11px] text-[#7c8497]">
              이 지점에서 세 갈래 선택지가 열립니다
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-8">
          <div className="mb-1 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#e8c766]">
              <Sparkles className="h-4 w-4" />
              <span>만약 이렇게 했다면?</span>
            </span>
            <span className="text-[11px] text-[#848c9f]">선택지 {choices.length}개</span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {choices.map((alt, idx) => {
              const active = !useCustom && selectedAltId === alt.id
              const stillSrc = active ? resolveImageUrl(getMonsterStillUrl(work, alt)) : ''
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
                    {active && (
                      <>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#aab1c2]">
                          {alt.hypothesis}
                        </p>
                        {stillSrc ? (
                          <img
                            src={stillSrc}
                            alt={alt.shortTag}
                            className="mt-2 aspect-video w-full rounded-xl border border-[#d4af37]/20 object-cover"
                          />
                        ) : (
                          alt.alternateTimeline?.[0] && (
                            <p className="mt-2 rounded-xl border border-[#d4af37]/20 bg-black/20 px-3 py-2 text-xs leading-relaxed text-[#e6dfd0]">
                              <span className="mr-1.5 font-semibold text-[#f0d57c]">즉각적 여파</span>
                              {alt.alternateTimeline[0].detail}
                            </p>
                          )
                        )}
                      </>
                    )}
                  </div>
                </button>
              )
            })}
          </div>

          {!customOpen ? (
            <button
              type="button"
              onClick={onOpenCustom}
              className="rounded-2xl border border-dashed border-white/15 bg-[#090e18]/60 px-4 py-3 text-left text-sm text-[#c5ccdb] transition hover:border-emerald-400/40 hover:text-emerald-200 cursor-pointer"
            >
              마음에 드는 선택지가 없다 · 직접 써서 이 장면 재구성하기
            </button>
          ) : (
            <div
              className={`rounded-2xl border px-4 py-3 transition ${
                useCustom
                  ? 'border-emerald-400/60 bg-emerald-500/[0.08]'
                  : 'border-white/10 bg-[#090e18]/75'
              }`}
            >
              <label className="flex items-center gap-2 text-[11px] font-medium text-[#a4acc0]">
                <PenLine className="h-3.5 w-3.5 text-emerald-300" />
                <span>이 장면을 어떻게 바꾸고 싶은지 한 줄로 적어 주세요</span>
              </label>
              <input
                type="text"
                value={customHypothesis}
                onChange={(e) => onChangeCustom(e.target.value)}
                placeholder="예: 요한을 살린 뒤 텐마가 병원 밖으로 아이를 숨겼다면?"
                className="mt-2 w-full bg-transparent text-xs text-[#f2ede0] placeholder:text-[#687083] focus:outline-none sm:text-sm"
              />
              {reconstructed && (
                <div className="mt-3 rounded-xl border border-emerald-400/20 bg-black/20 p-3 text-xs leading-relaxed text-[#d5dbe8]">
                  <div className="mb-1 text-[11px] font-semibold text-emerald-300">
                    재구성된 장면 미리보기
                  </div>
                  <p>바뀐 선택: {reconstructed.label}</p>
                  <p className="mt-1">즉각적 여파: {reconstructed.alternateTimeline[0].detail}</p>
                  <p className="mt-1">
                    {reconstructed.alternateFates[0]?.name}: {reconstructed.alternateFates[0]?.fate}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-7 flex justify-end border-t border-white/10 pt-6">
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
          <span>이 선택이 미칠 영향 보기</span>
        </button>
      </div>

      {selectedChoice && !useCustom && (
        <p className="sr-only">선택된 가설 {selectedChoice.label}</p>
      )}
    </section>
  )
}
