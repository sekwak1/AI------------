const KEYWORD_RULES = [
  { id: 'agree', pattern: /동의|맞다|맞아요|그래요|옳|인정|공감|지지|일리/ },
  { id: 'disagree', pattern: /반대|틀렸|아니|동의하지|잘못|지나친|위험|과하/ },
  { id: 'duty', pattern: /책임|공동체|타자|시민|연대|공적|함께|희생/ },
  { id: 'power', pattern: /생존|권력|승산|현실|계산|효율|체제|전략/ },
  { id: 'will', pattern: /의지|가치|운명|자유|각본|주체|용기|창조/ },
  { id: 'original', pattern: /원작|원래|기존|본편/ },
  { id: 'score', pattern: /점수|평가|몇 점|채점/ },
  { id: 'why', pattern: /왜|이유|근거|어째서|어떻게 생각/ },
  { id: 'result', pattern: /결과|여파|결말|운명|인물|전개/ },
  { id: 'rebuttal', pattern: /반박|다른 평론|니체|아렌트|마키아벨리|프롬|에피쿠로스|보부아르/ },
]

function firstSentences(text, count = 1) {
  if (!text) return ''
  const parts = String(text)
    .split(/(?<=다\.|까\?|요\.|다!|다”)/)
    .map((part) => part.trim())
    .filter(Boolean)
  return parts.slice(0, count).join(' ')
}

function pick(list, seed) {
  if (!list?.length) return ''
  return list[Math.abs(seed) % list.length]
}

function detectKind(text) {
  const source = text || ''
  const hit = KEYWORD_RULES.find((rule) => rule.pattern.test(source))
  return hit?.id || 'default'
}

function mentionedCriticId(text) {
  const source = text || ''
  if (/니체/.test(source)) return 'nietzsche'
  if (/아렌트/.test(source)) return 'arendt'
  if (/마키아벨리/.test(source)) return 'machiavelli'
  if (/프롬/.test(source)) return 'fromm'
  if (/에피쿠로스/.test(source)) return 'epicurus'
  if (/보부아르/.test(source)) return 'beauvoir'
  return null
}

