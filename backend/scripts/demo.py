"""터미널에서 백엔드를 한 번 돌려 본다 (FastAPI TestClient로 실제 엔드포인트를 호출).

  cd backend
  .venv/bin/python scripts/demo.py --mock                 # 키 없이 더미 데이터로
  .venv/bin/python scripts/demo.py --real                 # backend/.env 의 ANTHROPIC_API_KEY 사용
  .venv/bin/python scripts/demo.py --real --search 기생충  # 자유 모드까지
"""
import argparse
import os
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

parser = argparse.ArgumentParser()
group = parser.add_mutually_exclusive_group(required=True)
group.add_argument("--mock", action="store_true")
group.add_argument("--real", action="store_true")
parser.add_argument("--search", help="자유 모드로 검색할 작품 제목 (목록에 없는 작품)")
args = parser.parse_args()

if args.mock:
    os.environ["RESCENE_MODE"] = "mock"

from fastapi.testclient import TestClient  # noqa: E402

from app.config import get_settings  # noqa: E402
from app.main import app  # noqa: E402

s = get_settings()
if args.real and s.mode != "live":
    sys.exit("실제 모드는 backend/.env 에 ANTHROPIC_API_KEY 가 필요해요 (.env.example 참고). RESCENE_MODE=mock 이면 지워 주세요.")

LINE = "─" * 64


def show(result: dict) -> None:
    print(f"  선택: {result['label']}")
    print(f"  태그: {result['shortTag']}  ·  칭호: 〈{result['badge']['title']}〉 ({result['badge']['accent']})")
    print(f"  총평: {result['badge']['verdict']}")
    print(f"  레이더: {result['radar']}")
    for beat in result["alternateTimeline"]:
        print(f"  [{beat['phase']}] {beat['title']} — {beat['detail'][:70]}")
    for cid, c in result["critiques"].items():
        print(f"  · {cid:12s} {c['score']:3d}점  {c['headline'][:60]}")
    for r in result.get("rebuttals", []):
        print(f"  ↳ {r['round']}R {r['from']} → {r['to']}: {r['text'][:60]}")
    lg = result["agent_log"]
    print(f"  agent_log: mode={lg['mode']} tools={lg['tools']} llm_calls={lg['llm_calls']} "
          f"rounds={lg['rebuttal_rounds']} quote_retries={lg['quote_retries']} {lg['elapsed_ms']}ms")
    if lg.get("evidence_ids"):
        print(f"  근거 문단: {', '.join(lg['evidence_ids'])}")
    if lg.get("critic_evidence"):
        print(f"  평론 근거: {lg['critic_evidence']}")
    if lg.get("extra_round_reason"):
        print(f"  2라운드 이유: {lg['extra_round_reason']}")


def check(resp, label):
    if resp.status_code != 200:
        sys.exit(f"✗ {label} 실패: {resp.status_code} {resp.text[:300]}")
    return resp.json()


with TestClient(app) as client:
    print(f"{LINE}\nRe:Scene demo · mode={s.mode} · model={s.model if s.mode == 'live' else '-'}\n{LINE}")

    data = check(client.get("/api/works"), "GET /api/works")
    print(f"GET /api/works → 작품 {len(data['works'])}개: {', '.join(w['title'] for w in data['works'])}")

    print(f"\n{LINE}\nPOST /api/simulate · 미리 만든 선택지 (블레이드 러너 2049 · SCENE 01 · br-1-alt-1)")
    t = time.time()
    r = check(client.post("/api/simulate", json={
        "work_id": "blade-runner-2049", "scene_id": "br-scene-1", "alternative_id": "br-1-alt-1",
        "critics": ["nietzsche", "arendt", "machiavelli"],
    }), "simulate preset")
    print(f"  ({time.time() - t:.1f}s)")
    show(r)

    print(f"\n{LINE}\nPOST /api/simulate · 사용자 가설 (몬스터 · SCENE 01)")
    t = time.time()
    r = check(client.post("/api/simulate", json={
        "work_id": "monster", "scene_id": "mn-scene-1",
        "hypothesis": "텐마가 원장의 지시를 따르기 전에 동료 의사들과 함께 병원 윤리위원회에 문제를 알렸다면?",
        "critics": ["nietzsche", "arendt", "machiavelli"],
    }), "simulate custom")
    print(f"  ({time.time() - t:.1f}s)")
    show(r)

    print(f"\n{LINE}\nPOST /api/search_work")
    r = check(client.post("/api/search_work", json={"query": "블레이드러너"}), "search_work (목록)")
    print(f"  '블레이드러너' → {r['status']} · {r.get('work', {}).get('title')}")
    query = args.search or "조커"
    t = time.time()
    r = check(client.post("/api/search_work", json={"query": query}), "search_work (자유 모드)")
    print(f"  '{query}' → {r['status']} ({time.time() - t:.1f}s)")
    if r["status"] == "created":
        w = r["work"]
        print(f"  《{w['title']}》 {w['year']} · {w['medium']} · 출처 {[l['label'] for l in w['sources']]}")
        for sc in w["scenes"]:
            print(f"   - {sc['indexLabel']} {sc['title']} / 선택지 {len(sc['alternatives'])}개 / 근거 {sc['evidenceIds']}")
        print(f"  agent_log tools={r['agent_log']['tools']}")
    else:
        print(f"  {r.get('message')} — {r.get('reason')}")

    print(f"\n{LINE}\n✓ demo 완료")
