// Danh sách sản phẩm + giá + link mua hiện tại, cho bảng "Giá & link sản phẩm" của chế độ sửa.
import { SP, linkMua, SUA } from "../../lib/data";
export function GET() {
  const ds = SP.map((s) => ({ id: s.id, ten: `${s.ten}${s.dungTich ? " " + s.dungTich : ""}`, tiktok: SUA.sp[s.id]?.tiktok || s.link?.tiktok || "", shopee: SUA.sp[s.id]?.shopee || s.link?.shopee || "", kigora: (SUA.sp as any)[s.id]?.kigora || (s.link as any)?.kigora || "", moBan: s.gia?.moBan || 0, niemYet: s.gia?.niemYet || 0 }));
  return new Response(JSON.stringify(ds));
}
