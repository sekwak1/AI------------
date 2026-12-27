const ACCENTS = ['gold', 'emerald', 'crimson']

const THEME_BY_ACCENT = {
  gold: { from: '#1a160c', via: '#3a2e14', to: '#0b0d12', glow: 'rgba(212, 175, 55, 0.28)' },
  emerald: { from: '#0c1a16', via: '#16352c', to: '#0a1014', glow: 'rgba(16, 185, 129, 0.24)' },
  crimson: { from: '#1a0d12', via: '#3a1822', to: '#0c0d12', glow: 'rgba(225, 29, 72, 0.24)' },
}

function clampScore(value) {
  return Math.max(12, Math.min(96, Math.round(value)))
}

function critique(score, headline, analysis, rebuttalTo, rebuttal) {
  return { score, headline, analysis, rebuttalTo, rebuttal }
}

function buildCritiques(workTitle, sceneSeed, altSeed, lean) {
  const sceneTitle = sceneSeed.title
  const altLabel = altSeed.label
  const n = clampScore(lean === 'ideal' ? 82 : lean === 'order' ? 38 : 64)
  const a = clampScore(lean === 'care' ? 88 : lean === 'force' ? 26 : 61)
  const m = clampScore(lean === 'force' || lean === 'order' ? 86 : lean === 'ideal' ? 44 : 67)
  const sceneContext = sceneSeed.summary || ''
  const nPoint = sceneSeed.nietzsche || '이 선택이 스스로의 가치를 세우는가'
  const aPoint = sceneSeed.arendt || '이 선택 이후에도 타자와 공동의 세계가 남는가'
  const mPoint = sceneSeed.machiavelli || '이 선택 앞에서 생존과 주도권을 지키는가'

  return {
    nietzsche: critique(
      n,
      altSeed.nWhy || `「${sceneTitle}」에서 “${altLabel}”는 주어진 각본을 다시 쓰려는 의지로 읽힌다.`,
      altSeed.nWhy
        ? `《${workTitle}》의 「${sceneTitle}」. ${sceneContext} 니체는 여기서 ${nPoint}를 묻는다. “${altLabel}”에 대해 그는 이렇게 본다. ${altSeed.nWhy}`
        : `《${workTitle}》의 이 분기는 인물이 익숙한 도덕에 머물지 않고 스스로 선택의 이름을 붙이는 순간이다. 결과가 위태롭더라도, 수동적으로 운명을 소비하지 않았다는 점이 먼저 보인다.`,
      'machiavelli',
      altSeed.mWhy
        ? `마키아벨리의 시선에서는 ${mPoint} 그 계산을 놓치면, 니체가 말한 자기 극복도 다음 국면에서 쉽게 무너진다.`
        : '마키아벨리는 승산과 생존부터 계산하지만, 계산 가능한 안전만으로는 이 작품이 던진 가치의 질문을 넘어서지 못한다.'
    ),
    arendt: critique(
      a,
      altSeed.aWhy || `이 선택은 개인의 결단을 넘어, 함께 살아야 할 사람들의 세계를 어떻게 바꾸는지로 평가되어야 한다.`,
      altSeed.aWhy
        ? `《${workTitle}》에서 “${altLabel}”를 아렌트는 공적 세계의 문제로 읽는다. ${aPoint} ${altSeed.aWhy}`
        : `《${workTitle}》에서 “${altLabel}”가 남기는 핵심은 영웅의 내면이 아니라, 그 결정 이후에도 타자들이 말할 자리를 잃지 않는가이다. 공적 책임이 빠지면 선의도 쉽게 폭력이 된다.`,
      'nietzsche',
      altSeed.nWhy
        ? `니체는 ${nPoint}를 먼저 보지만, 그 광채가 다른 사람들의 말할 자리를 지우면 아렌트에게 위대한 행위로 남기 어렵다.`
        : '니체는 자기 극복의 광채를 보지만, 그 광채가 다른 사람들의 존엄을 지운다면 위대한 행위로 남기 어렵다.'
    ),
    machiavelli: critique(
      m,
      altSeed.mWhy || `감상적 명분보다, “${altLabel}”가 이후의 판을 실제로 통제할 수 있는지가 더 중요하다.`,
      altSeed.mWhy
        ? `《${workTitle}》의 「${sceneTitle}」에서 마키아벨리는 ${mPoint}를 묻는다. “${altLabel}”에 대해 그는 이렇게 계산한다. ${altSeed.mWhy}`
        : `《${workTitle}》의 「${sceneTitle}」은 결국 누가 정보와 생존의 주도권을 쥐는가의 문제다. 선택이 기습이 되려면 다음 반격까지 계산한 후속 조치가 있어야 한다.`,
      'arendt',
      altSeed.aWhy
        ? `아렌트는 ${aPoint}를 묻는다. 살아남아 판을 지켜도, 타자가 말할 자리가 사라지면 그 승리는 오래가지 못한다.`
        : '아렌트가 강조하는 합의와 절차는 위기가 지나간 뒤에야 힘을 갖는다. 칼끝이 닿은 분기에서는 살아남아 판을 지킨 쪽이 다음 질서를 말한다.'
    ),
  }
}

