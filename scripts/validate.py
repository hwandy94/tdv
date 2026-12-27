#!/usr/bin/env python3
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SIMP_ONLY = set("这为国发说时会来对经过见进种动头电门开问间关车书长东马风龙鱼鸟语话读请让给边还达远运选连遗体义买乱争亏云亚产亩亲亿仅从仑仓仪们价众优伞伟传伤伦伪")

def main() -> int:
    errors = []
    manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
    total_ch = total_notes = 0
    for b in manifest["books"]:
        payload = json.loads((ROOT / b["file"]).read_text(encoding="utf-8"))
        for idx, ch in enumerate(payload.get("chapters", []), 1):
            total_ch += 1
            for tab in ch.get("bgTabs", []):
                th = tab.get("html") or ""
                if re.search(r"\{['\"](title|text)['\"]\s*:", th):
                    errors.append(f"{b['book']} ch.{idx}: stringified dict in bgTabs '{tab.get('id')}'")
                if "**" in th:
                    errors.append(f"{b['book']} ch.{idx}: raw markdown bold in bgTabs '{tab.get('id')}'")
            notes = ch.get("notes", [])
            nids = [n.get("id") for n in notes]
            if len(nids) != len(set(nids)):
                errors.append(f"{b['book']} ch.{idx}: duplicate note IDs")
            nset = set(nids)
            total_notes += len(nset)
            used, seen = set(), []
            for sec in ch.get("sections", []):
                for v in sec.get("verses", []):
                    seen.append(v.get("num"))
                    vh, plain = v.get("html") or "", v.get("plain") or ""
                    for tid in re.findall(r'data-note="([^"]+)"', vh):
                        used.add(tid)
                        if tid not in nset:
                            errors.append(f"{b['book']} {idx}:{v.get('num')}: broken note '{tid}'")
                    bad = [c for c in plain if c in SIMP_ONLY]
                    if bad:
                        errors.append(f"{b['book']} {idx}:{v.get('num')}: simplified {''.join(sorted(set(bad)))}")
            if seen != list(range(1, max(seen) + 1)):
                errors.append(f"{b['book']} ch.{idx}: verse sequence mismatch")
            if nset - used:
                errors.append(f"{b['book']} ch.{idx}: orphaned notes {sorted(nset - used)}")
    if errors:
        print(f"VALIDATION FAILED ({len(errors)} errors):", *errors[:30], sep="\n  - ")
        return 1
    print(f"VALIDATION PASSED: {len(manifest['books'])} books, {total_ch} chapters, {total_notes} notes verified with 0 errors.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
