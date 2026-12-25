// Tốc độ trên điện thoại: tạo bản ảnh nhỏ (rộng 480 và 960px) cho ảnh trong dist/img và dist/bang-chung,
// rồi gắn srcset + sizes vào thẻ <img> để điện thoại tải bản vừa đủ thay vì ảnh gốc 1600–2000px.
// Chạy sau tools/sua_build.mjs (ảnh team tải lên cũng được thu nhỏ), trước tools/base_path.mjs.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { parse } from "node-html-parser";

const CO = [480, 960];
const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
const rongGoc = new Map(); // "/img/a.webp" -> chiều rộng gốc (chỉ ảnh đã có bản nhỏ)
let taoMoi = 0;
for (const f of [...walk("dist/img"), ...walk("dist/bang-chung")]) {
  if (!/\.(webp|jpe?g|png)$/i.test(f) || /-w\d+\.webp$/.test(f)) continue;
  const { width } = await sharp(f).metadata();
  if (!width || width <= 600) continue;
  const url = "/" + path.relative("dist", f).split(path.sep).join("/");
  for (const w of CO) {
    if (w >= width) continue;
    const ra = f.replace(/\.(webp|jpe?g|png)$/i, `-w${w}.webp`);
    if (!fs.existsSync(ra)) { await sharp(f).resize({ width: w }).webp({ quality: 78 }).toFile(ra); taoMoi++; }
  }
  rongGoc.set(url, width);
}

// kích thước hiển thị theo vị trí (để trình duyệt chọn đúng bản)
const SIZES = [
  [["tt-sp", "focus-sp", "vc-sp", "pd-thumbs", "stick", "mega-feat", "kq"], "120px"],
  [["pc2-img"], "(max-width: 760px) 50vw, 25vw"],
  [["slide-img"], "(max-width: 960px) 100vw, 46vw"],
  [["bv", "tp", "cert-img", "ph", "pc-doc", "kn-docs", "ht-img"], "(max-width: 760px) 90vw, 33vw"],
];
const sizesCho = (img) => {
  for (let n = img.parentNode, d = 0; n && d < 6; n = n.parentNode, d++) {
    const lop = (n.getAttribute?.("class") || "").split(/\s+/);
    for (const [ds, s] of SIZES) if (ds.some((x) => lop.includes(x))) return s;
  }
  return "(max-width: 760px) 100vw, 50vw";
};
let gan = 0;
for (const f of walk("dist").filter((f) => f.endsWith(".html") && !f.includes(path.join("dist", "sua")))) {
  const root = parse(fs.readFileSync(f, "utf8"), { comment: true, blockTextElements: { script: true, style: true, noscript: true, pre: true } });
  let doi = false;
  for (const img of root.querySelectorAll("img")) {
    const src = img.getAttribute("src") || "";
    const w = rongGoc.get(src);
    if (!w || img.getAttribute("srcset")) continue;
    const goc = src.replace(/\.(webp|jpe?g|png)$/i, "");
    const ds = CO.filter((x) => x < w).map((x) => `${goc}-w${x}.webp ${x}w`).concat(`${src} ${w}w`);
    img.setAttribute("srcset", ds.join(", "));
    img.setAttribute("sizes", sizesCho(img));
    gan++; doi = true;
  }
  if (doi) fs.writeFileSync(f, root.toString());
}
console.log(`Ảnh nhỏ: tạo mới ${taoMoi} file, gắn srcset cho ${gan} thẻ ảnh.`);
