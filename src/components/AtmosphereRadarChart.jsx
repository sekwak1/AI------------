import React, { useEffect, useRef, useState } from 'react'
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts'
import { Activity, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { RADAR_AXES } from '../data/critics'

const ACCENT_HEX = {
  gold: { stroke: '#e8c766', fill: '#d4af37' },
  emerald: { stroke: '#34d399', fill: '#10b981' },
  crimson: { stroke: '#fb7185', fill: '#e11d48' },
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const row = payload[0].payload
  const delta = row.alternate - row.original
  return (
    <div className="rounded-xl border border-[#d4af37]/30 bg-[#0b101c]/95 px-3.5 py-2.5 text-xs shadow-2xl backdrop-blur-md">
      <div className="mb-1.5 font-semibold text-[#f3ebd8]">{row.fullLabel}</div>
      <div className="flex items-center justify-between gap-4 text-[#a3aab9]">
        <span>원작 결말</span>
        <span className="font-mono font-semibold text-[#d4cbb8]">{row.original}</span>
      </div>
      <div className="mt-0.5 flex items-center justify-between gap-4 text-[#f3d98b]">
        <span>대체 결말</span>
        <span className="font-mono font-semibold">
          {row.alternate}{' '}
          <span
            className={
              delta > 0
                ? 'text-emerald-300'
                : delta < 0
                ? 'text-rose-300'
                : 'text-[#8e95a6]'
            }
          >
            ({delta > 0 ? `+${delta}` : delta})
          </span>
        </span>
      </div>
    </div>
  )
}

export const RADAR_MORPH_MS = 1400

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * animate=true 이면 active 가 될 때까지 원작 모양만 보이다가,
 * active 가 되면 원작 모양에서 대체 결말 모양으로 변한다 (RADAR_MORPH_MS).
 */
export default function AtmosphereRadarChart({
  originalRadar,
  alternateRadar,
  accent = 'gold',
  animate = false,
  active = true,
  onDone,
}) {
  const palette = ACCENT_HEX[accent] || ACCENT_HEX.gold
  const [progress, setProgress] = useState(animate ? 0 : 1)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    if (!animate) {
      setProgress(1)
      return
    }
    if (!active) {
      setProgress(0)
      return
    }
    let raf
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / RADAR_MORPH_MS)
      setProgress(easeInOutCubic(t))
      if (t < 1) raf = requestAnimationFrame(tick)
      else onDoneRef.current?.()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [animate, active])

  const data = RADAR_AXES.map((axis) => {
    const from = originalRadar[axis.key]
    const to = alternateRadar[axis.key]
    return {
      key: axis.key,
      axis: axis.label,
      opposite: axis.opposite,
      fullLabel: axis.fullLabel,
      original: from,
      alternate: Math.round(from + (to - from) * progress),
    }
  })

  return (
    <div className="salon-card flex h-full flex-col justify-between rounded-3xl p-6">
      {/* Header & Legend */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d8be72]">
            <Activity className="h-3.5 w-3.5" />
            <span>ATMOSPHERE SHIFT · 분위기 변화 레이더</span>
          </div>
          <h3 className="font-serif-kr text-xl font-bold text-[#f6f1e4]">
            원작 vs 대체 결말의 철학적 지형
          </h3>
        </div>

        {/* Overlay Legend */}
        <div className="flex items-center gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-[#a4acc0]">
            <span className="inline-block h-2.5 w-4 rounded-xs border border-dashed border-[#9da5b8] bg-[#9da5b8]/15" />
            원작 결말
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#f2e8d2]">
            <span
              className="inline-block h-2.5 w-4 rounded-xs border"
              style={{
                borderColor: palette.stroke,
                backgroundColor: `${palette.fill}44`,
              }}
            />
            바꾼 결말
          </span>
        </div>
      </div>

      {/* Radar Chart */}
      <div className="my-3 h-[290px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
            <PolarGrid stroke="rgba(255,255,255,0.11)" />
            <PolarAngleAxis
              dataKey="axis"
              tick={{ fill: '#dfd7c5', fontSize: 12, fontWeight: 500 }}
            />
            <PolarRadiusAxis
              angle={54}
              domain={[0, 100]}
              tickCount={5}
              tick={{ fill: '#6d7588', fontSize: 10 }}
              axisLine={false}
            />
            {/* Original Canon Area: Dashed & Semi-Transparent */}
            <Radar
              name="원작 결말"
              dataKey="original"
              stroke="#9ca4b8"
              strokeWidth={2}
              strokeDasharray="5 4"
              fill="#9ca4b8"
              fillOpacity={0.14}
              isAnimationActive={false}
            />
            {/* Alternate Ending Area: Highlighted Accent */}
            <Radar
              name="바꾼 결말"
              dataKey="alternate"
              stroke={palette.stroke}
              strokeWidth={2.5}
              fill={palette.fill}
              fillOpacity={0.34 * Math.max(0.35, progress)}
              isAnimationActive={false}
            />
            <Tooltip content={<CustomTooltip />} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* 5-Axis Pole & Delta Breakdown */}
      <div className="grid grid-cols-2 gap-2 border-t border-white/8 pt-4 sm:grid-cols-3">
        {data.map((item) => {
          const delta = item.alternate - item.original
          return (
            <div
              key={item.key}
              className="rounded-xl border border-white/7 bg-white/[0.025] px-3 py-2"
            >
              <div className="text-[11px] font-medium text-[#c5ccd9] leading-tight">
                {item.axis}
                <span className="ml-1 text-[10px] font-normal text-[#7f8799]">
                  ↔ {item.opposite}
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between gap-1">
                <span className="font-mono text-sm font-semibold text-[#f4efe2]">
                  {item.alternate}
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold ${
                    delta > 0
                      ? 'text-emerald-300'
                      : delta < 0
                      ? 'text-rose-300'
                      : 'text-[#878f9f]'
                  }`}
                >
                  {delta > 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : delta < 0 ? (
                    <TrendingDown className="h-3 w-3" />
                  ) : (
                    <Minus className="h-3 w-3" />
                  )}
                  {delta > 0 ? `+${delta}` : delta}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