const VOICE = {
  nietzsche: {
    agree: [
      '그 동의는 편해 보이지만, 중요한 건 당신이 원작의 각본을 끊었느냐입니다.',
      '맞습니다. 안락한 복종보다, 스스로 가치를 세운 쪽이 훨씬 무겁습니다.',
    ],
    disagree: [
      '반발은 좋습니다. 다만 그 반발이 노예도덕의 메아리인지, 당신 자신의 의지인지 가려 보십시오.',
      '반대는 자유의 증거일 수 있습니다. 그러나 두려움에서 나온 반대는 또 다른 굴레입니다.',
    ],
    duty: [
      '타자를 핑계 삼아 주체의 망치를 내려놓으면, 공동체는 더 오래 잠듭니다.',
      '책임이란 말을 좋아하지만, 책임이 복종의 다른 이름일 때가 있습니다.',
    ],
    power: [
      '생존만 계산하면 인간은 잘 길들여진 가축이 됩니다. 나는 그 계산을 승리라 부르지 않습니다.',
      '권력의 효율은 종종 영혼을 값싸게 팝니다.',
    ],
    will: [
      '바로 그 지점입니다. 운명의 각본을 찢지 못하면 선택은 흉내에 불과합니다.',
      '자유의지는 결과가 아니라, 기존 가치를 깨고 새 가치를 세웠는가에서 드러납니다.',
    ],
    original: [
      '원작은 익숙한 감옥입니다. 익숙하다고 해서 더 참된 것은 아닙니다.',
      '원래의 길을 지키자는 말은, 이미 쓰인 운명 앞에서 무릎 꿇겠다는 선언과 닮았습니다.',
    ],
    score: [
      '점수는 채점표일 뿐입니다. 내가 묻는 건 단 하나, 주체가 각본을 부쉈는가입니다.',
      '숫자에 매달리지 마십시오. 비겁한 고득점보다 위험한 저울질이 더 정직할 수 있습니다.',
    ],
    why: [
      '이유는 단순합니다. 거짓된 평온을 연장하는 삶은, 삶이라 부를 가치가 없습니다.',
      '나는 결과가 아니라 그 선택이 주체를 일으켜 세웠는지를 봅니다.',
    ],
    result: [
      '결말이 비극이라도, 스스로 선택한 심연이라면 나는 그것을 고귀하다 봅니다.',
      '여파가 혼돈인 것과, 주체가 사라진 평온은 전혀 다른 실패입니다.',
    ],
    rebuttal: [
      '다른 평론가는 질서와 생존을 셈합니다. 나는 그 셈이 인간을 작게 만든다고 봅니다.',
      '반박은 환영합니다. 다만 안전과 효율의 언어로 의지를 지우지 마십시오.',
    ],
    default: [
      '그 말을 의지 쪽으로 밀면 길이 열리고, 안심 쪽으로 밀면 다시 각본에 갇힙니다.',
      '질문을 더 날카롭게 하십시오. 이 선택이 당신을 주인으로 만들었습니까, 관객으로 남겼습니까?',
    ],
  },
  arendt: {
    agree: [
      '동의해 주셔서 감사합니다. 다만 동의만으로는 공적 공간이 열리지 않습니다. 누가 함께 사유했는지를 봐야 합니다.',
      '그 공감은 출발점입니다. 다음은 이름 없는 타자가 이 선택 뒤에 설 자리가 있었는가입니다.',
    ],
    disagree: [
      '반대는 정치의 시작일 수 있습니다. 다만 그 반대가 단독의 분노에 머물면 공허합니다.',
      '틀렸다고 느끼는 감각을 여론처럼 쓰지 마십시오. 숙의의 자리를 여십시오.',
    ],
    duty: [
      '바로 그 책임입니다. 사유 없는 결단은 선의라도 폭력과 닮습니다.',
      '공동체란 결과가 아니라, 타자와 함께 말할 수 있는 공간이 남았는가입니다.',
    ],
    power: [
      '생존 전략이 공적 세계를 삼키면, 남는 것은 관리된 침묵뿐입니다.',
      '효율은 통치의 언어입니다. 정치의 언어는 함께 나타날 자유입니다.',
    ],
    will: [
      '단독의 용기는 빛날 수 있습니다. 그러나 타자의 세계 없이 휘두른 망치는 정치가 아니라 파괴입니다.',
      '자유는 고립된 주체의 소유물이 아니라, 사람들 사이에서만 나타납니다.',
    ],
    original: [
      '원작이 지킨 질서를 낭만화하지 마십시오. 그 질서가 사유를 막았다면 그것도 폭력입니다.',
      '원래의 선택이 익숙하다고 해서, 공적 책임이 면제되지는 않습니다.',
    ],
    score: [
      '점수는 한 기준의 요약입니다. 나는 이 선택이 공적 세계와 타자를 남겼는지를 봅니다.',
      '숫자는 보조입니다. 무너진 지붕 아래 누가 남았는지를 먼저 읽으십시오.',
    ],
    why: [
      '나는 영웅의 동기보다, 그 행위가 타인에게 남긴 세계를 묻습니다.',
      '이유는 이겁니다. 숙의 없이 던진 진실은 해방이 아니라 충격이 되기 쉽습니다.',
    ],
    result: [
      '결말이 보여 주는 것은 누가 살고 누가 지워졌는가입니다. 그 목록이 곧 정치적 성적표입니다.',
      '여파를 인물의 운명으로만 읽지 마십시오. 공적 공간이 열렸는지, 닫혔는지를 보십시오.',
    ],
    rebuttal: [
      '다른 평론가는 의지와 생존을 말합니다. 나는 그 둘이 타자를 지울 때 침묵하지 못합니다.',
      '반박은 대화입니다. 대화가 사라지는 순간, 선택은 이미 정치를 떠난 겁니다.',
    ],
    default: [
      '그 문장을 공적 세계에 올려 보십시오. 누가 대답할 수 있고, 누가 침묵하게 됩니까?',
      '나는 당신의 질문에서 연대의 자리를 찾습니다. 그 자리가 없다면 말을 더 다듬어야 합니다.',
    ],
  },
  machiavelli: {
    agree: [
      '동의는 값쌉니다. 동의 뒤에 병력, 동맹, 출구가 있는지 말하십시오.',
      '맞다면 그 맞음을 권력의 언어로 번역해야 합니다. 감정은 전황이 아닙니다.',
    ],
    disagree: [
      '반대해도 좋습니다. 다만 반대가 명분에 그치면, 상대는 그 명분을 칼날로 씁니다.',
      '틀렸다고 느끼는 것은 자유입니다. 틀린 계산을 고집하는 것은 패배입니다.',
    ],
    duty: [
      '책임이라는 단어는 패자가 자주 꺼냅니다. 이기지 못하면 책임질 자리도 없습니다.',
      '타자를 지키려면 먼저 판을 장악해야 합니다. 무력한 선의는 장식이 됩니다.',
    ],
    power: [
      '바로 그 계산입니다. 타이밍, 비대칭, 출구. 이 셋이 없으면 용기는 자살입니다.',
      '생존을 비겁이라 부르는 사람은, 대개 칼이 자기 목에 닿기 전입니다.',
    ],
    will: [
      '의지는 연료입니다. 연료만 있고 전술이 없으면 불꽃은 짧게 탑니다.',
      '가치를 창조하기 전에, 내일 아침에도 숨 쉴 자리를 확보하십시오.',
    ],
    original: [
      '원작의 선택이 살아남았다면, 그 선택에 숨은 힘의 배치를 먼저 읽으십시오.',
      '원래의 길이 추해 보여도, 추한 길이 때로 유일한 생존 경로입니다.',
    ],
    score: [
      '점수는 내 채점 기준의 성적입니다. 승산 없는 미학에는 후한 점수를 주지 않습니다.',
      '숫자가 낮다면, 감정 때문이 아니라 출구 전략이 비었기 때문입니다.',
    ],
    why: [
      '이유는 단순합니다. 무력도 동맹도 없이 카드를 먼저 깐 수는, 최악입니다.',
      '나는 동기가 아니라 판을 봅니다. 누가 총구를 쥐었는가, 누가 시간을 샀는가.',
    ],
    result: [
      '결말은 감정 연기가 아닙니다. 누가 남고 누가 지워졌는가가 전황입니다.',
      '여파가 혼란이라면, 그 혼란을 누가 거둬 권력으로 만드는지를 보십시오.',
    ],
    rebuttal: [
      '다른 평론가는 의지와 공동체를 말합니다. 둘 다 칼 앞에서는 늦게 도착합니다.',
      '반박은 좋습니다. 다만 이상과 책임의 언어로 패배를 포장하지 마십시오.',
    ],
    default: [
      '그 말을 전술로 바꾸면 무엇이 남습니까. 아군, 시간, 출구. 셋 중 하나라도 있습니까?',
      '질문을 더 차갑게 하십시오. 이 선택이 내일의 교섭력을 늘렸습니까, 줄였습니까?',
    ],
  },
  fromm: {
    agree: [
      '그 공감이 상대를 소유하지 않고 존중하는 방향이라면, 나도 그 편에 섭니다.',
    ],
    disagree: [
      '거부는 사랑의 실패가 아니라, 환상을 거절하는 용기일 수 있습니다.',
    ],
    duty: [
      '책임은 상대를 가두는 보호가 아니라, 함께 서려는 위험 감수입니다.',
    ],
    default: [
      '이 선택이 상대를 대상이 아니라 사람으로 남겼는지, 그 한 가지만 다시 보십시오.',
    ],
  },
  epicurus: {
    agree: [
      '평온을 지키려는 감각에는 동의합니다. 다만 그 평온이 우정을 닫으면 공허합니다.',
    ],
    disagree: [
      '불안을 키우는 반박도 필요합니다. 불필요한 고통만 덜면 됩니다.',
    ],
    default: [
      '이 길이 불필요한 공포를 줄였는지, 우정을 남겼는지를 기준으로 다시 읽어 보십시오.',
    ],
  },
  beauvoir: {
    agree: [
      '동의한다면, 그 동의가 상대를 보호 대상이 아니라 동등한 주체로 세웠는지 확인하십시오.',
    ],
    disagree: [
      '반대는 자유의 연습입니다. 다만 그 반대가 타인의 결정을 대신하지 않아야 합니다.',
    ],
    default: [
      '누가 대신 결정했고, 누가 스스로 선택했는가. 나는 그 경계를 봅니다.',
    ],
  },
}

