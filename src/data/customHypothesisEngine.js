/**
 * Synthesizes a coherent, philosophically responsive alternate-ending simulation
 * when the user enters a custom 1-line "What If" hypothesis.
 */

const clamp = (val, min = 10, max = 98) => Math.max(min, Math.min(max, Math.round(val)))

function protagonistName(scene) {
  return scene.originalFates?.[0]?.name || '주인공'
}

function counterpartName(scene) {
  return scene.originalFates?.[1]?.name || '주변 인물'
}

export function buildCustomAlternative(work, scene, rawText, options = {}) {
  const hypothesis = rawText.trim()
  const lower = hypothesis.toLowerCase()
  const lead = protagonistName(scene)
  const other = counterpartName(scene)

  const hasViolent = /(죽|쏘|암살|파괴|폭파|제거|격추|살해|공격|복수|전쟁)/.test(lower)
  const hasExpose = /(폭로|공개|방송|진실|알리|고발|선언|증언|재판)/.test(lower)
  const hasEscape = /(도망|도주|떠나|숨|포기|은둔|정착|거부|외면)/.test(lower)
  const hasAlliance = /(동맹|협력|화해|대화|설득|구하|살리|함께|연대|용서|손을)/.test(lower)
  const hasPower = /(지배|권력|거래|타협|장악|통제|체제|왕|신)/.test(lower)

  const base = scene.originalRadar

  let radar = {
    hope: base.hope,
    order: base.order,
    salvation: base.salvation,
    idealism: base.idealism,
    agency: clamp(base.agency + 12),
  }

  let badge = {
    title: '미지의 분기 설계자',
    archetype: '독창적 서사 변주자',
    accent: 'gold',
    verdict: '원작이 감히 열지 못한 제3의 문을 스스로 열어젖히며, 등장인물들의 숙명을 완전히 새로운 궤도로 옮겨 놓았다.',
  }

  let nScore = 76
  let aScore = 64
  let mScore = 68

  if (hasViolent) {
    radar = {
      hope: clamp(base.hope - 14),
      order: clamp(base.order - 18),
      salvation: clamp(base.salvation - 26),
      idealism: clamp(base.idealism - 30),
      agency: clamp(base.agency + 18),
    }
    badge = {
      title: '비극의 설계자',
      archetype: '과격한 운명 절단자',
      accent: 'crimson',
      verdict: '망설임 대신 단호한 파괴를 택함으로써 원작의 굴레를 단칼에 끊었지만, 그 파편이 새로운 비극을 낳았다.',
    }
    nScore = 82
    aScore = 24
    mScore = 89
  } else if (hasAlliance) {
    radar = {
      hope: clamp(base.hope + 24),
      order: clamp(base.order + 12),
      salvation: clamp(base.salvation + 22),
      idealism: clamp(base.idealism + 20),
      agency: clamp(base.agency + 10),
    }
    badge = {
      title: '위험한 이상주의자',
      archetype: '연대의 개척자',
      accent: 'emerald',
      verdict: '고독과 불신이 지배하던 원작의 문법을 깨고, 타자와의 연대를 통해 가장 인간적인 돌파구를 만들어냈다.',
    }
    nScore = 62
    aScore = 91
    mScore = 54
  } else if (hasExpose) {
    radar = {
      hope: clamp(base.hope + 8),
      order: clamp(base.order - 24),
      salvation: clamp(base.salvation - 6),
      idealism: clamp(base.idealism + 26),
      agency: clamp(base.agency + 20),
    }
    badge = {
      title: '금기를 깬 전령',
      archetype: '급진적 진실 폭로자',
      accent: 'gold',
      verdict: '은폐 위에 세워진 거짓 평화를 정면으로 깨뜨렸지만, 진실의 빛이 불러온 혼란은 오롯이 남은 자들의 몫이 되었다.',
    }
    nScore = 86
    aScore = 74
    mScore = 38
  } else if (hasPower) {
    radar = {
      hope: clamp(base.hope - 12),
      order: clamp(base.order + 28),
      salvation: clamp(base.salvation - 22),
      idealism: clamp(base.idealism - 34),
      agency: clamp(base.agency + 8),
    }
    badge = {
      title: '냉혹한 현실정치인',
      archetype: '권력 구도의 재편자',
      accent: 'crimson',
      verdict: '도덕적 순결함 대신 체제의 주도권을 쥐는 길을 택함으로써, 파국은 막았으되 이상은 영원히 유예되었다.',
    }
    nScore = 58
    aScore = 29
    mScore = 93
  } else if (hasEscape) {
    radar = {
      hope: clamp(base.hope + 6),
      order: clamp(base.order + 10),
      salvation: clamp(base.salvation + 18),
      idealism: clamp(base.idealism - 14),
      agency: clamp(base.agency - 8),
    }
    badge = {
      title: '운명의 이탈자',
      archetype: '실존적 은둔자',
      accent: 'emerald',
      verdict: '거대한 숙명의 무대에서 스스로 퇴장함으로써 개인의 생존은 지켜냈지만, 남겨진 세계의 모순은 미완으로 남았다.',
    }
    nScore = 48
    aScore = 36
    mScore = 73
  }

  const cleanedHyp = hypothesis.replace(/[?？]+$/g, '')
  const shortHyp = cleanedHyp.length > 46 ? `${cleanedHyp.slice(0, 46)}…` : cleanedHyp
  const isCustom = options.isCustom !== false && !options.isGeneratedThird

  return {
    id: options.id || `custom-${scene.id}-${Date.now()}`,
    isCustom,
    isGeneratedThird: Boolean(options.isGeneratedThird),
    label: options.label || hypothesis,
    shortTag: options.shortTag || (isCustom ? '사용자 가설' : '제3의 선택'),
    hypothesis:
      options.hypothesis ||
      `《${work.title}》의 핵심 분기점「${scene.title}」에서 원작의 선택 “${scene.causality.originalChoice}” 대신 “${hypothesis}”를 실행한다.`,
    radar,
    badge,
    alternateTimeline: [
      {
        phase: '즉각적 여파',
        title: `${lead}의 선택이 장면을 뒤집다`,
        detail: `「${scene.title}」에서 “${shortHyp}”라는 선택이 실행되는 순간, 원작의 선택 “${scene.causality.originalChoice}”가 예정했던 긴장이 단숨에 바뀐다.`,
      },
      {
        phase: '중기 전개',
        title: `${other}를 둘러싼 세력 재편`,
        detail: `${other}를 비롯한 주변 인물들은 ${lead}의 돌발 행동에 맞춰 기존 동맹과 적대를 다시 짜며, 원작에 없던 제3의 국면이 열린다.`,
      },
      {
        phase: '최종 귀결',
        title: `${badge.title}의 결말`,
        detail: `${badge.verdict} 《${work.title}》의 세계는 원작의 귀결 “${scene.causality.consequence}”와 다른 균형점에 도달한다.`,
      },
    ],
    alternateFates: (scene.originalFates || []).map((item, idx) => ({
      name: item.name,
      fate:
        idx === 0
          ? `“${shortHyp}”의 여파를 온몸으로 감당하며 새 운명을 개척`
          : idx === 1
          ? '바뀐 분기점 속에서 원작과 전혀 다른 선택의 기로에 섬'
          : '재편된 질서 속에서 새로운 증언자이자 생존자로 남음',
    })),
    critiques: {
      nietzsche: {
        score: nScore,
        headline: hasEscape
          ? '운명의 무대를 벗어난 점은 흥미로우나, 정면 돌파 대신 안온한 퇴각을 택한 아쉬움이 남는다.'
          : `“${shortHyp}” — 원작의 정해진 도덕과 각본을 스스로 깨뜨린 능동적 의지가 선명하다.`,
        analysis: `「${scene.title}」에서 기존 인과율을 거부하고 전혀 다른 가설을 밀어붙인 태도는, 주어진 역할에 안주하지 않고 스스로 가치의 기준을 다시 쓰려는 시도다. 결과가 비극이든 환희든, 주체가 운명의 수동적 관객에서 저자로 올라섰다는 점에 주목해야 한다.`,
        rebuttalTo: 'machiavelli',
        rebuttal:
          '마키아벨리는 이 가설의 승산과 리스크부터 계산하지만, 계산 가능한 안전지대 안에서는 결코 《' +
          work.title +
          '》의 낡은 질서를 넘어서는 새로운 인간상이 탄생하지 않는다.',
      },
      arendt: {
        score: aScore,
        headline: hasViolent || hasPower
          ? '단독의 결단과 힘의 논리가 앞서는 순간, 함께 살아갈 타자들의 목소리가 지워질 위험이 크다.'
          : '기존 시스템의 관성을 멈추고 새로운 공적 가능성을 질문하게 만든 의미 있는 균열이다.',
        analysis: `이 가설은 「${scene.title}」이 던지는 윤리적 딜레마를 개인의 내면에만 가두지 않고 세계 전체의 조건으로 확장한다. 다만 그 선택이 사유 없는 폭력이나 사적 도피로 흐르지 않으려면, 바뀐 결과에 대해 타자들과 책임을 나눌 공적 공간이 반드시 뒤따라야 한다.`,
        rebuttalTo: 'nietzsche',
        rebuttal:
          '니체는 각본을 깬 주체의 의지에만 점수를 주지만, 그 선택이 불러온 파장을 함께 견뎌야 하는 공동체 구성원들의 안전과 존엄을 빼놓고는 어떤 행위도 위대할 수 없다.',
      },
      machiavelli: {
        score: mScore,
        headline: hasAlliance || hasExpose
          ? '명분은 근사하지만, 상대 세력의 즉각적인 반격과 권력 공백을 통제할 방책이 부족하다.'
          : '감상적 망설임을 걷어내고 국면의 주도권을 스스로 쥐려 한 점에서 현실적 감각이 돋보인다.',
        analysis: `「${scene.title}」의 본질은 결국 누가 정보와 생존의 주도권을 쥐는가의 문제다. “${shortHyp}”라는 분기는 적의 예측을 깨뜨리는 기습 효과를 발휘하지만, 이후 벌어질 체제의 반작용까지 계산해 후속 방어선을 구축해야만 진정한 승리로 굳어질 수 있다.`,
        rebuttalTo: 'arendt',
        rebuttal:
          '아렌트가 강조하는 공적 합의와 윤리적 절차는 위기가 끝난 뒤에나 가능하다. 칼끝이 목에 닿은 분기점에서는 결국 살아남아 판을 장악한 자만이 다음 질서를 말할 자격이 있다.',
      },
    },
  }
}
