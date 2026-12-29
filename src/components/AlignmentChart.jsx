import React from 'react'
import { Compass } from 'lucide-react'
import { alignmentGrid } from '../data/alignmentEngine'

export default function AlignmentChart({ alignment }) {
  if (!alignment) return null
  const grid = alignmentGrid()

  return (
    <section className="salon-card gold-shimmer-border rounded-3xl p-6 sm:p-7">
      <div className="mb-1 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d8be72]">
        <Compass className="h-3.5 w-3.5" />
        <span>D&D 성향표</span>
      </div>
      <h2 className="mt-2 font-serif-kr text-2xl font-bold text-[#f8f3e6]">
        {alignment.nameKo}
        <span className="ml-2 text-base font-medium text-[#c5b99d]">{alignment.nameEn}</span>
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-[#d5dbe8]">{alignment.blurb}</p>

      <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
        <div className="grid grid-cols-[72px_1fr_1fr_1fr] text-center text-[10px] font-semibold tracking-wide text-[#9aa1b3]">
          <div className="border-b border-r border-white/10 bg-[#090e18]/80 py-2" />
          <div className="border-b border-r border-white/10 bg-[#090e18]/80 py-2">질서</div>
          <div className="border-b border-r border-white/10 bg-[#090e18]/80 py-2">중립</div>
          <div className="border-b border-white/10 bg-[#090e18]/80 py-2">혼돈</div>
          {['선', '중립', '악'].map((moralLabel, rowIdx) => (
            <React.Fragment key={moralLabel}>
              <div
                className={`flex items-center justify-center border-r border-white/10 bg-[#090e18]/80 px-2 py-3 ${
                  rowIdx < 2 ? 'border-b' : ''
                }`}
              >
                {moralLabel}
              </div>
              {grid[rowIdx].map((cell, colIdx) => {
                const active = cell.id === alignment.id
                return (
                  <div
                    key={cell.id}
                    className={`px-2 py-3 text-[11px] ${rowIdx < 2 ? 'border-b' : ''} ${
                      colIdx < 2 ? 'border-r' : ''
                    } border-white/10 ${
                      active
                        ? 'bg-[#d4af37]/25 font-bold text-[#f3d98b] ring-1 ring-inset ring-[#d4af37]/50'
                        : 'bg-[#0d1424]/60 text-[#8d94a6]'
                    }`}
                  >
                    {cell.nameKo}
                  </div>
                )
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
      <p className="mt-3 text-[11px] text-[#8d94a6]">
        고른 분기와, 평론가에게 남긴 반박을 함께 읽어 부여한 성향입니다.
      </p>
    </section>
  )
}
