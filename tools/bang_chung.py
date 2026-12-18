"""Chụp trang bìa + trang kết quả của tài liệu kiểm nghiệm/sáng chế -> public/bang-chung/<id>-<n>.webp
Danh mục: src/data/bang-chung.json (trường "nguon" = đường dẫn glob trong 'Tài liệu & sáng chế', "trang" = số trang).
Chạy: python -I tools/bang_chung.py   (file đã có thì bỏ qua; thêm --lai để làm lại hết)
"""
import glob, io, json, os, sys
import pymupdf
from PIL import Image

sys.stdout.reconfigure(encoding="utf8")
DAY = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
GOC = os.path.abspath(os.path.join(DAY, "..", "..", "tu-lieu", "NINEMILA", "brand", "Tài liệu & sáng chế"))
RA = os.path.join(DAY, "public", "bang-chung")
B = chr(92)
LAI = "--lai" in sys.argv


def tim(nguon):
    for g in nguon.split("|"):
        fs = sorted(glob.glob(os.path.join(GOC, g)))
        if fs:
            return fs[0]
    return None


def main():
    data = json.load(open(os.path.join(DAY, "src", "data", "bang-chung.json"), encoding="utf8"))
    os.makedirs(RA, exist_ok=True)
    for tl in data["tai-lieu"]:
        f = tim(tl["nguon"])
        if not f:
            print("THIẾU", tl["id"], tl["nguon"])
            continue
        d = pymupdf.open(B + B + "?" + B + os.path.abspath(f).replace("/", B))
        for n, p in enumerate(tl["trang"], 1):
            ra = os.path.join(RA, f"{tl['id']}-{n}.webp")
            if os.path.exists(ra) and not LAI:
                continue
            if p > d.page_count:
                print("  quá trang", tl["id"], p)
                continue
            pg = d[p - 1]
            zoom = 1100 / max(pg.rect.width, pg.rect.height)
            pix = pg.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom))
            im = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
            im.save(ra, "WEBP", quality=78, method=6)
            print("ok", tl["id"], n, im.size, os.path.getsize(ra) // 1024, "KB")


main()
