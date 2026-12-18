// src/data/works/*.js (프런트 더미 데이터)를 backend/data/works.json 으로 내보낸다.
// 원본 JS가 진실의 원천(source of truth)이고, 백엔드는 이 JSON만 읽는다.
// 사용: node backend/scripts/export_works.mjs
import { readdir, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../..')
const worksDir = path.join(root, 'src/data/works')
const outDir = path.join(root, 'backend/data')

const files = (await readdir(worksDir)).filter((f) => f.endsWith('.js') && f !== 'index.js')
const works = []
for (const f of files.sort()) {
  const mod = await import(pathToFileURL(path.join(worksDir, f)).href)
  for (const value of Object.values(mod)) {
    if (value && typeof value === 'object' && Array.isArray(value.scenes)) works.push(value)
  }
}

// 프런트 WORKS 배열 순서(ergoProxy, monster, bladeRunner)와 맞춘다
const order = ['ergo-proxy', 'monster', 'blade-runner-2049']
works.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))

await mkdir(outDir, { recursive: true })
await writeFile(path.join(outDir, 'works.json'), JSON.stringify(works, null, 2) + '\n')
console.log(`exported ${works.length} works → backend/data/works.json`)
