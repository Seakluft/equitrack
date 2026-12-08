#!/usr/bin/env python3
"""Regenerate src/data/holidays.json from data.education.gouv.fr.

Usage: python3 scripts/update-holidays.py
Keeps zones A/B/C, pupil holidays only, dates converted to Paris local days.
"""
import json, os, urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

URL = ("https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/"
       "fr-en-calendrier-scolaire/exports/json"
       "?select=description,start_date,end_date,zones,population"
       "&where=start_date%3E%3Ddate%272023-08-01%27")
PARIS = ZoneInfo("Europe/Paris")
OUT = os.path.join(os.path.dirname(__file__), "..", "src", "data", "holidays.json")

def day(s):
    return datetime.fromisoformat(s).astimezone(PARIS).date().isoformat()

rows = json.load(urllib.request.urlopen(URL))
out = {}
for r in rows:
    if r["zones"] not in ("Zone A", "Zone B", "Zone C"):
        continue
    if r["population"] not in ("-", "Élèves"):
        continue
    h = {"description": r["description"].strip(),
         "start_date": day(r["start_date"]), "end_date": day(r["end_date"])}
    out.setdefault(r["zones"], {})[(h["start_date"], h["end_date"])] = h

result = {z: sorted(v.values(), key=lambda h: h["start_date"]) for z, v in sorted(out.items())}
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(result, f, ensure_ascii=False, indent=1)
print({z: len(v) for z, v in result.items()}, "->", os.path.normpath(OUT))