function voiceLine(criticId, kind, seed) {
  const table = VOICE[criticId] || VOICE.nietzsche
  const lines = table[kind] || table.default
  return pick(lines, seed)
}

function evidenceLine(review, kind, userText) {
  if (!review) return ''
  if (kind === 'rebuttal' && review.rebuttal) return review.rebuttal
  if (kind === 'score' && typeof review.score === 'number') {
    return `이 선택에 내가 준 점수는 ${review.score}점입니다.`
  }
  if (kind === 'why' || kind === 'result') {
    return firstSentences(review.analysis, 1)
  }
  const named = mentionedCriticId(userText)
  if (named && review.rebuttalTo === named && review.rebuttal) {
    return review.rebuttal
  }
  return firstSentences(review.analysis, 1)
}

export function openingMessages({ critic, review, work, scene, alternative }) {
  const headline = review?.headline || `${critic.shortName}의 시선으로 이 분기를 읽습니다.`
  const analysis = firstSentences(review?.analysis, 2) || review?.analysis || ''
  return [
    {
      role: 'assistant',
      text: `《${work.title}》 「${scene.title}」에서 “${alternative.label}”를 골랐군요. 나는 ${critic.lens}의 기준으로 이 선택을 봅니다.`,
    },
    {
      role: 'assistant',
      text: analysis ? `한 줄로 말하면 이렇습니다. “${headline}” ${analysis}` : `한 줄로 말하면 이렇습니다. “${headline}”`,
    },
  ]
}

