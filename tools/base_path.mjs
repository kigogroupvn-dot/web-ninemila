// Bản xem thử trên GitHub Pages nằm trong thư mục con (vd /web-ninemila):
// thêm tiền tố vào mọi đường dẫn gốc "/..." trong dist/*.html. Gắn tên miền thật thì không cần chạy.
import fs from "node:fs";
import path from "node:path";

const BASE = (process.env.PUBLIC_BASE || "").replace(/\/$/, "");
if (!BASE) { console.log("Không có PUBLIC_BASE, bỏ qua."); process.exit(0); }
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
let n = 0;
for (const f of walk("dist").filter((f) => f.endsWith(".html"))) {
  const s = fs.readFileSync(f, "utf8");
  const t = s
    .replace(/\b(href|src|poster|data-src|action)="\/(?!\/)/g, `$1="${BASE}/`)
    .replace(/"anh":"\/(?!\/)/g, `"anh":"${BASE}/`)
    .replace(/\bsrcset="([^"]*)"/g, (m, v) => `srcset="${v.replace(/(^|,\s*)\/(?!\/)/g, `$1${BASE}/`)}"`);
  if (t !== s) { fs.writeFileSync(f, t); n++; }
}
console.log(`Đã thêm ${BASE} vào ${n} trang.`);
