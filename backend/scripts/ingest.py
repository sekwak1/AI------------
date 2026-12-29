"""VectorDB(ChromaDB)에 작품 문단과 평론가 사상 요약을 적재한다.
사용: cd backend && .venv/bin/python scripts/ingest.py [--force]
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import vectordb  # noqa: E402

if __name__ == "__main__":
    stats = vectordb.ingest(force="--force" in sys.argv)
    print(json.dumps(stats, ensure_ascii=False, indent=2))
    hits = vectordb.search_scene_docs("blade-runner-2049", "유골을 소각하라는 명령", 3)
    print("\n검색 확인 (블레이드 러너 · '유골을 소각하라는 명령'):")
    for h in hits:
        print(f"  {h['score']:.3f}  {h['id']}  {h['text'][:60]}…")
    hits = vectordb.search_critic_notes("arendt", "명령에 복종하는 관료", 2)
    print("\n검색 확인 (아렌트 · '명령에 복종하는 관료'):")
    for h in hits:
        print(f"  {h['score']:.3f}  {h['id']}  {h['text'][:60]}…")
