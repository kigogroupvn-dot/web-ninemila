// robots.txt: bản xem thử (PUBLIC_NOINDEX) chặn Google; bản chính thức cho phép và chỉ đường tới sitemap.
export function GET() {
  const GOC = (import.meta.env.PUBLIC_ORIGIN || "https://ninemila.vn") + (import.meta.env.PUBLIC_BASE || "");
  const txt = import.meta.env.PUBLIC_NOINDEX ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /sua/\n\nSitemap: ${GOC}/sitemap.xml\n`;
  return new Response(txt, { headers: { "Content-Type": "text/plain" } });
}