function buildAlternative(work, sceneSeed, sceneIndex, altSeed, altIndex) {
  const lean = altSeed.lean || (altIndex === 0 ? 'order' : 'ideal')
  const radarBase = {
    order: { hope: 46, order: 78, salvation: 40, idealism: 28, agency: 62 },
    ideal: { hope: 74, order: 42, salvation: 80, idealism: 86, agency: 78 },
    care: { hope: 70, order: 58, salvation: 84, idealism: 72, agency: 68 },
    force: { hope: 40, order: 36, salvation: 24, idealism: 22, agency: 88 },
  }[lean]

  return {
    id: `${work.id}-s${sceneIndex + 1}-alt-${altIndex + 1}`,
    label: altSeed.label,
    shortTag: altSeed.shortTag,
    hypothesis: altSeed.hypothesis,
    radar: radarBase,
    badge: {
      title: altSeed.badgeTitle,
      archetype: altSeed.archetype,
      accent: lean === 'force' ? 'crimson' : lean === 'ideal' || lean === 'care' ? 'emerald' : 'gold',
      verdict: altSeed.verdict,
    },
    alternateTimeline: [
      {
        phase: '즉각적 여파',
        title: altSeed.beats[0],
        detail: `${altSeed.hypothesis} 그 직후 원작의 긴장 구도가 빠르게 다시 짜인다.`,
      },
      {
        phase: '중기 전개',
        title: altSeed.beats[1],
        detail: `주변 인물들은 바뀐 선택에 맞춰 동맹과 침묵의 방식을 수정하고, 《${work.title}》의 중반이 다른 윤리적 온도를 띤다.`,
      },
      {
        phase: '최종 귀결',
        title: altSeed.beats[2],
        detail: altSeed.verdict,
      },
    ],
    alternateFates: work.cast.map((name, idx) => ({
      name,
      fate:
        idx === 0
          ? `${altSeed.shortTag}의 대가를 가장 먼저 떠안는 인물`
          : idx === 1
            ? '바뀐 분기 앞에서 원작과 다른 선택을 강요받음'
            : '재편된 질서 속에서 새로운 증언자로 남음',
    })),
    critiques: buildCritiques(work.title, sceneSeed, altSeed, lean),
  }
}

