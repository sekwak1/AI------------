import React from 'react'
import { BookMarked, Film, RotateCcw, ChevronRight } from 'lucide-react'
import { WORKS } from '../data/works'

export default function Navbar({
  stage,
  selectedWork,
  selectedScene,
  savedCount,
  onGoHome,
  onSelectWork,
  onOpenCodex,
}) {
  // Stage 1 (Landing): keep ultra-minimal so the center search bar owns the space
  if (stage === 'landing') {
    return (
      <header className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-center px-6 py-5 pointer-events-none">
        <button
          type="button"
          onClick={onOpenCodex}
          className="pointer-events-auto inline-flex items-center gap-2 text-sm text-[#ddd6c8] transition hover:text-white cursor-pointer"
        >
          <BookMarked className="h-3.5 w-3.5" />
          <span>대체 역사 도감</span>
          <span className="text-[#f0d57c]">{savedCount}</span>
        </button>
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#d4af37]/15 bg-[#070a11]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Brand & Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onGoHome}
            className="group flex items-center gap-2.5 text-left cursor-pointer"
            title="첫 검색 화면으로 돌아가기"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#d4af37]/30 bg-[#d4af37]/10 text-[#e8c766] transition group-hover:border-[#d4af37]/60 group-hover:bg-[#d4af37]/20">
              <Film className="h-4 w-4" />
            </span>
            <span className="flex items-baseline gap-1.5">
              <span className="font-serif-display text-xl font-bold tracking-wide text-[#f3ebd8]">
                <span className="text-[#d4af37]">Re:</span>Scene
              </span>
              <span className="hidden text-[11px] tracking-widest text-[#948c7a] sm:inline">
                리씬
              </span>
            </span>
          </button>

          {selectedWork && (
            <div className="hidden items-center gap-1.5 text-xs text-[#8f96a8] md:flex">
              <ChevronRight className="h-3.5 w-3.5 text-[#d4af37]/40" />
              <span className="font-medium text-[#e4decb] truncate max-w-[160px]">
                《{selectedWork.title}》
              </span>
              {selectedScene && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-[#d4af37]/40" />
                  <span className="text-[#c5b99d]">{selectedScene.indexLabel}</span>
                </>
              )}
              {stage === 'impact' && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-[#d4af37]/40" />
                  <span className="text-[#e8c766] font-medium">선택 여파</span>
                </>
              )}
              {stage === 'debate' && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-[#d4af37]/40" />
                  <span className="text-[#e8c766] font-medium">평론 토론</span>
                </>
              )}
              {stage === 'chat' && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-[#d4af37]/40" />
                  <span className="text-[#e8c766] font-medium">1:1 토론</span>
                </>
              )}
              {stage === 'result' && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-[#d4af37]/40" />
                  <span className="text-[#e8c766] font-medium">나의 평결</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right: Quick Work Switcher & Codex */}
        <div className="flex items-center gap-2">
          <nav className="hidden max-w-[52vw] items-center gap-1 overflow-x-auto rounded-full border border-white/8 bg-[#0e1525]/80 p-1 md:flex">
            {WORKS.map((work) => {
              const active = selectedWork?.id === work.id
              return (
                <button
                  key={work.id}
                  type="button"
                  onClick={() => onSelectWork(work)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#d4af37]/20 text-[#f3d98b] border border-[#d4af37]/40'
                      : 'text-[#9aa1b2] hover:text-[#ece8df] border border-transparent'
                  }`}
                >
                  {work.title}
                </button>
              )
            })}
          </nav>

          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-[#b7bece] transition hover:border-[#d4af37]/40 hover:text-[#f3ebd8] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">검색</span>
          </button>

          <button
            type="button"
            onClick={onOpenCodex}
            className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-3.5 py-1.5 text-xs font-medium text-[#f2db94] transition hover:bg-[#d4af37]/20 cursor-pointer"
          >
            <BookMarked className="h-3.5 w-3.5 text-[#d4af37]" />
            <span>도감</span>
            <span className="rounded-full bg-[#070a11]/70 px-1.5 py-0.5 text-[10px] font-semibold text-[#e8c766]">
              {savedCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
