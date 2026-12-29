import React, { useState } from 'react'
import {
  ArrowLeft,
  GitBranch,
  GitCommitHorizontal,
  Users,
  Sparkles,
  ChevronDown,
  RotateCcw,
  Swords,
  Copy,
  Check,
  DoorOpen,
} from 'lucide-react'
import AtmosphereRadarChart from './AtmosphereRadarChart'
import EndingBadgeCard from './EndingBadgeCard'
import CriticsSalon from './CriticsSalon'
import AlignmentChart from './AlignmentChart'
import { CRITICS, getCriticOrder } from '../data/critics'
import { WORKS, resolveImageUrl } from '../data/works'

function recommendWorks(currentId, count = 4) {
  const others = WORKS.filter((work) => work.id !== currentId)
  const featured = others.slice(0, 5)
  const rest = others.filter((work) => !featured.some((item) => item.id === work.id))
  return [...featured, ...rest].slice(0, count)
}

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
  choices,
  selectedCritics,
  userVerdict,
  isSaved,
  onBackToTwist,
  onReplayChoices,
  onReplayOpposite,
  onQuickSwitchAlternative,
  onSaveToCodex,
  onOpenCodex,
  onSelectWork,
}) {
  const [showDeep, setShowDeep] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showExit, setShowExit] = useState(false)
  const accentStyle = ACCENT_LINE[alternative.badge.accent] || ACCENT_LINE.gold
  const activeCritics = getCriticOrder(alternative)
  const votedCritic = userVerdict ? CRITICS[userVerdict.votedCriticId] : null

  const shareCardText = [
    'Re:Scene 나의 평결',
    `《${work.title}》 · 「${scene.title}」`,
    `내가 고른 길: ${alternative.label}`,
    userVerdict ? `평결: ${userVerdict.title}` : null,
    userVerdict?.alignment ? `성향: ${userVerdict.alignment.nameKo} (${userVerdict.alignment.nameEn})` : null,
    votedCritic ? `내가 선 편: ${votedCritic.name}` : null,
    userVerdict?.summary || null,
  ]
    .filter(Boolean)
    .join('\n')

  const handleCopyShareCard = async () => {
    let ok = false
    try {
      await navigator.clipboard.writeText(shareCardText)
      ok = true
    } catch {
      const field = document.createElement('textarea')
      field.value = shareCardText
      field.setAttribute('readonly', '')
      field.style.position = 'fixed'
      field.style.left = '-9999px'
      document.body.appendChild(field)
      field.select()
      ok = document.execCommand('copy')
      document.body.removeChild(field)
    }
    if (!ok) {
      setCopied(false)
      return
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const scores = activeCritics
    .map((id) => alternative.critiques[id]?.score)
    .filter((s) => typeof s === 'number')
  const averageScore = scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0

  const comparisonChoices = [
    ...(choices || scene.alternatives),
    ...(alternative.isCustom ? [alternative] : []),
  ]

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center">
        <div>
          <button
            type="button"
            onClick={onBackToTwist}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#b5bece] transition hover:text-[#f0d57c] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>장면 선택으로 돌아가기</span>
          </button>
          <h1 className="font-serif-kr text-2xl font-bold text-[#f7f2e6] sm:text-3xl">
            《{work.title}》 · 「{scene.title}」
          </h1>
          <p className="mt-1 text-xs text-[#a5acbe] sm:text-sm">
            선택된 가설: <span className="font-medium text-[#f0d57c]">“{alternative.label}”</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-[#80889b]">다른 분기 비교:</span>
          {comparisonChoices.map((alt) => {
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

      {userVerdict && (
        <section className="salon-card gold-shimmer-border rounded-3xl p-6 sm:p-7">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d8be72]">
            나의 평결
          </div>
          <h2 className="mt-2 font-serif-kr text-2xl font-bold text-[#f8f3e6]">
            {userVerdict.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#d5dbe8]">{userVerdict.summary}</p>
          {votedCritic && (
            <p className="mt-2 text-xs text-[#9aa1b3]">
              내가 선 편: {votedCritic.name}
            </p>
          )}
          <button
            type="button"
            onClick={handleCopyShareCard}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#d4af37]/35 bg-[#d4af37]/10 px-3.5 py-2 text-xs font-semibold text-[#f2db94] transition hover:bg-[#d4af37]/20 cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? '평결 카드를 복사했습니다' : '내 평결 카드 복사'}
          </button>
        </section>
      )}

      {userVerdict?.alignment && <AlignmentChart alignment={userVerdict.alignment} />}

      <CriticsSalon selectedCritics={activeCritics} critiques={alternative.critiques} />

      <section className="salon-card rounded-3xl p-5">
        <button
          type="button"
          onClick={() => setShowDeep((prev) => !prev)}
          className="flex w-full items-center justify-between text-left cursor-pointer"
        >
          <span className="font-serif-kr text-lg font-bold text-[#f7f2e6]">
            타임라인 · 레이더 · 칭호 자세히 보기
          </span>
          <ChevronDown className={`h-4 w-4 text-[#d9be74] transition ${showDeep ? 'rotate-180' : ''}`} />
        </button>

        {showDeep && (
          <div className="mt-6 space-y-8">
            <section>
              <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <div className="mb-1 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e0c167]">
                    <GitBranch className="h-3.5 w-3.5" />
                    <span>서사 분기 타임라인</span>
                  </div>
                  <h2 className="font-serif-kr text-xl font-bold text-[#f7f2e6]">
                    원작의 전개 vs 내가 바꾼 대체 전개
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-[#b8bfce]">
                  <GitCommitHorizontal className="h-3.5 w-3.5 text-[#d4af37]" />
                  분기점: {scene.episodeOrTime}
                </span>
              </div>

              <div className="mb-5 rounded-2xl border border-[#d4af37]/25 bg-[#090e18]/90 px-4 py-3 text-xs text-[#d6cebc]">
                <span className="mr-2 rounded-md bg-[#d4af37]/20 px-2 py-0.5 text-[10px] font-semibold text-[#f0d57c]">
                  공통 기점
                </span>
                {scene.causality.cause}
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#090e18]/75 p-5">
                  <div className="mb-4 flex items-center justify-between border-b border-white/8 pb-3">
                    <span className="text-xs font-bold tracking-wide text-[#cfd5e2]">원작의 전개</span>
                  </div>
                  <ol className="relative ml-2 space-y-4 border-l border-dashed border-[#6b7387]/50 pl-5">
                    {scene.originalTimeline.map((beat, idx) => (
                      <li key={idx} className="relative">
                        <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border border-[#9ca4b8] bg-[#090e18]" />
                        <div className="text-[10px] font-semibold tracking-wider text-[#878fa2]">{beat.phase}</div>
                        <div className="mt-0.5 text-sm font-semibold text-[#e2dcd0]">{beat.title}</div>
                        <p className="mt-1 text-xs leading-relaxed text-[#9fa7b9]">{beat.detail}</p>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className={`rounded-2xl border p-5 ${accentStyle.border} ${accentStyle.bg}`}>
                  <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-xs font-bold tracking-wide text-[#f7f2e6]">내가 바꾼 대체 전개</span>
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${accentStyle.badge}`}>
                      <Sparkles className="h-2.5 w-2.5" />
                      {alternative.shortTag}
                    </span>
                  </div>
                  <ol className="relative ml-2 space-y-4 border-l-2 border-[#d4af37]/50 pl-5">
                    {alternative.alternateTimeline.map((beat, idx) => (
                      <li key={idx} className="relative">
                        <span className={`absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full ${accentStyle.dot} ring-4 ring-[#0c111d]`} />
                        <div className="text-[10px] font-semibold tracking-wider text-[#e0c472]">{beat.phase}</div>
                        <div className="mt-0.5 text-sm font-semibold text-[#faf6ec]">{beat.title}</div>
                        <p className="mt-1 text-xs leading-relaxed text-[#cfd5e3]">{beat.detail}</p>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-5 border-t border-white/10 pt-3.5">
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
                  criticCount={activeCritics.length}
                  isSaved={isSaved}
                  onSaveToCodex={onSaveToCodex}
                  onOpenCodex={onOpenCodex}
                />
              </div>
            </section>
          </div>
        )}
      </section>

      {!showDeep && (
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onSaveToCodex}
            className="inline-flex flex-1 items-center justify-center rounded-2xl bg-gradient-to-r from-[#c89f2c] via-[#e2c05b] to-[#c89f2c] px-4 py-3 text-sm font-semibold text-[#090c14] cursor-pointer"
          >
            {isSaved ? '내 대체 역사 도감에 저장됨' : '내 대체 역사 도감에 저장'}
          </button>
          <button
            type="button"
            onClick={onOpenCodex}
            className="inline-flex flex-1 items-center justify-center rounded-2xl border border-white/10 px-4 py-3 text-sm text-[#c0c6d4] cursor-pointer"
          >
            대체 역사 도감 열어보기
          </button>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onReplayChoices}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#d4af37]/35 bg-[#d4af37]/10 px-4 py-3 text-sm font-semibold text-[#f2db94] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          다른 선택지로 다시 토론
        </button>
        <button
          type="button"
          onClick={onReplayOpposite}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-[#e6dfd0] cursor-pointer"
        >
          <Swords className="h-4 w-4" />
          이번엔 반대 편에 서서 반박
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          setShowExit(true)
          window.setTimeout(() => {
            document.getElementById('exit-recommendations')?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            })
          }, 40)
        }}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-[#c5ccdb] transition hover:border-[#d4af37]/40 hover:text-[#f3ebd8] cursor-pointer"
      >
        <DoorOpen className="h-4 w-4" />
        나가기
      </button>

      {showExit && (
        <section id="exit-recommendations" className="pt-2">
          <div className="mb-3 flex items-end justify-between gap-3 px-0.5">
            <h2 className="font-serif-kr text-lg font-bold text-[#f7f2e6] sm:text-xl">
              다음에 열어볼 명장면
            </h2>
            <span className="text-[11px] text-[#8d94a6]">《{work.title}》 제외</span>
          </div>
          <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-3 snap-x snap-mandatory [scrollbar-width:thin]">
            {recommendWorks(work.id).map((item) => {
              const still = resolveImageUrl(item.imageUrl)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectWork(item)}
                  className="group relative w-[78%] max-w-[340px] shrink-0 snap-start overflow-hidden rounded-lg text-left cursor-pointer sm:w-[280px]"
                >
                  <div className="aspect-video overflow-hidden bg-[#121826]">
                    {still ? (
                      <img
                        src={still}
                        alt={item.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-[#1a2233] to-[#0b1018]" />
                    )}
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <div className="text-[10px] font-semibold tracking-wider text-[#e0c472]">
                      {item.year}
                    </div>
                    <div className="font-serif-kr text-sm font-bold text-[#f6f1e4] drop-shadow sm:text-base">
                      {item.title}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
