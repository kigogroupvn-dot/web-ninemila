// Sau "astro build": đánh dấu chữ/ảnh sửa được (data-k / data-ka) và áp các chỗ team đã sửa trong src/data/sua.json.
// Khóa = phạm vi + mã của nội dung GỐC, nên đổi bố cục không làm lệch chỗ sửa.
//  - phạm vi "chung": header, footer, thẻ sản phẩm/video/tài liệu (data-pham="chung") → sửa 1 lần, đổi mọi trang
//  - còn lại: theo từng trang
import fs from "node:fs";
import path from "node:path";
import { parse } from "node-html-parser";

const SUA = JSON.parse(fs.readFileSync("src/data/sua.json", "utf8"));
const INLINE = new Set(["b", "i", "em", "strong", "br", "span", "small", "sup", "sub", "u"]);
const SKIP = new Set(["script", "style", "svg", "select", "option", "textarea", "video", "noscript", "head", "template"]);
const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
const sach = (html) => html.replace(/\s+data-astro-cid-[\w-]+(="[^"]*")?/g, "").replace(/\s+/g, " ").trim();
const cidCua = (el) => Object.keys(el.attributes).filter((a) => a.startsWith("data-astro-cid-"));
const themCid = (html, cids) => (cids.length ? html.replace(/<([a-z][a-z0-9]*)(?=[\s>\/])/gi, (m, t) => `<${t} ${cids.join(" ")}`) : html);

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
// SUA_MAP=file: ghi bảng khóa → trang + nội dung gốc (để tra chỗ team đã sửa)
const BAN_DO = process.env.SUA_MAP ? {} : null;
let nChu = 0, nAnh = 0, apChu = 0, apAnh = 0;

function laKhoiChu(el) {
  if (!el.text.trim()) return false;
  return el.querySelectorAll("*").every((c) => INLINE.has(c.rawTagName?.toLowerCase()));
}

function duyet(el, pham, trang) {
  for (const c of el.childNodes) {
    if (c.nodeType !== 1) continue;
    const tag = c.rawTagName.toLowerCase();
    if (SKIP.has(tag)) continue;
    const ph = c.getAttribute("data-pham") === "chung" || tag === "header" || tag === "footer" ? "chung" : pham;
    if (tag === "img") {
      const src = c.getAttribute("src") || "";
      if (!src.startsWith("/") || src.startsWith("/logo/")) continue;
      // ảnh sản phẩm (/img/san/) dùng chung cả web — TRỪ trên trang chi tiết của chính sản phẩm đó: ở đó theo từng trang,
      // để ảnh sửa ở trang khác (vd bài Tips đổi ảnh dầu gội thành serum) không lọt vào bộ ảnh sản phẩm (lỗi 18/12)
      const spRieng = trang.match(/^\/san-pham\/([^/]+)\/$/);
      const chungSp = src.startsWith("/img/san/") && !(spRieng && src.startsWith(`/img/san/${spRieng[1]}-`));
      const k = "a" + fnv((chungSp ? "chung" : ph === "chung" ? "chung" : trang) + "|" + src);
      c.setAttribute("data-ka", k); nAnh++;
      if (SUA.anh[k]) {
        c.setAttribute("src", SUA.anh[k]);
        c.classList.remove("fp");
        c.setAttribute("style", "object-position:50% 50%");
        apAnh++;
      }
      continue;
    }
    if (!INLINE.has(tag) || tag === "span" || tag === "small") {
      if (tag !== "br" && laKhoiChu(c)) {
        const goc = sach(c.innerHTML);
        const k = "c" + fnv((ph === "chung" ? "chung" : trang) + "|" + goc);
        c.setAttribute("data-k", k); nChu++;
        if (BAN_DO) (BAN_DO[k] ||= { trang: [], goc }).trang.push(trang);
        if (SUA.chu[k] != null) { c.set_content(themCid(SUA.chu[k], cidCua(c))); apChu++; }
        continue;
      }
    }
    duyet(c, ph, trang);
  }
}

for (const f of walk("dist").filter((f) => f.endsWith(".html") && !f.includes(path.join("dist", "sua")))) {
  const trang = "/" + path.relative("dist", path.dirname(f)).split(path.sep).join("/").replace(/^\.$/, "");
  const html = fs.readFileSync(f, "utf8");
  const root = parse(html, { comment: true, blockTextElements: { script: true, style: true, noscript: true, pre: true } });
  const body = root.querySelector("body");
  if (!body) continue;
  duyet(body, trang, trang.replace(/\/$/, "") + "/");
  fs.writeFileSync(f, root.toString());
}
if (BAN_DO) fs.writeFileSync(process.env.SUA_MAP, JSON.stringify(BAN_DO, null, 1));
console.log(`Chữ sửa được: ${nChu}, ảnh: ${nAnh}. Đã áp ${apChu} chữ, ${apAnh} ảnh từ sua.json.`);
