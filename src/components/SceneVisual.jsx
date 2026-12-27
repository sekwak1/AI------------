import React, { useEffect, useState } from 'react'
import { resolveImageUrl } from '../data/works'

const FALLBACK_TONES = {
  gold: {
    from: '#1a160c',
    via: '#3a2e14',
    to: '#0b0d12',
    glow: 'rgba(212, 175, 55, 0.28)',
  },
  emerald: {
    from: '#0c1a16',
    via: '#16352c',
    to: '#0a1014',
    glow: 'rgba(16, 185, 129, 0.24)',
  },
  crimson: {
    from: '#1a0d12',
    via: '#3a1822',
    to: '#0c0d12',
    glow: 'rgba(225, 29, 72, 0.24)',
  },
}

export default function SceneVisual({
  work,
  scene,
  alt,
  className = '',
  imageClassName = '',
  kenBurns = false,
  flicker = false,
}) {
  const [failed, setFailed] = useState(false)
  const src = resolveImageUrl(scene?.imageUrl || work?.imageUrl)
  const fallback = FALLBACK_TONES[work?.accent] || FALLBACK_TONES.gold
  const tone = {
    ...fallback,
    ...(work?.themeTone || {}),
    glow: work?.themeTone?.glow || fallback.glow,
  }

  useEffect(() => {
    setFailed(false)
    if (!src) {
      setFailed(true)
      return undefined
    }

    let cancelled = false
    fetch(src, { method: 'HEAD' })
      .then((res) => {
        const type = res.headers.get('content-type') || ''
        if (!cancelled && (!res.ok || !type.startsWith('image/'))) {
          setFailed(true)
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })

    return () => {
      cancelled = true
    }
  }, [src])

  const showImage = Boolean(src) && !failed

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {showImage ? (
        <img
          src={src}
          alt={alt || scene?.title || work?.title || '명장면'}
          className={`h-full w-full object-cover ${kenBurns ? 'monster-kenburns-image' : ''} ${imageClassName}`}
          onError={() => setFailed(true)}
          onLoad={(e) => {
            if (!e.currentTarget.naturalWidth) setFailed(true)
          }}
        />
      ) : (
        <div
          className="flex h-full w-full flex-col justify-end p-4"
          style={{
            background: `radial-gradient(ellipse 70% 60% at 70% 20%, ${tone.glow || 'rgba(212,175,55,0.22)'}, transparent 62%), linear-gradient(145deg, ${tone.from}, ${tone.via} 48%, ${tone.to})`,
          }}
        >
          <div className="text-[10px] font-semibold tracking-[0.18em] text-[#e8d7a2]/80">
            {work?.archiveCode || 'ARCHIVE'}
          </div>
          <div className="mt-1 font-serif-kr text-sm font-semibold text-[#f6f1e4]">
            {scene?.title || work?.title}
          </div>
          <div className="mt-1 text-[11px] text-[#c5c0b4]">
            {tone.label || work?.genre || work?.medium}
          </div>
        </div>
      )}
      {flicker && showImage && (
        <div
          aria-hidden="true"
          className="monster-light-flicker pointer-events-none absolute inset-0"
        />
      )}
    </div>
  )
}
