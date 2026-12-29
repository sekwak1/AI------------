// 백엔드 API 호출. 실패하면 null 을 돌려주고, 호출한 쪽이 더미 데이터로 대체한다.

const SIMULATE_TIMEOUT_MS = 180_000 // 실제 Agent는 평론·반박까지 1~2분 걸릴 수 있다
const SEARCH_TIMEOUT_MS = 120_000

async function post(path, body, timeoutMs, signal) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  const onAbort = () => ctrl.abort()
  signal?.addEventListener('abort', onAbort)
  try {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      // vite proxy는 백엔드가 꺼져 있으면 본문 없이 500을 돌려준다
      const error = data?.detail || (res.status >= 500 ? `백엔드에 연결할 수 없어요 (HTTP ${res.status})` : `HTTP ${res.status}`)
      return { ok: false, error }
    }
    return { ok: true, data }
  } catch (e) {
    return { ok: false, error: e.name === 'AbortError' ? '시간 초과' : '백엔드에 연결할 수 없어요' }
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}

function isAlternative(d) {
  return d && d.badge && d.radar && Array.isArray(d.alternateTimeline) && d.critiques
}

/** 결과 alternative 객체(+rebuttals, agent_log) 또는 { error } */
export async function simulate({ workId, sceneId, alternativeId, hypothesis, critics }, signal) {
  const r = await post(
    '/api/simulate',
    { work_id: workId, scene_id: sceneId, alternative_id: alternativeId || null, hypothesis: hypothesis || null, critics },
    SIMULATE_TIMEOUT_MS,
    signal,
  )
  if (!r.ok) return { error: r.error }
  if (!isAlternative(r.data)) return { error: '응답 형식이 맞지 않아요' }
  return { alternative: r.data }
}

/** { status: 'found' | 'created' | 'insufficient', work?, message?, reason? } 또는 { error } */
export async function searchWork(query, signal) {
  const r = await post('/api/search_work', { query }, SEARCH_TIMEOUT_MS, signal)
  if (!r.ok) return { error: r.error }
  return r.data
}
