import React, { useState } from 'react'
import { Search, ArrowRight } from 'lucide-react'
import { WORKS, findWorkByQuery } from '../data/works'

export default function LandingSearch({ onSelectWork }) {
  const [query, setQuery] = useState('')
  const [notFoundMsg, setNotFoundMsg] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) {
      setNotFoundMsg('작품 제목을 입력하거나 아래 추천 작품을 클릭해 주세요.')
      return
    }
    const matched = findWorkByQuery(trimmed)
    if (matched) {
      setNotFoundMsg('')
      onSelectWork(matched)
    } else {
      setNotFoundMsg(
        `‘${trimmed}’은(는) 아카이브에 아직 등록되지 않았습니다. 현재 시연 가능한 추천 작품을 선택해 보세요.`
      )
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-5 py-16">
      {/* Subtle architectural salon framing glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[420px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d4af37]/[0.045] blur-[110px]"
      />

      <div className="w-full max-w-2xl text-center animate-fade-up">
        {/* Archival Eyebrow */}
        <div className="mb-5 inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.28em] text-[#b9a56e]/80">
          <span className="h-px w-6 bg-[#d4af37]/40" />
          <span>Midnight Cinema Archive &amp; Philosophy Salon</span>
          <span className="h-px w-6 bg-[#d4af37]/40" />
        </div>

        {/* Service Logo */}
        <h1 className="font-serif-display text-5xl font-semibold tracking-tight text-[#f6f1e4] sm:text-6xl">
          <span className="text-[#d4af37]">Re:</span>Scene
          <span className="ml-2.5 align-middle font-serif-kr text-lg font-normal tracking-widest text-[#9d9582] sm:text-xl">
            리씬
          </span>
        </h1>

        {/* Slogan */}
        <p className="mt-4 font-serif-kr text-base font-normal tracking-wide text-[#bfb8a8] sm:text-lg">
          명장면의 역사를 바꾸고, 거장들과 평론하다
        </p>

        {/* Single Minimalist Search Input */}
        <form onSubmit={handleSubmit} className="mt-11">
          <div className="group relative mx-auto max-w-xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-[#d4af37]/30 via-[#e8c766]/10 to-emerald-400/20 opacity-0 blur-sm transition duration-300 group-focus-within:opacity-100"
            />
            <div className="relative flex items-center rounded-2xl border border-[#d4af37]/25 bg-[#0d1322]/90 px-4 py-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl transition group-focus-within:border-[#d4af37]/60">
              <Search className="h-5 w-5 shrink-0 text-[#b89f5d] transition group-focus-within:text-[#e8c766]" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  if (notFoundMsg) setNotFoundMsg('')
                }}
                placeholder="작품 제목을 입력하세요 (예: 몬스터, 에르고 프록시, 블레이드 러너 2049)"
                aria-label="작품 제목 검색"
                autoFocus
                className="w-full bg-transparent px-3.5 py-3 text-sm text-[#f3eee2] placeholder:text-[#747c8e] focus:outline-none sm:text-[15px]"
              />
              <button
                type="submit"
                aria-label="작품 아카이브 입장"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/15 text-[#f0d57c] transition hover:bg-[#d4af37]/28 hover:text-white cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </form>

        {/* Unobtrusive Recommended Links */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-[#80889b]">
          <span className="text-[#9e947c]">추천:</span>
          {WORKS.map((work, index) => (
            <React.Fragment key={work.id}>
              <button
                type="button"
                onClick={() => onSelectWork(work)}
                className="text-[#b8becc] underline-offset-4 transition hover:text-[#e8c766] hover:underline cursor-pointer"
              >
                {work.title}
              </button>
              {index < WORKS.length - 1 && (
                <span aria-hidden="true" className="text-[#525a6c]">
                  ·
                </span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Gentle Inline Feedback when Unmatched */}
        {notFoundMsg && (
          <p className="mt-4 text-xs text-rose-300/90 animate-fade-up">
            {notFoundMsg}
          </p>
        )}
      </div>
    </main>
  )
}
