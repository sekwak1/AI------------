# Re:Scene

작품의 명장면에서 "다른 선택을 했다면?"을 고르면, AI가 대체 전개를 추론하고, 니체·한나 아렌트·마키아벨리의 관점을 빌린 AI 평론가 3명이 0~100점으로 채점하고 서로 반박하는 웹앱.

- 프런트: React 18 + Vite + Tailwind 4 + Recharts (`src/`)
- 백엔드: FastAPI + Claude API tool use + ChromaDB (`backend/`)

## 백엔드 구조

```
backend/
  app/main.py              GET /api/health, GET /api/works, POST /api/simulate, POST /api/search_work
  app/simulate.py          장면 Agent → 평론가 Agent 3명(병렬) → 진행자 Agent
  app/agents/scene.py      장면 Agent (도구: search_scene_docs, submit_alternate_scenario)
  app/agents/critic.py     평론가 Agent (도구: search_critic_notes, submit_critique, submit_rebuttal)
  app/agents/moderator.py  진행자 Agent (도구: plan_rebuttals, request_another_round, conclude)
  app/agents/guard.py      지어낸 직접 인용 검증
  app/agents/freemode.py   자유 모드 (도구: search_wikipedia, get_wikipedia_page, search_tmdb, submit_work, report_insufficient)
  app/vectordb.py          ChromaDB (work_docs, critic_notes)
  app/mock.py              키가 없을 때 더미 결과 (customHypothesisEngine.js를 파이썬으로 옮김)
  data/works.json          src/data/works/*.js 에서 내보낸 작품 데이터
  knowledge/critics/*.md   평론가 사상 요약 (개념 요약, 원문 인용 없음)
  scripts/                 export_works.mjs, ingest.py, demo.py
```

### API 응답

`POST /api/simulate`는 프런트 더미 데이터의 `alternative` 객체와 같은 모양(`id, label, shortTag, hypothesis, radar, badge, alternateTimeline, alternateFates, critiques`)을 반환하고, 두 필드를 더한다.

- `rebuttals`: `[{round, from, to, text}]` — 모든 라운드의 반박. 1라운드 반박은 기존처럼 `critiques[id].rebuttalTo / rebuttal`에도 들어간다.
- `agent_log`: `mode`, `model`, `tools`(도구별 호출 횟수), `llm_calls`, `evidence_ids`(장면 근거 문단 id), `critic_evidence`(평론가별 근거 노트 id), `rebuttal_rounds`, `extra_round_reason`, `quote_retries`, `quote_replaced`, `steps`(Agent별 판단 기록), `elapsed_ms`, `embedding`

요청: `{work_id, scene_id, alternative_id?, hypothesis?, critics?}` — `alternative_id`가 없으면 `hypothesis`(3글자 이상)로 사용자 가설을 처리한다.

`POST /api/search_work` `{query}` → `{status: "found" | "created" | "insufficient", work?, message?, reason?, agent_log?}`

## 구현하며 정한 것

요청서에 없던 값이나 방식을 정한 부분이다.

**모델·임베딩**
- 기본 모델은 `claude-opus-5-5`, 추론 깊이(`EFFORT`)는 `medium`. 둘 다 `.env`로 바꿀 수 있다.
- 거절(refusal) 대비로, 지원 모델(Opus 5.5·Opus 5·Sonnet 5.5·Fable 5.1/5.2)에서는 서버 측 fallback(`fallbacks: "default"`)을 켠다.
- 임베딩은 한국어 전용 `jhgan/ko-sroberta-multitask`. 불러오지 못하면 Chroma 기본 임베딩으로 대체하고 `agent_log.embedding.fallback`에 남긴다. 컬렉션 이름에 모델 해시를 붙여, 모델을 바꾸면 새 컬렉션에 다시 적재된다.

**VectorDB 문단 단위**
- 작품: 장면마다 사건 요약 / 연출·상징 / 원작 인과관계 / 원작 전개 3단계(각각) / 원작 인물 운명, 작품마다 개요 1개 → 지금 66개. id 예: `br-scene-1:summary`, `br-scene-1:canon-2`.
- 대체 결말(더미 결과)은 넣지 않는다. Agent가 기존 답을 베끼지 않고 원작 근거로만 추론하게 하려고.
- 평론가: `knowledge/critics/*.md`의 `##` 섹션 하나가 문단 하나 → 27개. id 예: `arendt:01`.
- 검색 결과 개수: 장면 문서 5개, 평론가 노트 3개.

