"""BAN-GIAO.md -> docs/ban-giao/ban-giao-web-ninemila.html (rồi in PDF bằng core/tools/html2pdf.mjs).
Chạy từ thư mục web-ninemila: python tools/ban_giao_pdf.py <thư mục font>"""
import html, re, sys

F = sys.argv[1] if len(sys.argv) > 1 else ""
md = open("BAN-GIAO.md", encoding="utf8").read()


def inl(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<i>\1</i>", t)
    t = re.sub(r"(https?://[^\s<)]+)", r'<a href="\1">\1</a>', t)
    return t


out, lines, i = [], md.split("\n"), 0
while i < len(lines):
    l = lines[i]
    if l.startswith("```"):
        j, buf = i + 1, []
        while not lines[j].startswith("```"):
            buf.append(html.escape(lines[j])); j += 1
        out.append("<pre>" + "\n".join(buf) + "</pre>"); i = j + 1; continue
    if l.startswith("# "):
        out.append(f"<h1>{inl(l[2:])}</h1>")
    elif l.startswith("## "):
        out.append(f"<h2>{inl(l[3:])}</h2>")
    elif l.startswith("|"):
        rows = []
        while i < len(lines) and lines[i].startswith("|"):
            if not re.match(r"^\|[\s|:-]+\|$", lines[i]):
                rows.append([c.strip() for c in lines[i].strip("|").split("|")])
            i += 1
        out.append("<table><tr>" + "".join(f"<th>{inl(c)}</th>" for c in rows[0]) + "</tr>"
                   + "".join("<tr>" + "".join(f"<td>{inl(c)}</td>" for c in r) + "</tr>" for r in rows[1:]) + "</table>")
        continue
    elif re.match(r"^\s*(\d+\.|-) ", l):
        tag = "ol" if re.match(r"^\d+\.", l.strip()) else "ul"
        items = []
        while i < len(lines) and re.match(r"^\s*(\d+\.|-) ", lines[i]):
            s = lines[i]; sub = s.startswith("   ")
            txt = re.sub(r"^\s*(\d+\.|-) ", "", s)
            if sub and items: items[-1] += f"<ul><li>{inl(txt)}</li></ul>"
            else: items.append(inl(txt))
            i += 1
        out.append(f"<{tag}>" + "".join(f"<li>{x}</li>" for x in items) + f"</{tag}>"); continue
    elif l.strip():
        out.append(f"<p>{inl(l)}</p>")
    i += 1
body = "\n".join(out).replace("</ul></li><li><ul>", "")
css = f"""@font-face{{font-family:P;font-weight:700;src:url("{F}/Philosopher-Bold.ttf")}}
@font-face{{font-family:B;src:url("{F}/BeVietnamPro-400.ttf")}}@font-face{{font-family:B;font-weight:600;src:url("{F}/BeVietnamPro-600.ttf")}}
@page{{size:A4;margin:16mm 16mm 18mm}} body{{font:10.5pt/1.6 B,sans-serif;color:#2D0800;margin:0}}
h1{{font:700 26pt P;margin:0 0 4pt;border-bottom:3pt solid #F16100;padding-bottom:8pt}}
h2{{font:700 15pt P;margin:20pt 0 6pt;color:#380E00;break-after:avoid}}
p{{margin:0 0 6pt}} ul,ol{{margin:0 0 8pt;padding-left:18pt}} li{{margin-bottom:3pt}}
code{{font-family:Consolas,monospace;font-size:9pt;background:#F7EFE7;padding:0 3pt}}
pre{{font-family:Consolas,monospace;font-size:9pt;background:#2D0800;color:#FEF9F5;padding:9pt 12pt;white-space:pre-wrap}}
table{{width:100%;border-collapse:collapse;margin:4pt 0 10pt;font-size:9.5pt}} th{{background:#380E00;color:#FEF9F5;text-align:left;padding:5pt 7pt}} td{{border:1px solid #ead8cc;padding:5pt 7pt;vertical-align:top}} tr{{break-inside:avoid}}
a{{color:#c24e00;word-break:break-all}} b{{font-weight:600}}"""
open("docs/ban-giao/ban-giao-web-ninemila.html", "w", encoding="utf8").write(
    f'<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Bàn giao website Ninemila Việt Nam</title><style>{css}</style></head><body>{body}</body></html>')
print("ok")
