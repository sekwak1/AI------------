import { CRITICS, CRITIC_ORDER } from './critics'

export const REBUTTAL_CHIPS = [
  {
    id: 'motive',
    text: '결과가 아니라 선택의 동기와 의지를 먼저 봐야 한다',
  },
  {
    id: 'community',
    text: '이 선택이 공동체와 타자에게 남긴 책임을 물어야 한다',
  },
  {
    id: 'survival',
    text: '승산과 생존 가능성을 계산하지 않은 선택은 공허하다',
  },
]

const ALIGNED_TITLES = {
  nietzsche: '니체와 함께 각본을 찢은 자',
  arendt: '아렌트 편에서 공동체를 지킨 자',
  machiavelli: '마키아벨리와 함께 판을 장악한 자',
}

export function criticAverage(alternative, selectedCritics) {
  const scores = selectedCritics
    .map((id) => alternative?.critiques?.[id]?.score)
    .filter((score) => typeof score === 'number')
  if (!scores.length) return 0
  return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
}

export function leadingCriticId(alternative, selectedCritics) {
  return selectedCritics.reduce((best, id) => {
    const score = alternative?.critiques?.[id]?.score ?? -1
    const bestScore = alternative?.critiques?.[best]?.score ?? -1
    return score > bestScore ? id : best
  }, selectedCritics[0])
}

export function buildChatVerdict({
  alternative,
  selectedCritics,
  votedCriticId,
  lastUserMessage,
}) {
  const voted = CRITICS[votedCriticId]
  const leaderId = leadingCriticId(alternative, selectedCritics)
  const votedScore = alternative?.critiques?.[votedCriticId]?.score ?? 0
  const leaderScore = alternative?.critiques?.[leaderId]?.score ?? 0
  const aligned = votedCriticId === leaderId || Math.abs(votedScore - leaderScore) <= 6
  const snippet = lastUserMessage?.trim()
    ? `“${lastUserMessage.trim().slice(0, 42)}${lastUserMessage.trim().length > 42 ? '…' : ''}”`
    : '이 선택'

  return {
    title: aligned
      ? ALIGNED_TITLES[votedCriticId] || '평론회에 자기 자리를 만든 자'
      : '평론회와 다른 길을 택한 자',
    aligned,
    votedCriticId,
    rebuttalTargetId: null,
    rebuttalText: lastUserMessage || '',
    summary: voted
      ? `${voted.shortName}와 토론하며 ${snippet}에 대해 맞섰다.`
      : `${snippet}에 대해 평론가와 토론했다.`,
    leaderId,
  }
}

export function buildUserVerdict({
  alternative,
  selectedCritics,
  votedCriticId,
  rebuttalTargetId,
  rebuttalText,
}) {
  const voted = CRITICS[votedCriticId]
  const target = CRITICS[rebuttalTargetId]
  const leaderId = leadingCriticId(alternative, selectedCritics)
  const votedScore = alternative?.critiques?.[votedCriticId]?.score ?? 0
  const leaderScore = alternative?.critiques?.[leaderId]?.score ?? 0
  const aligned = votedCriticId === leaderId || Math.abs(votedScore - leaderScore) <= 6

  const title = aligned
    ? ALIGNED_TITLES[votedCriticId] || '평론회에 자기 자리를 만든 자'
    : '평론회와 다른 길을 택한 자'

  const stance = voted
    ? `${voted.shortName}의 편에 서서`
    : '스스로의 기준으로'
  const rebuttal = target
    ? `${target.shortName}에게 “${rebuttalText}”라고 맞섰다`
    : `“${rebuttalText}”라고 반박했다`

  return {
    title,
    aligned,
    votedCriticId,
    rebuttalTargetId,
    rebuttalText,
    summary: `${stance} ${rebuttal}.`,
    leaderId,
  }
}

export function oppositeCriticId(votedCriticId, selectedCritics = CRITIC_ORDER) {
  return selectedCritics.find((id) => id !== votedCriticId) || selectedCritics[0]
}
