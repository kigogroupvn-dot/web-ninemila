// Sơ đồ web cho Google (sitemap.xml): liệt kê mọi trang để Google tìm và đưa lên kết quả nhanh hơn.
import { SP, TIPS } from "../lib/data";
export function GET() {
  const GOC = (import.meta.env.PUBLIC_ORIGIN || "https://ninemila.vn") + (import.meta.env.PUBLIC_BASE || "");
  const ds = ["/", "/san-pham/", "/ve-ninemila/", "/ve-ninemila/kiem-nghiem/", "/olive-young/", "/review/", "/tips/", "/tim-san-pham/", "/hop-tac/", "/lien-he/", "/chinh-sach-bao-mat/", "/dieu-khoan-su-dung/",
    ...SP.map((s) => `/san-pham/${s.id}/`), ...TIPS.map((t) => `/tips/${t.slug}/`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ds.map((u) => `  <url><loc>${GOC}${u}</loc></url>`).join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
}
