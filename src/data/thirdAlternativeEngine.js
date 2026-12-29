import { buildCustomAlternative } from './customHypothesisEngine'

const STRATEGIES = [
  {
    id: 'alliance',
    tag: '위험한 연대',
    pattern: /(연대|협력|화해|동맹|함께|구하|살리|용서|손을)/,
    label: (lead, other, scene) =>
      other
        ? `${lead}가 ${other}와 함께 「${scene.title}」의 결정을 다시 내렸다면?`
        : `${lead}가 혼자 결정하지 않고 「${scene.title}」에서 주변과 의논했다면?`,
    hypothesis: (lead, other, scene) =>
      `${lead}가 원작의 선택 “${scene.causality.originalChoice}” 대신 ${
        other ? `${other}와 연대하며` : '주변과 손을 잡으며'
      } 이 장면을 함께 통과한다.`,
  },
  {
    id: 'expose',
    tag: '진실 폭로',
    pattern: /(폭로|공개|진실|고발|증언|재판|보고|알리)/,
    label: (lead, _other, scene) =>
      `${lead}가 「${scene.title}」에서 숨겨진 사실을 사람들 앞에 드러냈다면?`,
    hypothesis: (lead, _other, scene) =>
      `${lead}가 이 장면에서 진실을 숨기지 않고 공개함으로써 원작의 인과를 흔든다.`,
  },
  {
    id: 'escape',
    tag: '운명 이탈',
    pattern: /(도망|도주|떠나|숨|포기|은둔|거부|외면|이탈)/,
    label: (lead, _other, scene) =>
      `${lead}가 「${scene.title}」의 숙명을 거부하고 그 자리에서 빠져나갔다면?`,
    hypothesis: (lead, _other, scene) =>
      `${lead}가 「${scene.title}」에서 예정된 선택을 거부하고 현장을 떠난다.`,
  },
  {
    id: 'power',
    tag: '권력 장악',
    pattern: /(권력|거래|타협|장악|통제|체제|순응|명령)/,
    label: (lead, _other, scene) =>
      `${lead}가 명분보다 「${scene.title}」의 주도권을 먼저 쥐었다면?`,
    hypothesis: (lead, _other, scene) =>
      `${lead}가 이 분기점에서 권력과 거래를 통해 주도권을 장악한다.`,
  },
  {
    id: 'rupture',
    tag: '정면 돌파',
    pattern: /(파괴|복수|공격|제거|살해|전쟁|폭파)/,
    label: (lead, _other, scene) =>
      `${lead}가 망설임을 버리고 「${scene.title}」의 질서를 정면으로 깨뜨렸다면?`,
    hypothesis: (lead, _other, scene) =>
      `${lead}가 이 장면에서 기존 질서를 정면으로 깨뜨려 인과를 바꾼다.`,
  },
]

function sceneText(scene) {
  return [
    scene.title,
    scene.summary,
    scene.causality?.cause,
    scene.causality?.originalChoice,
    scene.causality?.consequence,
  ]
    .filter(Boolean)
    .join(' ')
}

function nameAppears(text, name) {
  if (!name) return false
  if (text.includes(name)) return true
  return name
    .split(/\s+/)
    .filter((part) => part.length >= 2)
    .some((part) => text.includes(part))
}

function leadName(scene) {
  const name = scene.originalFates?.[0]?.name
  return nameAppears(sceneText(scene), name) ? name : '이 장면의 주인공'
}

function allyName(scene) {
  const text = sceneText(scene)
  const lead = scene.originalFates?.[0]?.name
  return (
    (scene.originalFates || [])
      .slice(1)
      .map((item) => item.name)
      .find((name) => name && name !== lead && nameAppears(text, name)) || ''
  )
}

function sceneCorpus(scene) {
  return [
    scene.causality?.originalChoice,
    ...(scene.alternatives || []).flatMap((alt) => [alt.label, alt.shortTag, alt.hypothesis]),
  ]
    .filter(Boolean)
    .join(' ')
}

function pickStrategy(scene) {
  const corpus = sceneCorpus(scene)
  return STRATEGIES.find((strategy) => !strategy.pattern.test(corpus)) || STRATEGIES[0]
}

export function buildThirdAlternative(work, scene) {
  const lead = leadName(scene)
  const other = allyName(scene)
  const strategy = pickStrategy(scene)
  const label = strategy.label(lead, other, scene)
  const hypothesis = strategy.hypothesis(lead, other, scene)

  return buildCustomAlternative(work, scene, hypothesis, {
    id: `${scene.id}-alt-3`,
    isCustom: false,
    isGeneratedThird: true,
    label,
    shortTag: strategy.tag,
    hypothesis,
  })
}

export function getSceneChoices(work, scene) {
  if (!work || !scene) return []
  return [...(scene.alternatives || []), buildThirdAlternative(work, scene)]
}
