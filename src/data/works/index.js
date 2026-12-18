import { ergoProxy } from './ergoProxy'
import { monster } from './monster'
import { bladeRunner } from './bladeRunner'

export const WORKS = [ergoProxy, monster, bladeRunner]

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
      // 한 글자 별칭('조' 등)이 '조커' 같은 다른 작품 검색을 가로채지 않도록 2글자 이상만 부분 일치
      return candidates.some(
        (c) => c.length >= 2 && (c.includes(normalized) || normalized.includes(c))
      )
    }) || null
  )
}
