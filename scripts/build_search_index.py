#!/usr/bin/env python3
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
def main():
    manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
    rows = []
    for b in manifest["books"]:
        payload = json.loads((ROOT / b["file"]).read_text(encoding="utf-8"))
        for offset, ch in enumerate(payload["chapters"]):
            ch_idx = b["startIdx"] + offset
            for sec in ch.get("sections", []):
                for v in sec.get("verses", []):
                    rows.append([ch_idx, v["num"], v.get("plain", "")])
    out = ROOT / "data/search-index.json"
    out.write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Built {out.name}: {len(rows)} verses ({out.stat().st_size/1e6:.2f} MB)")

if __name__ == "__main__":
    main()
