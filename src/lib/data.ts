import sanPham from "../data/san-pham.json";
import danhMuc from "../data/danh-muc.json";
import site from "../data/site.json";
import bangChung from "../data/bang-chung.json";
import sua from "../data/sua.json";
/** Chỗ team sửa trên web (chế độ ?sua): chữ, ảnh, link mua. Áp vào lúc build (tools/sua_build.mjs) */
export const SUA = sua as { ver: number; chu: Record<string, string>; anh: Record<string, string>; sp: Record<string, { tiktok?: string; shopee?: string; kigora?: string; moBan?: number; niemYet?: number }> };

export type SanPham = (typeof sanPham)[number] & { chiTiet?: any; banChay?: boolean; mau?: string[]; chuThich?: string };
export const SP = sanPham as SanPham[];
// giá team sửa ở bảng "Giá & link sản phẩm" (sua.json → sp.<id>.moBan / niemYet) áp cho mọi nơi
for (const s of SP as any[]) {
  const g = (SUA.sp as any)[s.id];
  if (g && (g.moBan || g.niemYet)) s.gia = { ...(s.gia || {}), ...(g.moBan ? { moBan: g.moBan } : {}), ...(g.niemYet ? { niemYet: g.niemYet } : {}) };
}
export const DM = danhMuc;
export const SITE = site;
export const BC = bangChung;

/** ảnh đăng sàn: số 1 là ảnh đại diện */
export const anhSp = (sp: SanPham, n = 1) => `/img/san/${sp.id}-${n}.webp`;
export const galSp = (sp: SanPham) => Array.from({ length: sp.soAnh }, (_, i) => anhSp(sp, i + 1));

/** 560000 -> "560.000đ" */
export const vnd = (n?: number) => (n ? n.toLocaleString("vi-VN") + "đ" : "");

export const spTheoId = (id: string) => SP.find((s) => s.id === id);
export const spTheoBuoc = (buoc: string) => SP.filter((s) => s.buoc === buoc);
/** Sản phẩm theo tình trạng: các sản phẩm xếp sẵn trong danh-muc.json (tinhTrang[].sp) đứng trước, theo đúng thứ tự đó. */
export const spTheoTinhTrang = (tt: string) => {
  const thuTu: string[] = (DM.tinhTrang.find((t) => t.id === tt) as any)?.sp || [];
  const ds = SP.filter((s) => s.tinhTrang.includes(tt) || thuTu.includes(s.id));
  const vt = (id: string) => (thuTu.includes(id) ? thuTu.indexOf(id) : 99);
  return ds.sort((a, b) => vt(a.id) - vt(b.id));
};
export const buocTheoId = (id: string) => DM.buoc.find((b) => b.id === id);
export const bcTheoSp = (id: string) => BC["tai-lieu"].filter((t) => t.sanPham.includes(id));

/** Sản phẩm chưa có VAT: chưa lên sàn, nút Mua dẫn về Zalo / fanpage (san-pham.json: "kenhMua": "lien-he"). */
export const datQuaTinNhan = (sp?: SanPham) => (sp as any)?.kenhMua === "lien-he";
export const linkZalo = () => (SITE.zalo ? `https://zalo.me/${SITE.zalo}` : "");
export const linkFanpage = () => SITE.mangXaHoi.facebook || "";

/** Link mua: link riêng của sản phẩm, không có thì về gian hàng chung, chưa có thì rỗng. */
export function linkMua(kenh: "tiktok" | "shopee" | "kigora", sp?: SanPham) {
  // Kigora: chỉ sản phẩm có link riêng (7 sản phẩm có VAT), không có link chung
  if (kenh === "kigora") return (((sp && (SUA.sp as any)[sp.id]?.kigora) || (sp?.link as any)?.kigora || "") as string);
  return ((sp && SUA.sp[sp.id]?.[kenh]) || sp?.link?.[kenh] || SITE.shop[kenh] || "") as string;
}

/** Trang sản phẩm nào đã có nội dung chi tiết (bản demo chỉ dựng những trang này). */
export const coTrang = (sp: SanPham) => !!sp.chiTiet;
export const urlSp = (sp: SanPham) => `/san-pham/${sp.id}/`;

/** "*chữ*" -> <em>chữ</em> (chữ nghiêng Philosopher) */
export const nghieng = (s: string) => s.replace(/\*(.+?)\*/g, "<em>$1</em>");

import tieuDiem from "../data/tieu-diem.json";
/**
 * Vị trí cắt ảnh (object-position) để đầu người nằm giữa theo chiều ngang và khoảng 38% chiều cao khung.
 * B = tỉ lệ rộng/cao của khung hiển thị. Ảnh không có dữ liệu tiêu điểm thì để giữa.
 */
export function op(src: string, B: number, tx = 0.5, ty = 0.38) {
  const v = (tieuDiem as Record<string, number[]>)[src];
  if (!v) return "50% 50%";
  const [fx, fy, A] = [v[0] / 100, v[1] / 100, v[2]];
  const s = Math.max(B / A, 1);
  const ox = A * s - B, oy = s - 1;
  const cl = (n: number) => Math.min(1, Math.max(0, n));
  const px = ox > 0.001 ? cl((fx * A * s - tx * B) / ox) : 0.5;
  const py = oy > 0.001 ? cl((fy * s - ty) / oy) : 0.5;
  return `${Math.round(px * 100)}% ${Math.round(py * 100)}%`;
}
/** style cho ảnh cắt: khác nhau giữa máy tính (Bd) và điện thoại (Bm). Dùng kèm class "fp". */
export const fp = (src: string, Bd: number, Bm: number, txd = 0.5) => `--pd:${op(src, Bd, txd)};--pm:${op(src, Bm)}`;

import tips from "../data/tips.json";
export const TIPS = tips;
/** Markdown rất gọn cho bài viết: "## tiêu đề", "- gạch đầu dòng", "**đậm**", "[chữ](/link/)", đoạn cách nhau 1 dòng trống. */
export function md(s: string) {
  // [chữ](/duong-dan/) -> link nội bộ (dẫn sang sản phẩm, bài liên quan: tốt cho SEO)
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
  return s.split("\n\n").map((b) => {
    const lines = b.split("\n");
    let html = "";
    let list: string[] = [];
    const flush = () => { if (list.length) { html += `<ul>${list.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>`; list = []; } };
    for (const l of lines) {
      if (l.startsWith("## ")) { flush(); html += `<h2>${esc(l.slice(3))}</h2>`; }
      else if (l.startsWith("- ")) list.push(l.slice(2));
      else { flush(); html += `<p>${esc(l)}</p>`; }
    }
    flush();
    return html;
  }).join("");
}