export function replyToUser({
  criticId,
  critic,
  review,
  alternative,
  history,
  userText,
}) {
  const trimmed = (userText || '').trim()
  const seed = (history?.length || 0) + trimmed.length
  if (trimmed.length < 2) {
    return '한 줄이라도 구체적으로 던져 주십시오. 막연한 느낌만으로는 토론이 시작되지 않습니다.'
  }

  const kind = detectKind(trimmed)
  const persona = voiceLine(criticId, kind, seed)
  const evidence = evidenceLine(review, kind, trimmed)
  const label = alternative?.label ? `당신이 고른 “${alternative.label}”` : '이 선택'
  const closer = pick(
    [
      `${label}을 그 기준으로 다시 읽어 보십시오.`,
      `그래서 나는 ${critic.shortName}의 렌즈를 거두지 않습니다.`,
      '다음 한 줄로, 어디서 나와 갈라지는지 말해 주십시오.',
    ],
    seed + 3
  )

  const parts = [persona]
  if (evidence && !persona.includes(evidence.slice(0, 12))) {
    parts.push(evidence)
  }
  if ((history?.length || 0) % 2 === 0) {
    parts.push(closer)
  }
  return parts.filter(Boolean).join(' ')
}

export function lastUserText(messages) {
  if (!Array.isArray(messages)) return ''
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i]?.role === 'user' && messages[i].text) return messages[i].text
  }
  return ''
}
