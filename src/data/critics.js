export const CRITICS = {
  nietzsche: {
    id: 'nietzsche',
    name: '프리드리히 니체',
    shortName: '니체',
    englishName: 'Friedrich Nietzsche',
    era: '1844–1900 · 실존·가치전복 철학자',
    lens: '능동적 의지 발현',
    criterionDetail: '주체가 기존 도덕과 운명의 각본을 깨고 스스로의 가치를 창조했는가',
    monogram: 'FN',
    accent: 'gold',
    colorHex: '#d4af37',
    bgClass: 'bg-[#d4af37]/12',
    borderClass: 'border-[#d4af37]/35',
    textClass: 'text-[#e8c766]',
    barClass: 'from-[#b89228] to-[#f0d57c]',
  },
  arendt: {
    id: 'arendt',
    name: '한나 아렌트',
    shortName: '아렌트',
    englishName: 'Hannah Arendt',
    era: '1906–1975 · 정치철학자·역사가',
    lens: '공동체·시스템 영향',
    criterionDetail: '사유 없는 복종을 멈추고 공적 영역과 타자와의 연대를 지켜냈는가',
    monogram: 'HA',
    accent: 'emerald',
    colorHex: '#10b981',
    bgClass: 'bg-emerald-500/12',
    borderClass: 'border-emerald-400/35',
    textClass: 'text-emerald-300',
    barClass: 'from-emerald-600 to-emerald-300',
  },
  machiavelli: {
    id: 'machiavelli',
    name: '니콜로 마키아벨리',
    shortName: '마키아벨리',
    englishName: 'Niccolò Machiavelli',
    era: '1469–1527 · 현실정치 사상가·역사가',
    lens: '생존·권력 효율성',
    criterionDetail: '감상적 명분을 걷어내고 권력 구도 속에서 실질적 생존과 승기를 잡았는가',
    monogram: 'NM',
    accent: 'crimson',
    colorHex: '#e11d48',
    bgClass: 'bg-rose-500/12',
    borderClass: 'border-rose-400/35',
    textClass: 'text-rose-300',
    barClass: 'from-rose-700 to-rose-400',
  },
  fromm: {
    id: 'fromm',
    name: '에리히 프롬',
    shortName: '프롬',
    englishName: 'Erich Fromm',
    era: '1900–1980 · 사회심리학자·사랑의 기술',
    lens: '사랑의 기술',
    criterionDetail: '상대를 환상이 아닌 현실의 사람으로 존중하며, 상처받을 위험을 안고 먼저 다가갔는가',
    monogram: 'EF',
    accent: 'gold',
    colorHex: '#d4af37',
    bgClass: 'bg-[#d4af37]/12',
    borderClass: 'border-[#d4af37]/35',
    textClass: 'text-[#e8c766]',
    barClass: 'from-[#b89228] to-[#f0d57c]',
  },
  epicurus: {
    id: 'epicurus',
    name: '에피쿠로스',
    shortName: '에피쿠로스',
    englishName: 'Epicurus',
    era: '기원전 341–270 · 쾌락·평온의 철학자',
    lens: '평온과 우정',
    criterionDetail: '불필요한 불안과 균열을 줄여 우정의 기쁨과 마음의 평온을 지켜냈는가',
    monogram: 'EP',
    accent: 'emerald',
    colorHex: '#10b981',
    bgClass: 'bg-emerald-500/12',
    borderClass: 'border-emerald-400/35',
    textClass: 'text-emerald-300',
    barClass: 'from-emerald-600 to-emerald-300',
  },
  beauvoir: {
    id: 'beauvoir',
    name: '시몬 드 보부아르',
    shortName: '보부아르',
    englishName: 'Simone de Beauvoir',
    era: '1908–1986 · 실존주의 철학자',
    lens: '선택의 자유',
    criterionDetail: '상대를 보호 대상이 아니라 동등한 주체로 세우고, 스스로 결정할 자유를 열었는가',
    monogram: 'SB',
    accent: 'crimson',
    colorHex: '#e11d48',
    bgClass: 'bg-rose-500/12',
    borderClass: 'border-rose-400/35',
    textClass: 'text-rose-300',
    barClass: 'from-rose-700 to-rose-400',
  },
}

export const DEFAULT_CRITIC_SET = 'politics'

export const CRITIC_SETS = {
  politics: ['nietzsche', 'arendt', 'machiavelli'],
  daily: ['fromm', 'epicurus', 'beauvoir'],
}

export const CRITIC_ORDER = CRITIC_SETS[DEFAULT_CRITIC_SET]

export function getCriticSetId(alternative) {
  const setId = alternative?.criticSet
  return CRITIC_SETS[setId] ? setId : DEFAULT_CRITIC_SET
}

export function getCriticOrder(alternative) {
  return CRITIC_SETS[getCriticSetId(alternative)]
}

export const RADAR_AXES = [
  { key: 'hope', label: '희망', opposite: '절망', fullLabel: '희망 ↔ 절망' },
  { key: 'order', label: '질서', opposite: '혼돈', fullLabel: '질서 ↔ 혼돈' },
  { key: 'salvation', label: '개인의 구원', opposite: '체제의 붕괴', fullLabel: '개인의 구원 ↔ 체제의 붕괴' },
  { key: 'idealism', label: '이상주의', opposite: '현실주의', fullLabel: '이상주의 ↔ 현실주의' },
  { key: 'agency', label: '자유의지', opposite: '숙명론', fullLabel: '자유의지 ↔ 숙명론' },
]