**Agent 동작**
- 각 Agent는 검색 도구를 쓰다가 `submit_*` 도구로 결과를 제출한다(strict 스키마). 최대 8턴(자유 모드 12턴), 제출 없이 끝나면 최대 2번 다시 요청한다.
- 장면 Agent가 낸 근거 id 중 실제 검색 결과에 없던 id는 버린다. 레이더 점수는 0~100으로 자른다.
- 사용자 가설일 때 `shortTag`도 Agent가 짓는다 (mock은 기존처럼 "사용자 가설").

**반박 라운드**
- 1라운드: 진행자가 짝을 정하되 모든 평론가가 정확히 한 번씩 반박한다. 짝이 잘못되면(자기 자신 등) 순서대로 다음 평론가로 고친다.
- 최고·최저 점수 차 **30점 이상**이면 진행자가 2라운드를 할지(`request_another_round`) 바로 마무리할지(`conclude`) 스스로 고른다. 최대 **2라운드**.
- 2라운드 기본 짝은 "1라운드에서 나를 반박한 평론가에게 되받아치기".
- 평론가를 1명만 골랐으면 반박 없이 칭호만 낸다.

**인용 검증**
- 실존 인물(세 사상가와 주요 철학자 목록) 이름 + 따옴표 인용 + "~라고 말했다/썼다" 류, 또는 "~의 말처럼 + 따옴표"를 지어낸 인용으로 본다. "~의 관점에서", "~는 이를 실패라 부르겠지만" 같은 AI 평론가끼리의 반박 표현은 통과한다. (더미 평론 171개로 오탐 0개 확인)
- 걸리면 피드백을 붙여 다시 생성하고, 두 번 연속 걸리면 문제 문장만 빼고 인용 없는 대체 문장을 붙인다. 칭호 총평도 같은 규칙으로 정리한다.

**자유 모드**
- 위키백과 문서에서 `줄거리/개요/시놉시스` 섹션을 찾아 쓰고, 없으면 앞부분 6,000자를 쓴다. 문단은 450자 안팎으로 나눈다.
- Agent가 충분하다고 해도 가져온 원문이 400자 미만이면 "정보가 부족해요"로 처리한다.
- 만든 작품은 `backend/chroma_data/free_works.json`에 저장되어 `/api/works`에도 나온다. id는 `free-<검색어 해시>`.
- TMDB 키는 v3 API 키와 v4 읽기 토큰(`eyJ…`) 모두 받는다.

**mock 모드**
- 미리 계산된 결과가 있는 선택지는 더미 결과를 그대로, 사용자 가설과 자유 모드 선택지는 키워드 엔진 결과를 돌려준다(JS 원본과 54개 경우 동일 확인).
- mock 모드에서 자유 모드는 "정보가 부족해요"를 반환한다.

**프런트 연결**
- vite dev 서버가 `/api`를 `http://localhost:8787`로 넘긴다. 다른 주소는 `VITE_API_TARGET`으로 바꾼다.
- `/api/simulate` 대기 시간은 최대 180초, `/api/search_work`는 120초. 넘기거나 실패하면 기존 더미 데이터(사용자 가설은 `customHypothesisEngine`)로 대체하고, AI 판단 로그에 "더미 데이터로 대체"와 이유를 표시한다.
- 자유 모드 작품의 선택지처럼 더미 결과가 없는 선택지는 대체할 때 키워드 엔진으로 결과를 만든다.
- 결과 화면의 "다른 분기 비교" 버튼도 이제 `/api/simulate`를 다시 부른다(전에는 더미 결과로 바로 바꿨음). 다른 화면으로 가면 진행 중인 요청은 취소한다.
- 2라운드 반박은 평론가 카드의 반박 칸 아래에 이어서 보여준다.
- 대체 역사 도감에 자유 모드 작품을 저장하면 작품 정보도 같이 저장해서 다시 불러올 수 있다.
- 폰트: 한글과 본문은 Pretendard(jsDelivr CDN), 로고·점수 숫자 같은 영문 장식만 Cormorant Garamond. Noto Sans/Serif KR은 뺐다.

