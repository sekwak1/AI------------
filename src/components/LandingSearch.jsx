import React, { useState } from 'react'
import { Search, ArrowRight } from 'lucide-react'
import { WORKS, findWorkByQuery } from '../data/works'

const FEATURED_WORKS = WORKS.slice(0, 5)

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
    <main className="landing-backdrop relative flex min-h-screen flex-col px-5 pb-28 pt-16">
      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="w-full max-w-2xl text-center animate-fade-up">
          <h1 className="font-serif-display text-5xl font-semibold tracking-tight text-white sm:text-6xl">
            <span className="text-[#f0d57c]">Re:</span>Scene
          </h1>

          <p className="mt-5 font-serif-kr text-base font-normal tracking-wide text-[#ece6d8] sm:text-lg">
            명장면의 역사를 바꾸고, 거장들과 평론하다
          </p>

          <form onSubmit={handleSubmit} className="mt-12">
            <div className="group relative mx-auto max-w-xl">
              <div className="relative flex items-center rounded-2xl border border-white/30 bg-[#141b2b] px-4 py-2 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9)] transition group-focus-within:border-[#f0d57c]">
                <Search className="h-5 w-5 shrink-0 text-[#e8d7a2] transition group-focus-within:text-[#f6e7b0]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    if (notFoundMsg) setNotFoundMsg('')
                  }}
                  placeholder="작품 제목을 입력하세요 (예: 몬스터, 은하영웅전설, 어바웃 타임)"
                  aria-label="작품 제목 검색"
                  autoFocus
                  className="w-full bg-transparent px-3.5 py-3 text-sm text-white placeholder:text-[#c5c0b4] focus:outline-none sm:text-[15px]"
                />
                <button
                  type="submit"
                  aria-label="작품 아카이브 입장"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white transition hover:bg-white/16 cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </form>

          {notFoundMsg && (
            <p className="mt-4 text-sm text-rose-200 animate-fade-up">
              {notFoundMsg}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 pb-2 text-sm text-[#d5d0c6]">
        <span>추천:</span>
        {FEATURED_WORKS.map((work, index) => (
          <React.Fragment key={work.id}>
            <button
              type="button"
              onClick={() => onSelectWork(work)}
              className="text-[#f3eee4] underline-offset-4 transition hover:text-white hover:underline cursor-pointer"
            >
              {work.title}
            </button>
            {index < FEATURED_WORKS.length - 1 && (
              <span aria-hidden="true" className="text-[#8d877c]">
                ·
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
    </main>
  )
}
