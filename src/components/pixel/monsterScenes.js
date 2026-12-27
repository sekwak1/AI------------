import { HEIGHT, WIDTH, blit, fillRect, plot } from './drawHelpers'

const TENMA = {
  h: '#1a1412',
  H: '#2c2420',
  k: '#3d322c',
  s: '#e6c8ae',
  S: '#c9a488',
  d: '#a7846c',
  e: '#2a211c',
  w: '#f4efe6',
  i: '#4a3a32',
  m: '#d7e4ea',
  M: '#b7c8d0',
  c: '#f3f6f8',
  C: '#d5dee4',
  n: '#8aa0aa',
}

const JOHAN = {
  b: '#f3e2a8',
  B: '#e0c57a',
  g: '#c9a85a',
  s: '#f0ddd0',
  S: '#d7bfb2',
  d: '#c4a89c',
  e: '#1d3f6e',
  E: '#3d73b5',
  w: '#f7fbff',
  p: '#16345c',
  l: '#f4d7c8',
}

const TENMA_OPEN = [
  '........hhhhhhhh........',
  '......hhHHHHHHHHhh......',
  '.....hHHkkkkkkkkHHh.....',
  '....hHkkkkkkkkkkkkHh....',
  '...hHkksssssssssskkHh...',
  '...hHksssssssssssskHh...',
  '...hHksswwiisswwiiskh...',
  '...hHkssweiissweiiskh...',
  '...hHkssssssssssssskh...',
  '....hHksssSddddSsskh....',
  '....hHkksssssssskkHh....',
  '.....hHkksssssskkHh.....',
  '......hhHkkkkkkHhh......',
  '.......mmmMMMMMmm.......',
  '......mMMMMMMMMMMm......',
  '......mMMccccccMMm......',
  '.......mmccccccmm.......',
  '........nnccccnn........',
  '......cccccccccccc......',
  '.....ccCCCCCCCCCCcc.....',
  '....ccCCccccccccCCcc....',
  '...ccCCcc......ccCCcc...',
  '...cCCc..........cCCc...',
]

const TENMA_BLINK = [
  '........hhhhhhhh........',
  '......hhHHHHHHHHhh......',
  '.....hHHkkkkkkkkHHh.....',
  '....hHkkkkkkkkkkkkHh....',
  '...hHkksssssssssskkHh...',
  '...hHksssssssssssskHh...',
  '...hHkssSSSSssSSSSskh...',
  '...hHkssddddssddddskh...',
  '...hHkssssssssssssskh...',
  '....hHksssSddddSsskh....',
  '....hHkksssssssskkHh....',
  '.....hHkksssssskkHh.....',
  '......hhHkkkkkkHhh......',
  '.......mmmMMMMMmm.......',
  '......mMMMMMMMMMMm......',
  '......mMMccccccMMm......',
  '.......mmccccccmm.......',
  '........nnccccnn........',
  '......cccccccccccc......',
  '.....ccCCCCCCCCCCcc.....',
  '....ccCCccccccccCCcc....',
  '...ccCCcc......ccCCcc...',
  '...cCCc..........cCCc...',
]

const JOHAN_OPEN = [
  '......bbbbbbbbbbbbbb......',
  '....bbBBBBBBBBBBBBBBbb....',
  '...bBBggbbbbbbbbbbggBBb...',
  '..bBgggssssssssssssgggBb..',
  '.bBgsssssssssssssssssgBb.',
  '.bgsssswwEEsssswwEEsssgb.',
  '.bgsssswEEpsssswEEpsssgb.',
  '.bgssssssssssllsssssssgb.',
  '..bgsssssSSddddSSssssgb..',
  '...bgsssssssssssssssgb...',
  '....bbgsssssssssssgbb....',
  '.....bbbSSssssssSbbb.....',
  '.......bbbbbbbbbbbb......',
]

const JOHAN_BLINK = [
  '......bbbbbbbbbbbbbb......',
  '....bbBBBBBBBBBBBBBBbb....',
  '...bBBggbbbbbbbbbbggBBb...',
  '..bBgggssssssssssssgggBb..',
  '.bBgsssssssssssssssssgBb.',
  '.bgssssSSSSssssSSSSsssgb.',
  '.bgssssddddssssddddsssgb.',
  '.bgssssssssssllsssssssgb.',
  '..bgsssssSSddddSSssssgb..',
  '...bgsssssssssssssssgb...',
  '....bbgsssssssssssgbb....',
  '.....bbbSSssssssSbbb.....',
  '.......bbbbbbbbbbbb......',
]

