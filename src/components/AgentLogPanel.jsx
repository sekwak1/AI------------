import React, { useState } from 'react'
import { ChevronDown, Cpu, FileSearch, ScrollText } from 'lucide-react'
import { CRITICS } from '../data/critics'

const TOOL_LABEL = {
  search_scene_docs: '장면 근거 검색',
  submit_alternate_scenario: '대체 전개 제출',
  search_critic_notes: '사상 노트 검색',
  submit_critique: '평론 제출',
  plan_rebuttals: '반박 짝 결정',
  submit_rebuttal: '반박 제출',
  request_another_round: '추가 라운드 요청',
  conclude: '칭호·총평 결정',
  search_wikipedia: '위키백과 검색',
  get_wikipedia_page: '위키백과 문서 열람',
  search_tmdb: 'TMDB 검색',
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.025] px-3 py-2">
      <div className="text-[10px] text-[#8a92a5]">{label}</div>
      <div className="mt-0.5 font-mono text-sm font-semibold text-[#f0e6ce]">{value}</div>
    </div>
  )
}

function IdChips({ ids }) {
  if (!ids?.length) return <span className="text-[11px] text-[#6e7689]">없음</span>
  return (
    <div className="flex flex-wrap gap-1.5">
      {ids.map((id) => (
        <span
          key={id}
          className="rounded-md border border-[#d4af37]/25 bg-[#d4af37]/[0.07] px-1.5 py-0.5 font-mono text-[10px] text-[#e3cf94]"
        >
          {id}
        </span>
      ))}
    </div>
  )
}

/** 결과 화면 하단의 접었다 펴는 "AI 판단 로그" (백엔드 agent_log 표시) */
export default function AgentLogPanel({ log, fallbackReason }) {
  const [open, setOpen] = useState(false)

  const modeChip = !log
    ? { text: '더미 데이터로 대체', cls: 'border-rose-400/35 bg-rose-500/10 text-rose-300' }
    : log.mode === 'mock'
    ? { text: 'MOCK', cls: 'border-white/15 bg-white/5 text-[#b8bfce]' }
    : { text: 'LIVE · AI Agent', cls: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300' }

  return (
    <section className="salon-card rounded-3xl">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-6 py-4 text-left cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d8be72]">
          <Cpu className="h-3.5 w-3.5" />
          AGENT LOG · AI 판단 로그
        </span>
        <span className="flex items-center gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${modeChip.cls}`}>
            {modeChip.text}
          </span>
          <ChevronDown className={`h-4 w-4 text-[#9aa1b3] transition ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>

      {open && (
        <div className="space-y-5 border-t border-white/8 px-6 pt-4 pb-6 text-xs animate-fade-up">
          {!log ? (
            <p className="leading-relaxed text-[#b5bccd]">
              백엔드 응답을 받지 못해 기존 더미 데이터로 결과를 보여주고 있어요.
              {fallbackReason && <span className="text-[#8a92a5]"> (이유: {fallbackReason})</span>}
            </p>
          ) : (
            <>
              {log.mode === 'mock' && (
                <p className="text-[#9aa1b3]">
                  ANTHROPIC_API_KEY가 없어 백엔드가 mock 모드로 더미 결과를 돌려줬어요.
                </p>
              )}

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                <Stat label="모델" value={log.model || '-'} />
                <Stat label="LLM 호출" value={`${log.llm_calls ?? 0}회`} />
                <Stat label="도구 호출" value={`${log.tool_calls_total ?? 0}회`} />
                <Stat label="반박 라운드" value={`${log.rebuttal_rounds ?? 0}바퀴`} />
                <Stat
                  label="인용 재생성 / 대체"
                  value={`${log.quote_retries ?? 0} / ${log.quote_replaced ?? 0}`}
                />
                <Stat label="걸린 시간" value={`${((log.elapsed_ms ?? 0) / 1000).toFixed(1)}s`} />
              </div>

              {log.tools && Object.keys(log.tools).length > 0 && (
                <div>
                  <div className="mb-2 font-semibold text-[#c8cedb]">쓴 도구와 횟수</div>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(log.tools).map(([name, n]) => (
                      <span
                        key={name}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-[#cfd5e2]"
                      >
                        {TOOL_LABEL[name] || name}
                        <span className="ml-1 font-mono text-[#e8c766]">×{n}</span>
                        <span className="ml-1 font-mono text-[10px] text-[#6e7689]">{name}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div>
                  <div className="mb-2 flex items-center gap-1.5 font-semibold text-[#c8cedb]">
                    <FileSearch className="h-3.5 w-3.5 text-[#d4af37]" />
                    장면 Agent 근거 문단
                  </div>
                  <IdChips ids={log.evidence_ids} />
                </div>
                <div>
                  <div className="mb-2 font-semibold text-[#c8cedb]">평론가 근거 노트</div>
                  <div className="space-y-1.5">
                    {Object.entries(log.critic_evidence || {}).map(([cid, ids]) => (
                      <div key={cid} className="flex flex-wrap items-center gap-2">
                        <span className={`w-16 shrink-0 text-[11px] ${CRITICS[cid]?.textClass || ''}`}>
                          {CRITICS[cid]?.shortName || cid}
                        </span>
                        <IdChips ids={ids} />
                      </div>
                    ))}
                    {!Object.keys(log.critic_evidence || {}).length && (
                      <span className="text-[11px] text-[#6e7689]">없음</span>
                    )}
                  </div>
                </div>
              </div>

              {log.extra_round_reason && (
                <p className="rounded-xl border border-[#d4af37]/20 bg-[#d4af37]/[0.05] px-3 py-2 text-[#e6d7ad]">
                  진행자가 2라운드를 연 이유: {log.extra_round_reason}
                </p>
              )}

              {log.embedding && (
                <p className="text-[11px] text-[#8a92a5]">
                  임베딩: {log.embedding.model}
                  {log.embedding.fallback && ' (한국어 모델을 불러오지 못해 기본 임베딩으로 대체)'}
                </p>
              )}

              {log.steps?.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center gap-1.5 font-semibold text-[#c8cedb]">
                    <ScrollText className="h-3.5 w-3.5 text-[#d4af37]" />
                    판단 순서
                  </div>
                  <ol className="max-h-72 space-y-1 overflow-y-auto pr-2">
                    {log.steps.map((st, i) => (
                      <li key={i} className="grid grid-cols-[2rem_6.5rem_1fr] gap-2 leading-relaxed">
                        <span className="font-mono text-[10px] text-[#6e7689]">{String(i + 1).padStart(2, '0')}</span>
                        <span className="text-[#d9c17c]">{st.agent}</span>
                        <span className="text-[#b8bfce]">
                          {st.action}
                          {st.detail && <span className="text-[#808899]"> · {st.detail}</span>}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  )
}
