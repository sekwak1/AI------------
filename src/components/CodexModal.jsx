import React from 'react'
import { X, BookMarked, Trash2, ArrowUpRight, Award } from 'lucide-react'
import { CRITICS } from '../data/critics'

export default function CodexModal({
  isOpen,
  entries,
  onClose,
  onLoadEntry,
  onDeleteEntry,
}) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md animate-fade-up"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="내 대체 역사 도감"
    >
      <div
        className="salon-card gold-shimmer-border relative flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#d4af37]/35 bg-[#d4af37]/15 text-[#f0d57c]">
              <BookMarked className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif-kr text-xl font-bold text-[#f7f2e6]">
                내 대체 역사 도감
              </h2>
              <p className="text-xs text-[#8f96a8]">
                수집한 대체 결말 칭호와 AI 거장 평론 기록 ({entries.length}건)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#b4bccd] transition hover:border-white/25 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/12 bg-white/[0.02] px-6 py-14 text-center">
              <Award className="h-10 w-10 text-[#8a7c52]" />
              <p className="mt-4 font-serif-kr text-base font-semibold text-[#e6dfd0]">
                아직 기록된 대체 역사가 없습니다
              </p>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#8d95a8]">
                명작의 핵심 분기점을 비틀고 AI 거장 평론회를 연 뒤, ‘내 대체 역사 도감에 저장’ 버튼을 눌러 나만의 평행우주 아카이브를 채워 보세요.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-white/10 bg-[#0a101d]/90 p-4 transition hover:border-[#d4af37]/40"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[#d4af37]/35 bg-[#d4af37]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#f3d98b]">
                          〈{entry.alternative.badge.title}〉
                        </span>
                        <span className="text-xs font-medium text-[#cfc7b4]">
                          《{entry.workTitle}》
                        </span>
                        <span className="text-[11px] text-[#7c8496]">
                          · {entry.sceneTitle}
                        </span>
                      </div>

                      <p className="mt-2 text-sm font-medium text-[#f4efe2]">
                        “{entry.alternative.label}”
                      </p>
                      {entry.userVerdict && (
                        <p className="mt-1 text-xs font-semibold text-[#f0d57c]">
                          나의 평결: {entry.userVerdict.title}
                        </p>
                      )}
                      {entry.alternative.isCustom && (
                        <p className="mt-1 text-[11px] text-emerald-300">직접 재구성한 장면</p>
                      )}
                      <p className="mt-1 text-xs text-[#9ca4b7]">
                        {entry.userVerdict?.summary || entry.alternative.badge.verdict}
                      </p>

                      {/* Mini Critic Scores */}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {entry.selectedCritics.map((cid) => {
                          const c = CRITICS[cid]
                          const sc = entry.alternative.critiques[cid]?.score
                          if (!c || typeof sc !== 'number') return null
                          return (
                            <span
                              key={cid}
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${c.bgClass} ${c.borderClass} ${c.textClass}`}
                            >
                              {c.shortName} {sc}점
                            </span>
                          )
                        })}
                        <span className="ml-1 text-[10px] text-[#6d7588]">
                          {entry.savedAt}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onLoadEntry(entry)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#d4af37]/35 bg-[#d4af37]/12 px-3 py-1.5 text-xs font-semibold text-[#f2db94] transition hover:bg-[#d4af37]/25 cursor-pointer"
                      >
                        <span>다시 열기</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label="기록 삭제"
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[#8d95a8] transition hover:border-rose-400/40 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
