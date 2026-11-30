"""Convert Firecrawl agent extraction JSON into typed University records (TypeScript).

Usage: python3 scripts/agent2ts.py <agent.json> <overrides.json> <exportName> <out.ts>
overrides.json: { "<name as returned>": { slug, emirate, type, homeCountry, mohesr, khda, local?, shortName?, area?, qs?, modes?, emiratiPriority? } }
"""
import json, re, sys

LEVELS = ["foundation", "diploma", "bachelor", "master", "mba", "phd"]
SUBJECTS = ["business","engineering","computing","health","medicine","law","design","media","hospitality","education","science","humanities","architecture","aviation"]
MODES = ["full-time","evening","weekend","online-hybrid"]
MONTHS = {m.lower(): m for m in ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]}

def load(path):
    j = json.load(open(path))
    if isinstance(j, list) and j and "text" in j[0]:
        j = json.loads(j[0]["text"])
    data = j.get("data") or j.get("partial") or j
    return data["universities"]

def band(v):
    if not v: return None
    v = [x for x in v if isinstance(x, (int, float)) and x > 1000]
    if not v: return None
    return [int(round(min(v), -1)), int(round(max(v), -1))]

def clip(s, n):
    if not s: return None
    s = re.sub(r"\s+", " ", s).strip()
    return s if len(s) <= n else s[: n - 1].rsplit(" ", 1)[0] + "…"

def main(src, ov_path, export, out):
    unis = load(src)
    ov = json.load(open(ov_path))
    recs = []
    for u in unis:
        o = ov.get(u["name"])
        if not o:
            print("SKIP (no override):", u["name"], file=sys.stderr); continue
        fees = {}
        for lv in LEVELS:
            b = band((u.get("tuition_aed_per_year") or {}).get(lv))
            if b: fees[lv] = b
        levels = [l for l in LEVELS if l in (u.get("levels_offered") or [])] or o.get("levels", [])
        for lv in fees:
            if lv not in levels: levels.append(lv)
        levels = [l for l in LEVELS if l in levels]
        subjects = [s for s in SUBJECTS if s in (u.get("subjects") or [])]
        progs = []
        for p in (u.get("sample_programs") or [])[:8]:
            lv = p.get("level"); sj = p.get("subject")
            if lv not in LEVELS: continue
            if sj not in SUBJECTS: sj = subjects[0] if subjects else "business"
            if sj not in subjects: subjects.append(sj)
            pr = {"name": clip(p["name"], 110), "level": lv, "subject": sj}
            if p.get("duration_years"): pr["durationYears"] = p["duration_years"]
            if p.get("fee_aed_year") and p["fee_aed_year"] > 1000: pr["feeAED"] = int(round(p["fee_aed_year"]))
            pm = [m for m in (p.get("modes") or []) if m in MODES]
            if pm: pr["modes"] = pm
            progs.append(pr)
        subjects = [s for s in SUBJECTS if s in subjects]
        modes = o.get("modes") or [m for m in MODES if m in (u.get("study_modes") or [])] or ["full-time"]
        intakes = []
        for m in u.get("intakes") or []:
            k = str(m)[:3].lower()
            if k in MONTHS and MONTHS[k] not in intakes: intakes.append(MONTHS[k])
        rec = {
            "slug": o["slug"], "name": o.get("name") or clean_name(u["name"]),
        }
        if o.get("shortName"): rec["shortName"] = o["shortName"]
        rec.update({
            "emirate": o["emirate"], "city": o.get("city") or city_for(o["emirate"]),
        })
        area = o.get("area") or u.get("city_area")
        if area and area.lower() not in ("dubai", "abu dhabi", "sharjah", "ajman"): rec["area"] = clip(area, 60)
        rec.update({"type": o["type"], "homeCountry": o["homeCountry"]})
        if o.get("parent") or (u.get("parent_university") and o["type"] == "branch"):
            rec["parent"] = o.get("parent") or u.get("parent_university")
        if u.get("founded_uae"): rec["founded"] = u["founded_uae"]
        rec["website"] = o.get("website") or u.get("website")
        reg = {"mohesr": bool(o.get("mohesr")), "khda": bool(o.get("khda"))}
        if o.get("local"): reg["local"] = o["local"]
        rec["regulators"] = reg
        rec["levels"] = levels; rec["subjects"] = subjects; rec["modes"] = modes
        if fees: rec["fees"] = fees
        if intakes: rec["intakes"] = intakes
        if u.get("housing_on_campus") is not None or u.get("housing_from_aed_month"):
            h = {"onCampus": bool(u.get("housing_on_campus"))}
            if u.get("housing_female_only_option"): h["femaleOnly"] = True
            if u.get("housing_from_aed_month"): h["fromAEDMonth"] = int(u["housing_from_aed_month"])
            rec["housing"] = h
        if o.get("housing"): rec["housing"] = o["housing"]
        if u.get("scholarships"): rec["scholarships"] = clip(u["scholarships"], 170)
        if u.get("english_requirement"): rec["englishReq"] = clip(u["english_requirement"], 140)
        if o.get("qs"): rec["rankings"] = {"qsWorld": o["qs"]}
        if o.get("emiratiPriority"): rec["emiratiPriority"] = True
        hl = [clip(h, 140) for h in (o.get("highlights") or [])]
        if hl: rec["highlights"] = hl
        if progs: rec["programs"] = progs
        rec["sources"] = (u.get("source_urls") or [rec["website"]])[:5]
        rec["lastChecked"] = "2026-11-30"
        rec["dataQuality"] = "verified" if fees else "partial"
        recs.append(rec)
    ts = 'import type { University } from "../types";\n\n// Generated from official-website crawl (Firecrawl) by scripts/agent2ts.py — edit overrides, not output.\nexport const %s: University[] = %s;\n' % (export, json.dumps(recs, ensure_ascii=False, indent=2))
    open(out, "w").write(ts)
    print("wrote", len(recs), "->", out)

def clean_name(n):
    return re.sub(r"\s+", " ", n).strip()

def city_for(e):
    return {"dubai":"Dubai","abu-dhabi":"Abu Dhabi","sharjah":"Sharjah","ajman":"Ajman","umm-al-quwain":"Umm Al Quwain","ras-al-khaimah":"Ras Al Khaimah","fujairah":"Fujairah"}[e]

if __name__ == "__main__":
    main(*sys.argv[1:5])
