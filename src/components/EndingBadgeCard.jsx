import React, { useEffect, useRef } from 'react'
import {
  Award,
  BookmarkPlus,
  BookmarkCheck,
  BookMarked,
  Flame,
  ShieldAlert,
  Compass,
} from 'lucide-react'

const BADGE_STYLE = {
  gold: {
    ring: 'border-[#d4af37]/50 bg-gradient-to-br from-[#d4af37]/22 via-[#d4af37]/8 to-transparent',
    glow: 'shadow-[0_0_50px_-14px_rgba(212,175,55,0.5)]',
    iconColor: 'text-[#f3d67d]',
    tagBg: 'border-[#d4af37]/35 bg-[#d4af37]/12 text-[#f0d57c]',
    Icon: Award,
  },
  emerald: {
    ring: 'border-emerald-400/50 bg-gradient-to-br from-emerald-500/22 via-emerald-500/8 to-transparent',
    glow: 'shadow-[0_0_50px_-14px_rgba(16,185,129,0.45)]',
    iconColor: 'text-emerald-300',
    tagBg: 'border-emerald-400/35 bg-emerald-500/12 text-emerald-300',
    Icon: Compass,
  },
  crimson: {
    ring: 'border-rose-400/50 bg-gradient-to-br from-rose-500/22 via-rose-500/8 to-transparent',
    glow: 'shadow-[0_0_50px_-14px_rgba(225,29,72,0.45)]',
    iconColor: 'text-rose-300',
    tagBg: 'border-rose-400/35 bg-rose-500/12 text-rose-300',
    Icon: Flame,
  },
}

export const BADGE_FLIP_MS = 900

/** 칭호가 공개되기 전 카드 뒷면 */
function SealedBack() {
  return (
    <div className="salon-card gold-shimmer-border flip-face flex h-full flex-col items-center justify-center rounded-3xl p-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#d4af37]/35 bg-[#d4af37]/[0.06] animate-seat-glow">
        <span className="font-serif-display text-3xl font-semibold text-[#d4af37]/80">R:</span>
      </div>
      <div className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#b9a56e]/80">
        ALTERNATE TITLE
      </div>
      <p className="mt-2 text-sm text-[#8f96a8]">평론회가 끝나면 칭호가 공개됩니다</p>
    </div>
  )
}

/**
 * animate=true 면 뒷면으로 시작해 revealed 가 되는 순간 뒤집히며 칭호가 공개된다.
 */
export default function EndingBadgeCard({
  badge,
  averageScore,
  criticCount,
  isSaved,
  onSaveToCodex,
  onOpenCodex,
  animate = false,
  revealed = true,
  onDone,
}) {
  const style = BADGE_STYLE[badge.accent] || BADGE_STYLE.gold
  const EmblemIcon = style.Icon || ShieldAlert
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    if (!animate || !revealed) return
    const t = setTimeout(() => onDoneRef.current?.(), BADGE_FLIP_MS + 100)
    return () => clearTimeout(t)
  }, [animate, revealed])

  const front = (
    <div
      className={`salon-card gold-shimmer-border flex h-full flex-col justify-between rounded-3xl p-6 ${
        animate ? 'flip-face flip-face-front' : ''
      }`}
      aria-hidden={animate && !revealed}
    >
      <div>
        <div className="mb-4 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d8be72]">
            ALTERNATE TITLE · 대체 결말 칭호
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${style.tagBg}`}
          >
            {badge.archetype}
          </span>
        </div>

        {/* Ornamental Seal & Title */}
        <div className="my-5 flex flex-col items-center text-center">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-full border-2 ${style.ring} ${style.glow}`}
          >
            <EmblemIcon className={`h-9 w-9 ${style.iconColor}`} />
          </div>

          <h3 className="mt-5 font-serif-kr text-2xl font-bold tracking-tight text-[#f8f3e6] sm:text-[26px]">
            〈{badge.title}〉
          </h3>

          {/* Average Salon Score */}
          <div className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#080d17]/80 px-3.5 py-1 text-xs text-[#b5bccd]">
            <span>평론회 종합 평점 ({criticCount}인)</span>
            <span className="font-mono text-sm font-bold text-[#f0d57c]">
              {averageScore}
              <span className="text-[11px] font-normal text-[#878f9f]"> / 100</span>
            </span>
          </div>
        </div>

        {/* One-line Verdict Card */}
        <div className="rounded-2xl border border-white/10 bg-[#090e18]/85 p-4 text-center">
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9b927a]">
            SALON ONE-LINE VERDICT · 한 줄 총평
          </div>
          <p className="font-serif-kr text-sm leading-relaxed text-[#ece5d5]">
            “{badge.verdict}”
          </p>
        </div>
      </div>

      {/* Save to Codex Actions */}
      <div className="mt-6 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onSaveToCodex}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-semibold transition cursor-pointer ${
            isSaved
              ? 'border border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/22'
              : 'bg-gradient-to-r from-[#c89f2c] via-[#e2c05b] to-[#c89f2c] text-[#090c14] shadow-[0_12px_32px_-10px_rgba(212,175,55,0.55)] hover:brightness-110'
          }`}
        >
          {isSaved ? (
            <>
              <BookmarkCheck className="h-4 w-4" />
              <span>내 대체 역사 도감에 저장됨</span>
            </>
          ) : (
            <>
              <BookmarkPlus className="h-4 w-4" />
              <span>내 대체 역사 도감에 저장</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenCodex}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-[#c0c6d4] transition hover:border-[#d4af37]/40 hover:text-[#f3ebd8] cursor-pointer"
        >
          <BookMarked className="h-3.5 w-3.5 text-[#d4af37]" />
          <span>대체 역사 도감 열어보기</span>
        </button>
      </div>
    </div>
  )

  if (!animate) return front

  return (
    <div className="flip-scene h-full">
      <div className={`flip-card ${revealed ? 'is-flipped' : ''}`}>
        <SealedBack />
        {front}
      </div>
    </div>
  )
}
