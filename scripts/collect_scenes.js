import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { CURATED_WORKS } from './data/curatedWorks.js'
import { CURATED_WORKS_EXPANSION } from './data/curatedWorksBatch2Index.js'
import { transformCuratedWork, validateArchiveWork } from './lib/archiveTransform.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SCENES_PATH = path.join(ROOT, 'src/data/scenes.json')
const DEFAULT_COUNT = 10
const DEFAULT_TARGET = 300
const MAX_BATCH = 50
const ALL_CURATED_WORKS = [...CURATED_WORKS, ...CURATED_WORKS_EXPANSION]

function loadEnvFile() {
  const envPath = path.join(ROOT, '.env')
  if (!fs.existsSync(envPath)) return
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const index = trimmed.indexOf('=')
    if (index < 0) continue
    const key = trimmed.slice(0, index).trim()
    const value = trimmed.slice(index + 1).trim().replace(/^['"]|['"]$/g, '')
    if (process.env[key] == null || process.env[key] === '') process.env[key] = value
  }
}

function normalize(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
}

function identityKeys(work) {
  return [work.id, work.title, work.originalTitle, ...(work.aliases || [])]
    .map(normalize)
    .filter(Boolean)
}

function parseArgs(argv) {
  const options = {
    count: DEFAULT_COUNT,
    target: DEFAULT_TARGET,
    dryRun: false,
    status: false,
    live: false,
  }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--dry-run') options.dryRun = true
    else if (arg === '--status') options.status = true
    else if (arg === '--live') options.live = true
    else if (arg === '--count') options.count = Number(argv[++i])
    else if (arg === '--target') options.target = Number(argv[++i])
    else if (arg === '--help') options.help = true
    else throw new Error(`알 수 없는 옵션: ${arg}`)
  }
  if (!Number.isInteger(options.count) || options.count < 1) {
    throw new Error('--count 는 1 이상의 정수여야 합니다.')
  }
  if (options.count > MAX_BATCH) {
    throw new Error(`한 번에 추가할 수 있는 작품은 최대 ${MAX_BATCH}개입니다.`)
  }
  if (!Number.isInteger(options.target) || options.target < 1) {
    throw new Error('--target 은 1 이상의 정수여야 합니다.')
  }
  return options
}

function readArchive() {
  const raw = fs.readFileSync(SCENES_PATH, 'utf8')
  const data = JSON.parse(raw)
  if (!Array.isArray(data.works)) throw new Error('scenes.json 의 works 배열을 찾지 못했습니다.')
  return { raw, data }
}

function sourceMode() {
  const tmdb = Boolean(process.env.TMDB_API_KEY)
  const llm = Boolean(process.env.LLM_API_KEY)
  return { tmdb, llm, label: tmdb || llm ? '키는 있으나 시연 목록을 사용' : '시연용 큐레이션' }
}

function selectNewWorks(existingWorks, count, target) {
  const known = new Set(existingWorks.flatMap(identityKeys))
  const room = Math.max(0, target - existingWorks.length)
  const limit = Math.min(count, room)
  const skipped = []
  const selected = []

  for (const seed of ALL_CURATED_WORKS) {
    const keys = identityKeys(seed)
    if (keys.some((key) => known.has(key))) {
      skipped.push(seed.title)
      continue
    }
    if (selected.length >= limit) break
    selected.push(seed)
    keys.forEach((key) => known.add(key))
  }

  return { skipped, selected, room }
}

function appendWorks(raw, works) {
  const marker = '\n  ]\n}'
  const index = raw.lastIndexOf(marker)
  if (index < 0) throw new Error('scenes.json 끝을 찾지 못해 기존 데이터를 유지한 채 추가할 수 없습니다.')
  const block = works
    .map((work) => JSON.stringify(work, null, 2))
    .join(',\n')
    .split('\n')
    .map((line) => `    ${line}`)
    .join('\n')
  return `${raw.slice(0, index)},\n${block}${raw.slice(index)}`
}

function printHelp() {
  console.log(`사용법: node scripts/collect_scenes.js [--count 10] [--target 300] [--dry-run] [--status]

기본값은 10개씩, 총 300개까지 시연용 목록에서 이어 붙입니다.
한 번에 추가할 수 있는 작품은 최대 50개입니다.
이미 scenes.json에 있는 작품은 건너뜁니다.
TMDB_API_KEY / LLM_API_KEY 가 비어 있어도 동작합니다.`)
}

function main() {
  loadEnvFile()
  const options = parseArgs(process.argv.slice(2))
  if (options.help) {
    printHelp()
    return
  }

  const { raw, data } = readArchive()
  const mode = sourceMode()
  console.log(`현재 작품: ${data.works.length} / 목표 ${options.target}`)
  console.log(`데이터 소스: ${mode.label}`)
  if (options.live && !mode.tmdb && !mode.llm) {
    console.log('외부 API 키가 없어 --live 대신 시연용 큐레이션으로 진행합니다.')
  }

  if (options.status) return

  const { skipped, selected, room } = selectNewWorks(data.works, options.count, options.target)
  console.log(`건너뜀: ${skipped.length}개`)
  if (room === 0) {
    console.log('이미 목표 개수에 도달했습니다.')
    return
  }
  if (selected.length === 0) {
    console.log('추가할 새 작품이 없습니다.')
    return
  }

  const startIndex = data.works.length
  const transformed = selected.map((seed, offset) => transformCuratedWork(seed, startIndex + offset))
  const errors = transformed.flatMap(validateArchiveWork)
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exitCode = 1
    return
  }

  console.log(`이번 추가: ${transformed.map((work) => work.title).join(', ')}`)
  if (options.dryRun) {
    console.log('dry-run 이므로 scenes.json 은 변경하지 않았습니다.')
    return
  }

  const next = appendWorks(raw, transformed)
  JSON.parse(next)
  fs.writeFileSync(SCENES_PATH, next)
  console.log(`저장 완료: ${data.works.length} → ${data.works.length + transformed.length}`)
}

main()
