const MONSTER_STILLS = {
  'mn-1-alt-1': 'images/monster-alt-mn-1-alt-1.jpg',
  'mn-1-alt-2': 'images/monster-alt-mn-1-alt-2.jpg',
  'mn-2-alt-1': 'images/monster-alt-mn-2-alt-1.jpg',
  'mn-2-alt-2': 'images/monster-alt-mn-2-alt-2.jpg',
  'mn-3-alt-1': 'images/monster-alt-mn-3-alt-1.jpg',
  'mn-3-alt-2': 'images/monster-alt-mn-3-alt-2.jpg',
  'mn-scene-1-alt-3': 'images/monster-alt-mn-scene-1-alt-3.jpg',
  'mn-scene-2-alt-3': 'images/monster-alt-mn-scene-2-alt-3.jpg',
  'mn-scene-3-alt-3': 'images/monster-alt-mn-scene-3-alt-3.jpg',
}

export function getMonsterStillUrl(work, alternative) {
  if (!work || work.id !== 'monster' || !alternative || alternative.isCustom) return null
  return MONSTER_STILLS[alternative.id] || null
}
