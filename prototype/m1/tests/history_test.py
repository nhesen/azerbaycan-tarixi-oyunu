"""Offline catalogue integrity check, including the M1-QA-002 infantry card."""
import re
from pathlib import Path

HISTORY = Path(__file__).resolve().parents[3] / "docs/m1/history"
index = (HISTORY / "README.md").read_text(encoding="utf-8")
card = next(row for row in index.splitlines() if row.startswith("| Qapı ağzında piyada |"))
if not all(field in card for field in ("Geyim, R2", "qalxan, Z2 və B1–B3", "qılınc, B3")):
    raise ValueError("QA-002: missing or incorrectly assigned equipment ID")

count = 0
for label, filename in re.findall(r"\[([^\]]+)\]\(([A-Z]+\.md)\)", index):
    table = (HISTORY / filename).read_text(encoding="utf-8")
    for prefix, low, high in re.findall(r"\b([A-Z])(\d+)(?:–\1(\d+))?", label):
        for n in range(int(low), int(high or low) + 1):
            key = prefix + str(n).zfill(len(low))
            matches = re.findall(r"^\| " + key + r" ·", table, flags=re.MULTILINE)
            if len(matches) != 1:
                raise ValueError(f"{filename} {key} has {len(matches)} matches")
            count += 1
if count < 20:
    raise ValueError("Catalogue coverage dropped")
print(f"History: {count} source IDs resolved uniquely")