export function transformCuratedWork(seed, archiveIndex) {
  const accent = seed.accent || ACCENTS[archiveIndex % ACCENTS.length]
  const theme = {
    ...THEME_BY_ACCENT[accent],
    label: seed.themeLabel,
  }

  return {
    id: seed.id,
    title: seed.title,
    originalTitle: seed.originalTitle,
    year: String(seed.year),
    genre: seed.genre,
    medium: seed.genre,
    director: seed.director,
    archiveCode: `ARC-${String(archiveIndex + 1).padStart(2, '0')} · ${seed.archivePlace}`,
    tagline: seed.tagline,
    aliases: seed.aliases,
    accent,
    imageUrl: `images/${seed.id}.png`,
    imagePrompt: seed.imagePrompt,
    themeTone: theme,
    scenes: seed.scenes.map((sceneSeed, sceneIndex) => ({
      id: `${seed.id}-scene-${sceneIndex + 1}`,
      indexLabel: `SCENE 0${sceneIndex + 1}`,
      episodeOrTime: sceneSeed.episodeOrTime,
      title: sceneSeed.title,
      summary: sceneSeed.summary,
      symbolism: sceneSeed.symbolism,
      causality: {
        cause: sceneSeed.cause,
        originalChoice: sceneSeed.originalChoice,
        consequence: sceneSeed.consequence,
      },
      originalRadar: { hope: 52, order: 48, salvation: 58, idealism: 60, agency: 64 },
      originalTimeline: [
        {
          phase: '즉각적 여파',
          title: sceneSeed.canonBeats[0],
          detail: sceneSeed.consequence,
        },
        {
          phase: '중기 전개',
          title: sceneSeed.canonBeats[1],
          detail: `원작의 선택은 《${seed.title}》의 인물들을 다음 딜레마로 밀어 넣는다.`,
        },
        {
          phase: '최종 귀결',
          title: sceneSeed.canonBeats[2],
          detail: seed.tagline,
        },
      ],
      originalFates: seed.cast.map((name) => ({
        name,
        fate: `원작의 「${sceneSeed.title}」 이후에도 선택의 여파를 안고 살아간다`,
      })),
      alternatives: sceneSeed.alternatives.map((altSeed, altIndex) =>
        buildAlternative(seed, sceneSeed, sceneIndex, altSeed, altIndex)
      ),
      imageUrl: `images/${seed.id}-scene-${sceneIndex + 1}.png`,
      imagePrompt: sceneSeed.imagePrompt,
      philosopherPoints: [
        {
          criticId: 'nietzsche',
          point: sceneSeed.nietzsche || `${sceneSeed.originalChoice} — 이 선택이 스스로의 가치를 세우는가`,
        },
        {
          criticId: 'arendt',
          point: sceneSeed.arendt || `「${sceneSeed.title}」 이후에도 타자와 공동의 세계가 남는가`,
        },
        {
          criticId: 'machiavelli',
          point: sceneSeed.machiavelli || `${sceneSeed.cause} 앞에서 생존과 주도권을 지키는가`,
        },
      ],
    })),
  }
}

export function validateArchiveWork(work) {
  const errors = []
  const requiredWork = [
    'id',
    'title',
    'originalTitle',
    'year',
    'genre',
    'imageUrl',
    'imagePrompt',
    'scenes',
  ]
  for (const key of requiredWork) {
    if (work[key] == null || work[key] === '') errors.push(`${work.id || '?'} missing ${key}`)
  }
  if (!Array.isArray(work.scenes) || work.scenes.length === 0) {
    errors.push(`${work.id} has no scenes`)
  }
  for (const scene of work.scenes || []) {
    if (!scene.summary) errors.push(`${scene.id} missing summary`)
    if (!Array.isArray(scene.alternatives) || scene.alternatives.length !== 2) {
      errors.push(`${scene.id} needs exactly 2 alternatives`)
    }
    if (!Array.isArray(scene.philosopherPoints) || scene.philosopherPoints.length < 2) {
      errors.push(`${scene.id} needs 2+ philosopher points`)
    }
    for (const alt of scene.alternatives || []) {
      const critics = Object.keys(alt.critiques || {})
      if (critics.length < 2) errors.push(`${alt.id} needs 2+ critiques`)
    }
  }
  return errors
}
