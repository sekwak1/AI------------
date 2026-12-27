import scenesData from '../scenes.json'

export const WORKS = scenesData.works

export function findWorkByQuery(rawQuery) {
  const q = rawQuery.trim().toLowerCase()
  if (!q) return null

  const exact = WORKS.find(
    (w) =>
      w.title.toLowerCase() === q ||
      w.originalTitle.toLowerCase() === q ||
      w.aliases.some((a) => a.toLowerCase() === q)
  )
  if (exact) return exact

  const normalized = q.replace(/\s+/g, '')
  return (
    WORKS.find((w) => {
      const candidates = [w.title, w.originalTitle, ...w.aliases].map((s) =>
        s.toLowerCase().replace(/\s+/g, '')
      )
      return candidates.some((c) => c.includes(normalized) || normalized.includes(c))
    }) || null
  )
}

export function resolveImageUrl(imageUrl) {
  if (!imageUrl) return ''
  if (/^https?:\/\//.test(imageUrl) || imageUrl.startsWith('data:')) return imageUrl
  const base = import.meta.env.BASE_URL || './'
  return `${base}${imageUrl.replace(/^\//, '')}`
}