function drawLamp(ctx, flicker) {
  fillRect(ctx, 86, 4, 20, 6, '#c5d0d8')
  fillRect(ctx, 90, 2, 12, 3, '#9aa8b2')
  fillRect(ctx, 94, 0, 4, 3, '#7d8b96')
  const bulb = flicker ? '#fff4c4' : '#ffe08a'
  fillRect(ctx, 89, 6, 4, 3, bulb)
  fillRect(ctx, 94, 6, 4, 3, bulb)
  fillRect(ctx, 99, 6, 4, 3, bulb)

  ctx.fillStyle = flicker ? 'rgba(255, 236, 176, 0.16)' : 'rgba(255, 236, 176, 0.28)'
  ctx.beginPath()
  ctx.moveTo(84, 10)
  ctx.lineTo(108, 10)
  ctx.lineTo(150, 118)
  ctx.lineTo(42, 118)
  ctx.closePath()
  ctx.fill()
}

function drawRoom(ctx) {
  fillRect(ctx, 0, 0, WIDTH, HEIGHT, '#0b1a22')
  fillRect(ctx, 0, 0, WIDTH, 36, '#102430')
  fillRect(ctx, 0, 108, WIDTH, 20, '#0a161d')

  for (let x = 0; x < WIDTH; x += 12) {
    fillRect(ctx, x, 108, 1, 20, '#132833')
  }

  fillRect(ctx, 8, 28, 22, 70, '#14303a')
  fillRect(ctx, 11, 32, 16, 62, '#1b3c48')
  fillRect(ctx, 24, 60, 2, 3, '#d4af37')

  fillRect(ctx, 162, 34, 22, 18, '#12303a')
  fillRect(ctx, 164, 36, 18, 14, '#0c2420')
  for (let i = 0; i < 16; i += 1) {
    const y = 43 + ((i % 5) - 2)
    plot(ctx, 165 + i, y, '#5ee0a8')
  }
}

function drawTable(ctx, breath) {
  fillRect(ctx, 28, 86 + breath, 136, 10, '#d9e2ea')
  fillRect(ctx, 24, 94, 144, 8, '#8ea0ad')
  fillRect(ctx, 30, 102, 6, 16, '#5d6e7a')
  fillRect(ctx, 156, 102, 6, 16, '#5d6e7a')
  fillRect(ctx, 36, 80 + breath, 28, 8, '#eef3f6')
}

export function drawMonsterCloseup(ctx, time) {
  const blinkTenma = Math.floor(time * 2) % 11 === 0
  const blinkJohan = Math.floor(time * 2 + 3) % 13 === 0
  const flicker = Math.sin(time * 9) > 0.86
  const breath = Math.sin(time * 2.2) > 0 ? 1 : 0
  const hair = Math.sin(time * 1.6) > 0.35 ? 1 : 0
  const tenmaBob = Math.sin(time * 1.8) > 0 ? 1 : 0

  drawRoom(ctx)
  drawLamp(ctx, flicker)
  drawTable(ctx, breath)

  blit(
    ctx,
    56 + hair,
    76 + breath,
    blinkJohan ? JOHAN_BLINK : JOHAN_OPEN,
    JOHAN
  )

  blit(
    ctx,
    108,
    28 + tenmaBob,
    blinkTenma ? TENMA_BLINK : TENMA_OPEN,
    TENMA
  )

  fillRect(ctx, 0, HEIGHT - 12, WIDTH, 12, 'rgba(7,12,18,0.78)')
  ctx.fillStyle = '#f0e6ce'
  ctx.font = '8px sans-serif'
  ctx.fillText('무영등 아래, 흑발의 외과의와 금발의 소년', 8, HEIGHT - 4)
}

export const MONSTER_SCENE_DRAWERS = {
  'mn-scene-1': { duration: 0, loop: true, draw: drawMonsterCloseup },
  'mn-scene-2': { duration: 0, loop: true, draw: drawMonsterCloseup },
  'mn-scene-3': { duration: 0, loop: true, draw: drawMonsterCloseup },
}