**결과 화면 연출**
- 새 라이브러리 없이 CSS 애니메이션, `requestAnimationFrame`, Web Animations API(`element.animate`)로 만들었다. framer-motion은 넣지 않았다.
- 순서와 시간(대략):
  1. 분기 타임라인 0~2.3초: 줄기(0.42초) → 원작 갈래(0.7초)·대체 갈래(0.82초)가 갈라져 그려지고, 대체 전개 3단계가 0.26초 간격으로 등장. 갈라지는 선은 데스크톱 2열 화면에서만 보인다.
  2. 레이더 1.4초: 원작 모양에서 대체 결말 모양으로 값이 바뀌며 변한다(easeInOutCubic). 아래 변화량 숫자도 같이 움직인다.
  3. 평론가 입장: 0.45초 간격으로 한 명씩, 입장 0.35초 뒤 점수가 1초 동안 0에서 올라간다.
  4. 반박: 말풍선이 0.75초 동안 상대 카드로 날아가 부딪히고, 맞은 카드가 0.46초 흔들린 뒤 반박 내용이 열린다. 다음 반박까지 0.45초. 2라운드 반박도 이어서 같은 방식으로 날린다. 고르지 않은 평론가에게 한 반박은 날리지 않고 바로 보여준다.
  5. 칭호 카드 0.9초: 봉인된 뒷면에서 뒤집히며 칭호가 공개된다.
  - 평론가 3명 기준 전체 약 11초.
- 연출 중에는 지금 등장하는 섹션으로 화면이 따라 내려간다. 사용자가 휠·터치·키보드로 직접 움직이면 따라가기를 멈춘다.
- "연출 건너뛰기"(재생 중)와 "연출 다시 보기"(끝난 뒤) 버튼을 둔다.
- 평론 전문은 접어 두고 핵심 비판 한 줄만 보인다. 카드를 누르면 펼쳐진다. (전에는 카드를 누르면 강조 테두리가 생겼는데, 강조는 반박 태그를 누를 때만 생기게 바꿨다.)
- 반박 말풍선은 `document.body`로 portal 한다. 결과 화면 등장 애니메이션의 `transform` 때문에 `position: fixed`가 화면 기준으로 잡히지 않는 문제가 있어서.
- AI 응답을 기다리는 동안 평론가 좌석에 0.7초 간격으로 불이 켜지고, 안내 문구가 2.6초마다 바뀐다. 문구는 실제 진행률이 아니라 대기 연출이다.
- 응답이 즉시 와도(mock·더미 대체) 로딩 화면을 최소 1.2초 보여준다.
- `prefers-reduced-motion: reduce`이면 로딩 최소 시간과 모든 연출을 끄고 바로 최종 화면을 보여주며, 다시 보기·건너뛰기 버튼도 숨긴다.

**기타**
- 작품 검색에서 한 글자 별칭(예: '조')은 부분 일치에서 뺐다. '조커'가 블레이드 러너로 잡히는 문제 때문.
- 백엔드 포트는 **8787** (이 개발 환경에서 8000번을 다른 서버가 쓰고 있어서).
- 작품 데이터의 원본은 계속 `src/data/works/*.js`다. 바꾸면 `node backend/scripts/export_works.mjs`와 `scripts/ingest.py --force`를 다시 실행한다.

## 실행 방법

### 백엔드

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env            # ANTHROPIC_API_KEY를 비워 두면 mock 모드

.venv/bin/python scripts/ingest.py       # VectorDB 적재 (실제 모드에서만 필요, 첫 실행 시 임베딩 모델 다운로드)
.venv/bin/uvicorn app.main:app --reload --port 8787
```

터미널에서 한 번 돌려 보기:

```bash
.venv/bin/python scripts/demo.py --mock                  # 키 없이
.venv/bin/python scripts/demo.py --real                  # .env의 키로 실제 Agent 실행
.venv/bin/python scripts/demo.py --real --search 기생충   # 자유 모드까지
```

### 프런트

```bash
npm install
npm run dev        # http://localhost:5173 , /api 는 백엔드(8787)로 프록시
```

백엔드를 먼저 켜 두면 AI Agent(또는 mock) 결과를, 꺼 두면 기존 더미 데이터를 보여준다.
