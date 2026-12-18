"""Chuẩn bị ảnh cho web: lấy từ kho tu-lieu / brand-src -> public/img/*.webp (đã nén).
Chạy: python -I tools/anh.py   (từ thư mục code/web-ninemila)
Thêm ảnh: thêm 1 dòng vào ANH, chạy lại. File đã có thì bỏ qua (xoá file để làm lại).
"""
import os, sys
from PIL import Image, ImageOps

sys.stdout.reconfigure(encoding="utf8")
Image.MAX_IMAGE_PIXELS = None
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
RA = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "img"))
CUT = "tu-lieu/NINEMILA/brand/File tách nền/"
BS = "brands/ninemila/guideline/brand-src/img/"
MD = "tu-lieu/NINEMILA/brand/Hình ảnh/File 9 - Model Tây X 4 sp chủ đạo/"
NH = "tu-lieu/NINEMILA/anh/Như/"
TH = "tu-lieu/NINEMILA/anh/Thảo/"

# (tên ra, nguồn, cạnh dài tối đa)
ANH = [
    # sản phẩm tách nền
    ("sp/men-bia-goi", CUT + "1. Gội men bia/[본품] 맥주효모 탈모샴푸-보정.png", 1100),
    ("sp/men-bia-goi-refill", CUT + "1. Gội men bia/[본품] 맥주효모 탈모샴푸 리필-보정.png", 1000),
    ("sp/men-bia-goi-chat", CUT + "1. Gội men bia/[제형] 맥주효모 탈모샴푸.png", 900),
    ("sp/serum-men-bia", CUT + "2. Serum da đầu bia/[본품] 카밍비어 두피세럼-보정.png", 1100),
    ("sp/serum-men-bia-chat", CUT + "2. Serum da đầu bia/(수정 후) [제형] 카밍비어 두피세럼(2).png", 900),
    ("sp/treatment-men-bia", BS + "cut_treatment.png", 1100),
    ("sp/treatment-men-bia-chat", CUT + "3. Treatment Xả/[제형] 맥주효모 트리트먼트.png", 900),
    ("sp/tay-te-bao-chet", CUT + "4. Tẩy TBC da đầu/맥주효모 두피 스크럽(밀라그로) 누끼-0001.png", 1100),
    ("sp/collagen-do", BS + "cut_redcollagen.png", 1100),
    ("sp/tao-bac-ha", CUT + "6. Gội táo bạc hà/[본품] 애플민트 쿨링 샴푸-보정.png", 1100),
    ("sp/tao-bac-ha-chat", CUT + "6. Gội táo bạc hà/[제형] 애플민트 샴푸.png", 900),
    ("sp/dau-hat", CUT + "9. Dầu hạt dưỡng tóc/나인밀라 시드오일 헤어 에센스(기린화장품) 누끼-0001.png의 사본.png", 1100),
    ("sp/dau-hat-chat", CUT + "9. Dầu hạt dưỡng tóc/[제형] 시드오일 헤어에센스.png", 900),
    ("sp/hinoki-goi", CUT + "7. Hinoki/[본품] 히노끼_화이트머스크(샴푸).png", 1100),
    ("sp/hinoki-xa", CUT + "7. Hinoki/[본품] 히노끼_화이트머스크(트리트먼트).png", 1100),
    ("sp/hinoki-sua-tam", CUT + "7. Hinoki/[본품] 히노끼_화이트머스크(바디워시).png", 1100),
    ("sp/hinoki-duong-the", CUT + "7. Hinoki/[본품] 히노끼_미스티튤립(바디로션).png", 1100),
    ("sp/bubble-4n", CUT + "10. Gội phủ bạc/브라운패키지.png", 1100),
    ("sp/bubble-1n", CUT + "10. Gội phủ bạc/블랙패키지.png", 1100),
    ("sp/bubble-chat", CUT + "10. Gội phủ bạc/제형.png", 900),
    # ảnh hãng / lifestyle
    ("ph/hold-bottle", BS + "ph_hold_bottle.jpg", 1900),
    ("ph/hold-bottle2", BS + "ph_hold_bottle2.jpg", 1900),
    ("ph/portrait", BS + "ph_portrait.jpg", 1400),
    ("ph/lineup", BS + "ph_lineup.jpg", 1400),
    ("ph/stilllife", BS + "ph_stilllife_tile.jpg", 1400),
    ("ph/wheat", BS + "ph_texture_wheat.jpg", 1400),
    ("ph/hold-serum", BS + "ph_hold_serum.jpg", 1400),
    ("ph/towel", BS + "ph_towel.jpg", 1400),
    ("ph/bottle-wood", BS + "ph_bottle_wood.jpg", 1400),
    ("ph/gift", BS + "ph_gift.jpg", 1400),
    # ảnh gốc, giữ nguyên màu (không chỉnh)
    ("md/serum-mat", MD + "041733102 0.jpg", 2000),
    ("md/goi-cam", MD + "041733290.jpg", 1600),
    ("md/4-sp-om", MD + "041733615 0.jpg", 1600),
    ("md/4-sp-ban", MD + "041733551 0.jpg", 1600),
    ("md/ban-ngang", MD + "041733555.jpg", 2000),
    ("md/khan-serum", MD + "041733693.jpg", 2000),
    ("md/toc-uot-goi", MD + "041733733 0.jpg", 1600),
    ("md/chai-ban-go", MD + "041733913 0.jpg", 1600),
    ("md/giuong", MD + "041733997.jpg", 2000),
    ("md/serum-dau", MD + "041733809 0.jpg", 1600),
    ("md/guong", MD + "041733877 0.jpg", 1600),
    ("md/khan-1", MD + "041733647 0.jpg", 1600),
    ("nhu/ho-boi", NH + "DSCF6638.JPG", 1800),
    ("nhu/ho-boi-2", NH + "DSCF6630.JPG", 1800),
    ("nhu/cam-chai", NH + "DSCF6674.JPG", 1800),
    ("nhu/khan", NH + "DSCF6683.JPG", 1600),
    ("nhu/2-sp", NH + "DSCF6711.JPG", 1600),
    ("nhu/san-trong", NH + "DSCF6717.JPG", 1600),
    ("nhu/rot", NH + "DSCF6635.JPG", 1600),
    ("thao/serum", TH + "DSCF6809.JPG", 1400),
    ("md/4-sp-buc", "tu-lieu/NINEMILA/brand/Hình ảnh/File 1 - Chung/13.jpg", 2200),
]


def lam(ten, nguon, canh):
    ra = os.path.join(RA, ten + ".webp")
    if os.path.exists(ra):
        return
    src = os.path.join(GOC, nguon)
    if not os.path.exists(src):
        print("THIẾU", nguon)
        return
    im = Image.open(src)
    im.draft("RGB", (canh * 2, canh * 2))
    im = ImageOps.exif_transpose(im)
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        bbox = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
        if bbox:
            im = im.crop(bbox)
    else:
        im = im.convert("RGB")
    im.thumbnail((canh, canh), Image.LANCZOS)
    os.makedirs(os.path.dirname(ra), exist_ok=True)
    im.save(ra, "WEBP", quality=82, method=6)
    print("ok", ten, im.size, os.path.getsize(ra) // 1024, "KB")


if __name__ == "__main__":
    for t, n, c in ANH:
        lam(t, n, c)
