import urllib.request, os
import pymupdf

os.makedirs("tmp", exist_ok=True)

def download(url, path):
    if not os.path.exists(path):
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=30) as resp, open(path, "wb") as f:
            f.write(resp.read())
    return path

rd_path = download("https://www.boe.es/boe/dias/2019/12/27/pdfs/BOE-A-2019-18528.pdf", "tmp/RD732_2019.pdf")
ncse_path = download("https://www.boe.es/boe/dias/2002/10/11/pdfs/A35898-35967.pdf", "tmp/NCSE02.pdf")

doc_rd = pymupdf.open(rd_path)
print("RD732 pages:", len(doc_rd))
for i, page in enumerate(doc_rd):
    t = page.get_text("text")
    if "Apéndice B" in t or "Zonas I" in t or "Municipios" in t:
        if "radón" in t.lower() or "Zona I" in t:
            print("RD page", i + 1, t[:350].replace("\n", " | "))
            if i > 10:
                break

doc_nc = pymupdf.open(ncse_path)
print("NCSE pages:", len(doc_nc))
for i, page in enumerate(doc_nc):
    t = page.get_text("text")
    if "ANEJO 1" in t.upper() or "0,04" in t:
        print("NCSE page", i + 1, t[:300].replace("\n", " | "))
        if i > 35:
            break
