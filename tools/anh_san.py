"""KHÔNG dùng ảnh có túi refill. Dầu hạt: chỉ mẫu chai vai tròn (mẫu mới).
Ảnh sản phẩm lấy từ bộ "Hình đăng sàn & Web" (ảnh hãng chụp, giữ nguyên màu) -> public/img/san/<id>-<n>.webp
Ảnh số 1 của mỗi sản phẩm là ảnh đại diện (thẻ sản phẩm). Chạy: python -I tools/anh_san.py
"""
import glob, os, sys
from PIL import Image, ImageOps

sys.stdout.reconfigure(encoding="utf8")
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "tu-lieu", "NINEMILA", "brand", "Hình đăng sàn & Web"))
RA = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "img", "san"))

CHON = {
    "dau-goi-men-bia": ("Dầu gội bia", ["9.jpg", "260616_*.jpg", "비어이스트 08.jpg", "7.jpg", "비어이스트 02.jpg", "비어이스트 05.jpg", "10.jpg", "5.jpg"]),
    "serum-men-bia": ("Serum dưỡng da đầu/Chai lớn", ["Group 86.jpg", "260812_*(세럼1).jpg", "Group 87.jpg", "Group 84.jpg", "Group 93.jpg", "Group 102.jpg"]),
    "tay-te-bao-chet-men-bia": ("Tẩy TBC da đầu", ["Group 87.jpg", "260812_*(스크럽1).jpg", "Group 98.jpg", "Group 93.jpg", "Group 80.jpg"]),
    "treatment-xa-men-bia": ("Treatment - Dầu xả", ["Frame 168.jpg", "260812_*(트리트먼트1).jpg", "Frame 166.jpg", "Group 112.jpg", "Frame 164.jpg"]),
    "dau-hat-duong-toc": ("Dầu hạt dưỡng tóc", ["헤어에센스_4.jpg", "헤어에센스_1.jpg", "헤어에센스_2.jpg", "헤어에센스_5.jpg", "헤어에센스_7.jpg"]),  # KHÔNG dùng _6 và ảnh móc khóa: chai trụ thon là mẫu cũ
    "dau-goi-collagen-do": ("Dầu gội Collagen đỏ", ["*7403479.jpg", "[[]본품[]]-레드콜라겐-샴푸.jpg", "*7403625*.jpg", "*7403640*.jpg"]),  # không dùng ảnh có túi refill
    "dau-goi-tao-bac-ha": ("Dầu gội Táo bạc hà", ["애플민트_04.jpg", "애플민트_00.jpg", "애플민트_02.jpg", "애플민트_07.jpg", "썸네일6.jpg"]),
    "phu-bac-bubble-easy": ("Dầu gội phủ bạc", ["Frame 120.jpg", "1000_2.jpg", "1000_3.jpg", "Frame 121.jpg", "1000_6.jpg"]),
    "hinoki-dau-goi": ("Hinoki - Full", ["샴푸-화이트머스크(스스).jpg", "단체.jpg", "샴푸2.jpg", "샴푸-블랙베리(스스).jpg", "샴푸-미스티튤립(스스).jpg"]),
    "hinoki-dau-xa": ("Hinoki - Full", ["트리트먼트-화이트머스크(스스)_.jpg", "단체2.jpg", "트리트먼트-블랙베리(스스).jpg", "트리트먼트-미스티튤립(스스).jpg"]),
    "hinoki-sua-tam": ("Hinoki - Full", ["바디워시-화이트머스크(스스).jpg", "단체3.jpg", "바디워시2.jpg", "바디워시-블랙베리(스스).jpg"]),
    "hinoki-duong-the": ("Hinoki - Full", ["바디로션4.jpg", "단체1.jpg", "바디로션2.jpg", "바디로션-미스티튤립(스스).jpg"]),
}


def main():
    os.makedirs(RA, exist_ok=True)
    for sp, (thu_muc, ds) in CHON.items():
        for n, mau in enumerate(ds, 1):
            fs = sorted(glob.glob(os.path.join(GOC, thu_muc, mau)))
            if not fs:
                print("THIẾU", sp, mau)
                continue
            ra = os.path.join(RA, f"{sp}-{n}.webp")
            if os.path.exists(ra):
                continue
            im = Image.open(fs[0])
            im.draft("RGB", (2400, 2400))
            im = ImageOps.exif_transpose(im).convert("RGB")
            im.thumbnail((1200, 1200), Image.LANCZOS)
            im.save(ra, "WEBP", quality=84, method=6)
            print("ok", sp, n, im.size, os.path.getsize(ra) // 1024, "KB")


main()
