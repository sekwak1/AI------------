import React, { useEffect, useState } from 'react'
import { CRITICS } from '../data/critics'

// AI 응답을 기다리는 동안 보여주는 문구 (실제 진행률이 아니라 대기 연출)
const LINES = [
  '장면 Agent가 원작의 근거 문단을 찾는 중…',
  '평론가들이 입장 중…',
  '평론가들이 각자의 기준으로 채점하는 중…',
  '진행자가 반박 순서를 정하는 중…',
  '마지막 반박이 오가는 중…',
]
const LINE_MS = 2600
const SEAT_MS = 700

export default function LoadingSalon({ critics, sceneTitle, reduced }) {
  const [line, setLine] = useState(0)
  const [seated, setSeated] = useState(reduced ? critics.length : 0)

  useEffect(() => {
    const t = setInterval(() => setLine((i) => Math.min(i + 1, LINES.length - 1)), LINE_MS)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (reduced) return
    const t = setInterval(() => setSeated((n) => (n >= critics.length ? n : n + 1)), SEAT_MS)
    return () => clearInterval(t)
  }, [critics.length, reduced])

  return (
    <main className="flex min-h-[75vh] flex-col items-center justify-center px-5 text-center" role="status" aria-live="polite">
      <div className="text-[11px] uppercase tracking-[0.28em] text-[#b9a56e]/80">AI MASTERS SALON</div>

      {/* 평론가 좌석: 한 명씩 불이 켜진다 */}
      <div className="mt-8 flex items-end gap-5 sm:gap-8">
        {critics.map((id, i) => {
          const c = CRITICS[id]
          const on = i < seated
          return (
            <div key={id} className="flex flex-col items-center gap-2.5">
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-2xl border font-serif-display text-xl font-bold transition-all duration-500 ${
                  on
                    ? `${c.bgClass} ${c.borderClass} ${c.textClass} translate-y-0 opacity-100 ${reduced ? '' : 'animate-seat-glow'}`
                    : 'translate-y-3 border-white/10 bg-white/[0.02] text-[#3d4456] opacity-40'
                }`}
                style={{ animationDelay: `${i * 400}ms` }}
              >
                {c.monogram}
              </div>
              <span className={`text-[11px] transition-colors duration-500 ${on ? 'text-[#cfd5e2]' : 'text-[#4f5668]'}`}>
                {c.shortName}
              </span>
            </div>
          )
        })}
      </div>

      <h2 key={line} className={`mt-9 font-serif-kr text-xl font-bold text-[#f6f1e4] sm:text-2xl ${reduced ? '' : 'animate-fade-up'}`}>
        {LINES[line]}
      </h2>
      <p className="mt-2 text-xs text-[#9ca4b7]">
        「{sceneTitle}」의 바뀐 인과율을 분석하고 있어요 · 실제 AI 응답은 1~2분 걸릴 수 있어요
      </p>
    </main>
  )
}
