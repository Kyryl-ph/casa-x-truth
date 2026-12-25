import json, re, unicodedata
import pymupdf

def norm(s):
    s = s.strip().rstrip(".")
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"\s+", " ", s.lower()).strip()

def clean_cell_text(s):
    s = re.sub(r"\s+", " ", s).strip()
    if s.endswith("."):
        s = s[:-1].strip()
    return s

# 1. Extract Radon Appendix B (RD 732/2019)
doc_rd = pymupdf.open("tmp/RD732_2019.pdf")
radon_pages = [i for i in range(len(doc_rd)) if "Municipios Zona 1" in doc_rd[i].get_text("text")]

radon_map = {}
current_prov = "Almería"
for pno in radon_pages:
    page = doc_rd[pno]
    tabs = page.find_tables()
    if not tabs.tables:
        continue
    tbl = tabs.tables[0]
    for r_idx, row in enumerate(tbl.rows):
        cells = row.cells
        if len(cells) < 4:
            continue
        vals = [clean_cell_text(page.get_text("text", clip=c)) if c else "" for c in cells[:4]]
        if vals[0] == "Nombre CCAA" or vals[2] == "Municipios Zona 1":
            continue
        ccaa, prov, z1, z2 = vals
        if prov:
            current_prov = prov
        p_norm = norm(current_prov)
        for muni, zone in ((z1, 1), (z2, 2)):
            if not muni:
                continue
            m_norm = norm(muni)
            key = (m_norm, p_norm)
            # Keep highest zone if duplicate
            if key not in radon_map or zone > radon_map[key]["zone"]:
                radon_map[key] = {
                    "muni_norm": m_norm,
                    "prov_norm": p_norm,
                    "municipio": muni,
                    "provincia": current_prov,
                    "zone": zone,
                }

radon_list = list(radon_map.values())
with open("scripts/radon-official.json", "w", encoding="utf-8") as f:
    json.dump(radon_list, f, ensure_ascii=False, indent=2)

# 2. Extract Seismicity Anejo 1 (NCSE-02, pages 52 to 70 -> 0-indexed 51..69)
doc_nc = pymupdf.open("tmp/NCSE02.pdf")
sism_map = {}
cur_prov = ""
for pno in range(51, len(doc_nc)):
    txt = doc_nc[pno].get_text("text")
    lines = [ln.strip() for ln in txt.splitlines() if ln.strip()]
    i = 0
    while i < len(lines):
        ln = lines[i]
        m_prov = re.match(r"^(?:PROVINCIA DE|PROVINCIAS DE|ISLA DE|COMUNIDAD|REGIÓN DE|PRINCIPADO DE)\s+(.+)$", ln, re.I)
        if m_prov:
            cur_prov = clean_cell_text(m_prov.group(1).title())
            i += 1
            continue
        # Match lines like "MADRID" followed by "0,04 (1,0)" or "ABLA\n0,14 (1,0)" or on same line
        m_same = re.match(r"^(.+?)\s+(0,\d{2})\s*\([^)]+\)\s*$", ln)
        if m_same:
            muni_raw, ab_raw = m_same.group(1), m_same.group(2)
            muni_clean = clean_cell_text(muni_raw.title())
            ab = float(ab_raw.replace(",", "."))
            level = "alta" if ab >= 0.12 else ("media" if ab >= 0.08 else "moderada")
            p_norm = norm(cur_prov)
            m_norm = norm(muni_clean)
            if m_norm and p_norm:
                sism_map[(m_norm, p_norm)] = {
                    "muni_norm": m_norm,
                    "prov_norm": p_norm,
                    "municipio": muni_clean,
                    "provincia": cur_prov,
                    "ab_g": ab,
                    "level": level,
                }
            i += 1
            continue
        if i + 1 < len(lines):
            m_next = re.match(r"^(0,\d{2})\s*\([^)]+\)\s*$", lines[i + 1])
            if m_next and not re.match(r"^(BOE|Viernes|Municipio|ab/g|k|ANEJO|COEFICIENTE|CON ab|ANDALUC|ARAG|CANARIAS|CASTILLA|CATALU|COMUNIDAD|EXTREMADURA|GALICIA|ILLES|MADRID|MURCIA|NAVARRA|PAIS|RIOJA|VALENCIANA)", ln, re.I):
                muni_clean = clean_cell_text(ln.title())
                ab = float(m_next.group(1).replace(",", "."))
                level = "alta" if ab >= 0.12 else ("media" if ab >= 0.08 else "moderada")
                p_norm = norm(cur_prov)
                m_norm = norm(muni_clean)
                if m_norm and p_norm:
                    sism_map[(m_norm, p_norm)] = {
                        "muni_norm": m_norm,
                        "prov_norm": p_norm,
                        "municipio": muni_clean,
                        "provincia": cur_prov,
                        "ab_g": ab,
                        "level": level,
                    }
                i += 2
                continue
        i += 1

sism_list = list(sism_map.values())
with open("scripts/sismicidad-official.json", "w", encoding="utf-8") as f:
    json.dump(sism_list, f, ensure_ascii=False, indent=2)

print(f"RADON COUNT: {len(radon_list)} (Z1={sum(1 for x in radon_list if x['zone']==1)}, Z2={sum(1 for x in radon_list if x['zone']==2)})")
print(f"SISM COUNT: {len(sism_list)}")

checks = ["madrid", "valencia", "ourense", "vigo", "granada", "torrevieja", "almeria", "lorca", "pamplona/iruna"]
print("RADON CHECKS:", [x for x in radon_list if x["muni_norm"] in checks])
print("SISM CHECKS:", [x for x in sism_list if x["muni_norm"] in checks or "torrevieja" in x["muni_norm"] or "granada" in x["muni_norm"]])
