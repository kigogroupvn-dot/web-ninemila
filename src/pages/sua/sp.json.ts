// Danh sách sản phẩm + link mua hiện tại, cho bảng "Link sản phẩm" của chế độ sửa.
import { SP, linkMua, SUA } from "../../lib/data";
export function GET() {
  const ds = SP.map((s) => ({ id: s.id, ten: `${s.ten}${s.dungTich ? " " + s.dungTich : ""}`, tiktok: SUA.sp[s.id]?.tiktok || s.link?.tiktok || "", shopee: SUA.sp[s.id]?.shopee || s.link?.shopee || "" }));
  return new Response(JSON.stringify(ds));
}
