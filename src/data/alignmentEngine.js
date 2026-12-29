const ALIGNMENTS = {
  'lawful-good': {
    id: 'lawful-good',
    law: 'lawful',
    moral: 'good',
    nameKo: '질서 선',
    nameEn: 'Lawful Good',
    blurb:
      '규칙과 타인을 함께 지키려 했습니다. 당신이 고른 길과 반박은, 선을 개인 감정에 맡기지 않고 공적 질서 안에서 실현하려는 쪽에 가깝습니다.',
  },
  'neutral-good': {
    id: 'neutral-good',
    law: 'neutral',
    moral: 'good',
    nameKo: '중립 선',
    nameEn: 'Neutral Good',
    blurb:
      '법이든 파격이든, 사람을 살리는 쪽을 우선했습니다. 절차보다 결과가 누군가를 지키느냐를 기준으로 토론에 들어갔습니다.',
  },
  'chaotic-good': {
    id: 'chaotic-good',
    law: 'chaotic',
    moral: 'good',
    nameKo: '혼돈 선',
    nameEn: 'Chaotic Good',
    blurb:
      '기존 각본과 명령을 의심하면서도, 그 반항의 방향은 타인을 구하려는 쪽이었습니다. 규칙보다 양심을 앞에 둔 선택입니다.',
  },
  'lawful-neutral': {
    id: 'lawful-neutral',
    law: 'lawful',
    moral: 'neutral',
    nameKo: '질서 중립',
    nameEn: 'Lawful Neutral',
    blurb:
      '선악의 선언보다 절차, 제도, 균형 있는 판단을 중시했습니다. 당신이 남긴 반박은 감정을 걷어내고 규칙을 지키려는 목소리에 가깝습니다.',
  },
  'true-neutral': {
    id: 'true-neutral',
    law: 'neutral',
    moral: 'neutral',
    nameKo: '절대 중립',
    nameEn: 'True Neutral',
    blurb:
      '한쪽으로 기울기보다 여러 평론가의 렌즈를 저울질했습니다. 이 분기에서 당신은 단일한 선악보다, 선택의 무게 자체를 관찰하는 자리에 섰습니다.',
  },
  'chaotic-neutral': {
    id: 'chaotic-neutral',
    law: 'chaotic',
    moral: 'neutral',
    nameKo: '혼돈 중립',
    nameEn: 'Chaotic Neutral',
    blurb:
      '누구의 도덕도 완전히 따르지 않고, 자신의 의지로 판을 흔들었습니다. 선의를 내세우기보다 속박을 거부하는 선택이 더 뚜렷합니다.',
  },
  'lawful-evil': {
    id: 'lawful-evil',
    law: 'lawful',
    moral: 'evil',
    nameKo: '질서 악',
    nameEn: 'Lawful Evil',
    blurb:
      '질서와 권력을 도구로 삼아 판을 장악하려 했습니다. 규칙은 지키되, 그 규칙이 누구를 짓밟는지는 부차적으로 두었습니다.',
  },
  'neutral-evil': {
    id: 'neutral-evil',
    law: 'neutral',
    moral: 'evil',
    nameKo: '중립 악',
    nameEn: 'Neutral Evil',
    blurb:
      '명분과 절차보다 이득과 생존을 앞에 두었습니다. 당신이 고른 길과 반박은, 대가를 계산한 뒤 차갑게 밀고 나가는 쪽에 가깝습니다.',
  },
  'chaotic-evil': {
    id: 'chaotic-evil',
    law: 'chaotic',
    moral: 'evil',
    nameKo: '혼돈 악',
    nameEn: 'Chaotic Evil',
    blurb:
      '제약도 연민도 거의 남기지 않고 결단을 밀었습니다. 이 분기에서 당신의 선택은 파괴와 의지를 도덕보다 앞에 둔 자리에 놓입니다.',
  },
}

const GRID = [
  ['lawful-good', 'neutral-good', 'chaotic-good'],
  ['lawful-neutral', 'true-neutral', 'chaotic-neutral'],
  ['lawful-evil', 'neutral-evil', 'chaotic-evil'],
]

function userCorpus(chatHistories) {
  return Object.values(chatHistories || {})
    .flat()
    .filter((message) => message?.role === 'user' && message.text)
    .map((message) => message.text)
    .join(' ')
}

function clamp(value, lo, hi) {
  return Math.max(lo, Math.min(hi, value))
}

export function assignAlignment({ alternative, chatHistories = {}, discussedCriticIds = [] }) {
  const radar = alternative?.radar || {}
  const tag = `${alternative?.shortTag || ''} ${alternative?.label || ''} ${alternative?.hypothesis || ''}`
  const talk = userCorpus(chatHistories)

  let law = (radar.order ?? 50) - (radar.agency ?? 50)
  let good =
    ((radar.hope ?? 50) + (radar.salvation ?? 50) + (radar.idealism ?? 50)) / 3 - 50

  if (alternative?.badge?.accent === 'emerald') good += 10
  if (alternative?.badge?.accent === 'crimson') good -= 12
  if (alternative?.badge?.accent === 'gold') law += 4

  if (/보고|재판|제도|격리|보호/.test(tag)) {
    law += 16
    good += 10
  }
  if (/순응|명령|장악|출세/.test(tag)) {
    law += 14
    good -= 10
  }
  if (/사살|죽게|거부|방아쇠/.test(tag)) {
    law -= 8
    good -= 16
  }
  if (/대화|연대|손을|화해/.test(tag)) {
    law -= 10
    good += 14
  }

  if (discussedCriticIds.includes('arendt')) {
    law += 12
    good += 8
  }
  if (discussedCriticIds.includes('nietzsche')) {
    law -= 14
    good += 2
  }
  if (discussedCriticIds.includes('machiavelli')) {
    law += 8
    good -= 14
  }

  if (/책임|공동체|타자|시민|연대|공적|제도/.test(talk)) {
    law += 14
    good += 10
  }
  if (/의지|자유|각본|운명|용기/.test(talk)) law -= 14
  if (/생존|권력|승산|현실|효율|체제/.test(talk)) {
    law += 6
    good -= 12
  }
  if (/살리|구하|용서|지키/.test(talk)) good += 12
  if (/죽|사살|포기|제거/.test(talk)) good -= 14
  if (/동의|맞다|지지/.test(talk) && discussedCriticIds.includes('machiavelli')) good -= 8
  if (/동의|맞다|지지/.test(talk) && discussedCriticIds.includes('arendt')) {
    law += 6
    good += 6
  }
  if (/반대|틀렸|아니/.test(talk)) law -= 4

  law = clamp(law, -80, 80)
  good = clamp(good, -80, 80)

  const lawAxis = law >= 16 ? 'lawful' : law <= -16 ? 'chaotic' : 'neutral'
  const moralAxis = good >= 16 ? 'good' : good <= -16 ? 'evil' : 'neutral'
  const id = lawAxis === 'neutral' && moralAxis === 'neutral' ? 'true-neutral' : `${lawAxis}-${moralAxis}`
  const alignment = ALIGNMENTS[id] || ALIGNMENTS['true-neutral']

  return {
    ...alignment,
    lawScore: Math.round(law),
    goodScore: Math.round(good),
  }
}

export function alignmentGrid() {
  return GRID.map((row) => row.map((id) => ALIGNMENTS[id]))
}

export { ALIGNMENTS }
