/* Chế độ sửa nội dung web Ninemila — vào từ /admin (trang thêm ?admin)
 * - Bấm vào chữ để sửa tại chỗ, bấm "Đổi ảnh" để thay và cắt ảnh đúng khung.
 * - Bản nháp giữ trong trình duyệt (đi qua trang khác vẫn còn); "Lưu lên web" ghi src/data/sua.json + ảnh lên GitHub,
 *   GitHub Actions dựng lại web trong 1–2 phút.
 * - Quyền ghi: chìa khóa GitHub (token) đã khóa bằng mật khẩu chung, nằm ở public/sua/khoa.json (trang cai-dat.html).
 */
(() => {
  const REPO = "kigogroupvn-dot/web-ninemila";
  const API = "https://api.github.com/repos/" + REPO;
  const MODE = document.documentElement.dataset.sua; // "1" = sửa, "xem" = chỉ xem bản nháp (khung điện thoại)
  const BASE = document.querySelector('meta[name="sua-base"]')?.content || "";
  const VER = Number(document.querySelector('meta[name="sua-ver"]')?.content || 0);
  const K_NHAP = "sua-nhap", K_LUU = "sua-da-luu", K_TOKEN = "sua-token";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, attrs = {}, html = "") => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.innerHTML = html; return e; };
  const doc = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
  const ghi = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const rong = () => ({ chu: {}, anh: {}, sp: {}, ten: {} });

  let nhap = Object.assign(rong(), doc(K_NHAP) || {});
  const goc = { chu: {}, anh: {} }; // nội dung lúc mở trang, để hoàn tác

  // ---------- áp nội dung ----------
  function datChu(k, html) { $$(`[data-k="${k}"]`).forEach((e) => { if (e.getAttribute("contenteditable") !== "true") e.innerHTML = html; e.classList.add("sua-da"); }); }
  function datAnh(k, src) { $$(`img[data-ka="${k}"]`).forEach((e) => { e.removeAttribute("srcset"); e.src = src; e.classList.remove("fp"); e.style.objectPosition = "50% 50%"; }); }
  function apDung(b) { for (const [k, v] of Object.entries(b.chu || {})) datChu(k, v); for (const [k, v] of Object.entries(b.anh || {})) datAnh(k, v.startsWith("data:") ? v : BASE + v); }

  $$("[data-k]").forEach((e) => (goc.chu[e.dataset.k] ??= e.innerHTML));
  $$("img[data-ka]").forEach((e) => (goc.anh[e.dataset.ka] ??= e.getAttribute("src")));

  const daLuu = doc(K_LUU);
  if (daLuu && daLuu.ver > VER) apDung(daLuu); else if (daLuu) ghi(K_LUU, null);
  apDung(nhap);
  if (MODE === "xem") return;

  // ---------- thanh công cụ ----------
  const tenTrang = document.title.split("|")[0].trim();
  const bar = el("div", { class: "sua-bar" }, `
    <span class="t">✎ Đang sửa web<i class="an-dt">${tenTrang}</i></span>
    <span class="sp"></span>
    <button data-l="ds" class="an-dt">Chỗ đã sửa <span class="dem">0</span></button>
    <button data-l="sp">Giá &amp; link sản phẩm</button>
    <button data-l="dt" class="an-dt">Xem trên điện thoại</button>
    <button data-l="luu" class="chinh">Lưu lên web</button>
    <button data-l="thoat">Thoát</button>`);
  document.body.prepend(bar);
  const dem = () => Object.keys(nhap.chu).length + Object.keys(nhap.anh).length + Object.keys(nhap.sp).length;
  function capNhat() {
    $(".dem", bar).textContent = dem();
    $('[data-l="luu"]', bar).disabled = !dem();
    if (!ghi(K_NHAP, nhap)) alert("Bộ nhớ trình duyệt đầy: hãy bấm Lưu lên web trước khi sửa tiếp.");
  }
  capNhat();
  if (daLuu && daLuu.ver > VER) thongBao("Web đang cập nhật bản bạn vừa lưu (1–2 phút). Bạn vẫn sửa tiếp được.");
  // hỏi mật khẩu ngay khi vào; bấm Hủy thì về web thường
  setTimeout(() => layToken().catch(() => { const u = new URL(location.href); u.searchParams.delete("admin"); location.replace(u.href); }), 0);

  function thongBao(t, ms = 5000) {
    const b = el("div", { class: "sua-bub" }, t);
    Object.assign(b.style, { display: "block", left: "50%", top: "66px", transform: "translateX(-50%)" });
    document.body.appendChild(b); setTimeout(() => b.remove(), ms);
  }

  // ---------- sửa chữ ----------
  const CHO_PHEP = new Set(["B", "I", "EM", "STRONG", "BR", "SPAN", "SMALL", "SUP", "SUB", "U"]);
  function sachHtml(node) {
    const out = [];
    node.childNodes.forEach((c) => {
      if (c.nodeType === 3) out.push(c.textContent.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/ /g, " "));
      else if (c.nodeType === 1) {
        const t = c.tagName;
        if (t === "BR") out.push("<br>");
        else if (CHO_PHEP.has(t)) {
          const lop = t === "SPAN" && c.className ? ` class="${c.className.split(/\s+/).filter((x) => !x.startsWith("sua")).join(" ")}"` : "";
          out.push(`<${t.toLowerCase()}${lop}>${sachHtml(c)}</${t.toLowerCase()}>`);
        } else out.push(sachHtml(c)); // thẻ lạ (div do Enter, link dán vào): giữ chữ
      }
    });
    return out.join("");
  }
  let dangSua = null;
  function batDau(e) {
    if (dangSua === e) return;
    ketThuc();
    dangSua = e;
    e.setAttribute("contenteditable", "true");
    e.focus();
  }
  function ketThuc() {
    if (!dangSua) return;
    const e = dangSua; dangSua = null;
    e.removeAttribute("contenteditable");
    const k = e.dataset.k, html = sachHtml(e).replace(/(<br>)+$/, "").trim();
    if (!html) { e.innerHTML = nhap.chu[k] ?? goc.chu[k]; return; }
    if (html === sachHtml(el("div", {}, goc.chu[k]))) { delete nhap.chu[k]; delete nhap.ten[k]; e.classList.remove("sua-da"); }
    else { nhap.chu[k] = html; nhap.ten[k] = `${tenTrang}: ${e.textContent.trim().slice(0, 60)}`; }
    e.innerHTML = nhap.chu[k] ?? goc.chu[k];
    if (nhap.chu[k]) datChu(k, html);
    capNhat();
  }
  document.addEventListener("keydown", (ev) => {
    if (!dangSua) return;
    if (ev.key === "Enter") { ev.preventDefault(); document.execCommand("insertLineBreak"); }
    if (ev.key === "Escape") { ev.preventDefault(); ketThuc(); }
  });
  document.addEventListener("paste", (ev) => {
    if (!dangSua) return;
    ev.preventDefault();
    document.execCommand("insertText", false, (ev.clipboardData.getData("text/plain") || "").replace(/\s*\n\s*/g, " "));
  });

  // ---------- bấm trên trang ----------
  const bub = el("div", { class: "sua-bub" }); document.body.appendChild(bub);
  function moLink(a, ev) {
    const href = a.getAttribute("href"); if (!href || href.startsWith("#")) return;
    const u = new URL(href, location.href);
    const noiBo = u.origin === location.origin;
    if (noiBo) u.searchParams.set("admin", "");
    bub.innerHTML = `${noiBo ? "Sang trang này" : "Link ngoài"}<a href="${u.href}" ${noiBo ? "" : 'target="_blank" rel="noopener"'}>Mở →</a>`;
    Object.assign(bub.style, { display: "block", left: Math.min(ev.clientX, innerWidth - 220) + "px", top: ev.clientY + 14 + "px", transform: "none" });
  }
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest(".sua-bar, .sua-md, .sua-chip, .sua-bub")) return;
    bub.style.display = "none";
    const k = t.closest("[data-k]");
    const a = t.closest("a");
    if (k) {
      // nút thường (tab, chọn lọc) vẫn hoạt động để mở phần bị ẩn; link và nút Mua thì không chạy khi đang sửa
      if (a || k.closest("[data-mua]")) { ev.preventDefault(); ev.stopImmediatePropagation(); }
      batDau(k);
      if (a) moLink(a, ev);
      return;
    }
    ketThuc();
    if (t.closest("[data-mua]")) { ev.preventDefault(); ev.stopImmediatePropagation(); return; }
    if (a) { ev.preventDefault(); ev.stopImmediatePropagation(); moLink(a, ev); }
  }, true);
  // link nội bộ trong thanh menu, chân trang… sang trang khác vẫn ở chế độ sửa
  addEventListener("beforeunload", () => ketThuc());

  // ---------- đổi ảnh ----------
  const chip = el("div", { class: "sua-chip" }, "Đổi ảnh"); document.body.appendChild(chip);
  let anhChon = null;
  document.addEventListener("mousemove", (ev) => {
    if (ev.target.closest?.(".sua-bar, .sua-md, .sua-chip")) return;
    const img = document.elementsFromPoint(ev.clientX, ev.clientY).find((x) => x.tagName === "IMG" && x.dataset.ka && +getComputedStyle(x).opacity > 0.2);
    if (!img) { if (anhChon && !chip.matches(":hover")) { chip.style.display = "none"; anhChon = null; } return; }
    anhChon = img;
    const r = img.getBoundingClientRect();
    chip.innerHTML = `Đổi ảnh<small>khung ${Math.round(r.width)}×${Math.round(r.height)}</small>`;
    Object.assign(chip.style, { display: "block", left: Math.max(8, r.left + 10) + "px", top: Math.max(64, r.top + 10) + "px" });
  }, { passive: true });
  chip.addEventListener("click", () => {
    if (!anhChon) return;
    const img = anhChon, r = img.getBoundingClientRect();
    chip.style.display = "none"; anhChon = null;
    const f = el("input", { type: "file", accept: "image/*" });
    f.onchange = () => f.files[0] && catAnh(f.files[0], r.width / r.height, Math.round(r.width), img.dataset.ka);
    f.click();
  });

  function catAnh(file, ti, rongKhung, k) {
    const url = URL.createObjectURL(file);
    const md = hop(`<h3>Cắt ảnh cho đúng khung</h3><p>Kéo ảnh để căn chủ thể, kéo thanh trượt để phóng to. Phần trong viền cam là phần hiện trên web.</p>
      <div class="sua-cat"><img alt=""><div class="luoi"></div></div>
      <div class="sua-zoom">Nhỏ <input type="range" min="1" max="4" step="0.01" value="1"> To</div>
      <div class="nut"><button data-d>Hủy</button><button class="chinh" data-ok>Dùng ảnh này</button></div>`, true);
    const khung = $(".sua-cat", md), im = $(".sua-cat img", md), z = $(".sua-zoom input", md);
    let W, H, nw, nh, s0, s = 1, x = 0, y = 0;
    const ve = () => {
      const sc = s0 * s;
      x = Math.min(0, Math.max(W - nw * sc, x)); y = Math.min(0, Math.max(H - nh * sc, y));
      im.style.transform = `translate(${x}px,${y}px) scale(${sc})`;
    };
    im.onload = () => {
      nw = im.naturalWidth; nh = im.naturalHeight;
      W = khung.clientWidth; H = Math.min(W / ti, innerHeight * 0.6); W = Math.min(W, H * ti); H = W / ti;
      Object.assign(khung.style, { width: W + "px", height: H + "px", margin: "0 auto" });
      s0 = Math.max(W / nw, H / nh); s = 1;
      x = (W - nw * s0) / 2; y = (H - nh * s0) / 2; ve();
    };
    im.src = url;
    z.oninput = () => { const cx = W / 2, cy = H / 2, ns = +z.value, k2 = ns / s; x = cx - (cx - x) * k2; y = cy - (cy - y) * k2; s = ns; ve(); };
    let keo = null;
    khung.onpointerdown = (e) => { keo = [e.clientX - x, e.clientY - y]; khung.setPointerCapture(e.pointerId); };
    khung.onpointermove = (e) => { if (keo) { x = e.clientX - keo[0]; y = e.clientY - keo[1]; ve(); } };
    khung.onpointerup = () => (keo = null);
    khung.onwheel = (e) => { e.preventDefault(); z.value = Math.min(4, Math.max(1, s * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); z.oninput(); };
    $("[data-d]", md).onclick = () => { md.remove(); URL.revokeObjectURL(url); };
    $("[data-ok]", md).onclick = async () => {
      const sc = s0 * s;
      // ảnh xuất: rộng gấp đôi khung hiển thị (nét trên màn hình đẹp), tối đa 2000px, không phóng quá ảnh gốc
      const ow = Math.round(Math.min(2000, rongKhung * 2, (W / sc)));
      const oh = Math.round(ow / ti);
      const cv = el("canvas"); cv.width = ow; cv.height = oh;
      const c = cv.getContext("2d"); c.imageSmoothingQuality = "high";
      c.drawImage(im, -x / sc, -y / sc, W / sc, H / sc, 0, 0, ow, oh);
      let du = cv.toDataURL("image/webp", 0.84);
      if (!du.startsWith("data:image/webp")) du = cv.toDataURL("image/jpeg", 0.86);
      nhap.anh[k] = du; nhap.ten[k] = `${tenTrang}: ảnh ${ow}×${oh}`;
      datAnh(k, du); capNhat();
      md.remove(); URL.revokeObjectURL(url);
      if (ow < rongKhung) thongBao(`Ảnh hơi nhỏ so với khung (${ow}px < ${rongKhung}px), có thể bị mờ. Nên dùng ảnh gốc to hơn hoặc phóng to ít hơn.`, 8000);
    };
  }

  // ---------- hộp thoại ----------
  function hop(html, rongHop) {
    const md = el("div", { class: "sua-md" }, `<div class="hop${rongHop ? " rong" : ""}"><button class="x" aria-label="Đóng">×</button>${html}</div>`);
    $(".x", md).onclick = () => md.remove();
    document.body.appendChild(md); return md;
  }

  // ---------- nút thanh công cụ ----------
  bar.addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    ketThuc();
    ({ ds: hopDaSua, sp: hopLinkSp, dt: hopDienThoai, luu: luuLenWeb, thoat })[b.dataset.l]?.();
  });
  function thoat() {
    if (dem() && !confirm("Bản nháp chưa lưu lên web vẫn được giữ trong trình duyệt này. Thoát chế độ sửa?")) return;
    const u = new URL(location.href); u.searchParams.delete("admin"); location.href = u.href;
  }
  function hopDaSua() {
    const ks = [...Object.keys(nhap.chu), ...Object.keys(nhap.anh), ...Object.keys(nhap.sp).map((id) => "sp:" + id)];
    const md = hop(`<h3>Chỗ đã sửa (chưa lưu)</h3><p>${ks.length ? "Bấm Bỏ để trả lại nội dung cũ." : "Chưa sửa chỗ nào."}</p>
      <ul class="sua-ls">${ks.map((k) => `<li><span>${(k.startsWith("sp:") ? "Link: " + (nhap.sp[k.slice(3)].ten || k.slice(3)) : nhap.ten[k] || k).replace(/</g, "&lt;")}</span><button data-bo="${k}">Bỏ</button></li>`).join("")}</ul>
      <div class="nut">${ks.length ? '<button data-tat>Bỏ tất cả</button>' : ""}<button class="chinh" data-xong>Xong</button></div>`);
    const bo = (k) => {
      if (k.startsWith("sp:")) delete nhap.sp[k.slice(3)];
      else if (k in nhap.chu) { delete nhap.chu[k]; $$(`[data-k="${k}"]`).forEach((e) => { e.innerHTML = goc.chu[k] ?? e.innerHTML; e.classList.remove("sua-da"); }); }
      else { delete nhap.anh[k]; if (goc.anh[k]) $$(`img[data-ka="${k}"]`).forEach((e) => (e.src = goc.anh[k])); }
      delete nhap.ten[k];
    };
    md.addEventListener("click", (e) => {
      const b = e.target.closest("[data-bo]"); if (b) { bo(b.dataset.bo); b.closest("li").remove(); capNhat(); }
      if (e.target.closest("[data-tat]") && confirm("Bỏ toàn bộ chỗ đã sửa chưa lưu?")) { ks.forEach(bo); capNhat(); md.remove(); }
      if (e.target.closest("[data-xong]")) md.remove();
    });
  }
  async function hopLinkSp() {
    const md = hop(`<h3>Giá &amp; link từng sản phẩm</h3><p>Giá sửa ở đây sẽ đổi đồng bộ ở mọi nơi (thẻ sản phẩm, trang chi tiết, thanh mua điện thoại) sau khi lưu 1–2 phút. Link để trống thì nút Mua dẫn về gian hàng chung. Sản phẩm chưa có VAT đặt qua Zalo/Fanpage, không cần link.</p>
      <div class="dong dau"><b>Sản phẩm</b><span>Giá mở bán</span><span>Giá niêm yết</span><span>Link TikTok Shop</span><span>Link Shopee</span><span>Link Kigora</span></div><div class="sua-ds">Đang tải…</div>
      <div class="nut"><button class="chinh" data-xong>Xong</button></div>`, true);
    let ds = [];
    try { ds = await (await fetch(BASE + "/sua/sp.json", { cache: "no-store" })).json(); } catch { $(".sua-ds", md).textContent = "Không tải được danh sách sản phẩm."; return; }
    $(".sua-ds", md).innerHTML = ds.map((s) => {
      const n = nhap.sp[s.id] || {};
      const so = (x) => (x ? Number(x).toLocaleString("vi-VN") : "");
      return `<div class="dong" data-id="${s.id}"><b>${s.ten}</b>
        <input type="text" inputmode="numeric" data-kenh="moBan" placeholder="560.000" value="${so(n.moBan ?? s.moBan)}">
        <input type="text" inputmode="numeric" data-kenh="niemYet" placeholder="589.000" value="${so(n.niemYet ?? s.niemYet)}">
        <input type="url" data-kenh="tiktok" placeholder="Link TikTok Shop" value="${(n.tiktok ?? s.tiktok).replace(/"/g, "&quot;")}">
        <input type="url" data-kenh="shopee" placeholder="Link Shopee" value="${(n.shopee ?? s.shopee).replace(/"/g, "&quot;")}">
        <input type="url" data-kenh="kigora" placeholder="Link Kigora" value="${(n.kigora ?? s.kigora ?? "").replace(/"/g, "&quot;")}"></div>`;
    }).join("");
    md.addEventListener("change", (e) => {
      const i = e.target.closest("input"); if (!i) return;
      const d = i.closest(".dong"), s = ds.find((x) => x.id === d.dataset.id);
      const kenh = i.dataset.kenh, laGia = kenh === "moBan" || kenh === "niemYet";
      let v = i.value.trim();
      if (laGia) {
        const so = Number(v.replace(/[^\d]/g, ""));
        if (!so || so < 1000) { alert("Giá phải là số tiền, ví dụ 560.000"); i.value = s[kenh] ? Number(s[kenh]).toLocaleString("vi-VN") : ""; return; }
        v = so; i.value = so.toLocaleString("vi-VN");
      } else if (v && !/^https:\/\//.test(v)) { alert("Link phải bắt đầu bằng https://"); i.value = s[kenh]; return; }
      const n = (nhap.sp[s.id] ||= { ten: s.ten });
      n[kenh] = v;
      if (["tiktok", "shopee", "kigora", "moBan", "niemYet"].every((x) => (n[x] ?? s[x]) === s[x])) delete nhap.sp[s.id];
      capNhat();
    });
    $("[data-xong]", md).onclick = () => md.remove();
  }
  function hopDienThoai() {
    ghi(K_NHAP, nhap);
    const u = new URL(location.href); u.searchParams.set("admin", "xem");
    hop(`<h3>Xem trên điện thoại</h3><p>Bản nháp hiện tại trên màn hình điện thoại (chỉ xem).</p><iframe class="sua-dt" src="${u.href}"></iframe>`, true);
  }

  // ---------- mật khẩu → chìa khóa GitHub ----------
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function moKhoa(mk) {
    const r = await fetch(API + "/contents/public/sua/khoa.json?ref=main", { headers: { Accept: "application/vnd.github.raw+json" }, cache: "no-store" });
    if (r.status === 404) throw new Error("Chưa cài đặt mật khẩu. Người quản lý mở trang: " + location.origin + BASE + "/admin/cai-dat");
    if (!r.ok) throw new Error("Không đọc được khóa (" + r.status + ")");
    const k = await r.json();
    const goc = await crypto.subtle.importKey("raw", new TextEncoder().encode(mk), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(k.salt), iterations: k.vong, hash: "SHA-256" }, goc, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(k.iv) }, key, b64(k.data))); }
    catch { throw new Error("Sai mật khẩu."); }
  }
  function layToken() {
    // chỉ giữ trong tab đang mở (đóng tab là mất), không lưu lại trên máy
    try { localStorage.removeItem(K_TOKEN); } catch {}
    const t = sessionStorage.getItem(K_TOKEN);
    if (t) return Promise.resolve(t);
    return new Promise((ok, huy) => {
      const md = hop(`<h3>Nhập mật khẩu sửa web</h3><p>Mật khẩu chung của team. Máy không lưu lại: đóng tab là phải nhập lại.</p>
        <label>Mật khẩu</label><input type="text" class="sua-mk" name="ma-sua-web" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-lpignore="true" data-1p-ignore data-bwignore data-form-type="other">
        <label style="font-weight:400;cursor:pointer"><input type="checkbox" data-hien> Hiện mật khẩu</label>
        <p class="loi" hidden></p><div class="nut"><button data-d>Hủy</button><button class="chinh" data-ok>Mở khóa</button></div>`);
      const i = $(".hop > input", md), loi = $(".loi", md);
      const thu = async () => {
        loi.hidden = true; $("[data-ok]", md).disabled = true;
        try {
          const t = await moKhoa(i.value);
          sessionStorage.setItem(K_TOKEN, t);
          md.remove(); ok(t);
        } catch (e) { loi.textContent = e.message; loi.hidden = false; $("[data-ok]", md).disabled = false; }
      };
      $("[data-hien]", md).onchange = (e) => { i.classList.toggle("sua-mk", !e.target.checked); i.focus(); };
      $("[data-ok]", md).onclick = thu; i.onkeydown = (e) => { if (e.key === "Enter") thu(); };
      $("[data-d]", md).onclick = () => { md.remove(); huy(new Error("huy")); };
      $(".x", md).onclick = $("[data-d]", md).onclick;
      setTimeout(() => i.focus(), 50);
    });
  }

  // ---------- lưu lên GitHub (1 lần commit) ----------
  async function gh(token, p, opt = {}) {
    const r = await fetch(API + p, { ...opt, headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "Content-Type": "application/json", ...(opt.headers || {}) }, cache: "no-store" });
    if (r.status === 401) { sessionStorage.removeItem(K_TOKEN); throw new Error("Chìa khóa GitHub hết hạn hoặc bị thu hồi. Báo người quản lý tạo chìa khóa mới ở trang cài đặt."); }
    if (!r.ok) throw Object.assign(new Error("GitHub báo lỗi " + r.status + ": " + (await r.text()).slice(0, 160)), { status: r.status });
    return r.status === 204 ? null : r.json();
  }
  const bamNgan = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(s)))].slice(0, 6).map((b) => b.toString(16).padStart(2, "0")).join("");

  async function luuLenWeb() {
    if (!dem()) return;
    let token;
    try { token = await layToken(); } catch (e) { if (e.message !== "huy") alert(e.message); return; }
    const md = hop(`<h3>Đang lưu lên web…</h3><p class="tt">Đang chuẩn bị</p>`);
    const buoc = (t) => ($(".tt", md).textContent = t);
    try {
      for (let lan = 0; lan < 3; lan++) {
        buoc("Đọc bản mới nhất trên GitHub");
        const ref = await gh(token, "/git/ref/heads/main");
        const cm = await gh(token, "/git/commits/" + ref.object.sha);
        let hienTai = { ver: 0, chu: {}, anh: {}, sp: {} };
        try { hienTai = await gh(token, "/contents/src/data/sua.json?ref=" + ref.object.sha, { headers: { Accept: "application/vnd.github.raw+json" } }); } catch (e) { if (e.status !== 404) throw e; }
        const tree = [];
        const anhMoi = {};
        let i = 0;
        for (const [k, du] of Object.entries(nhap.anh)) {
          buoc(`Tải ảnh lên (${++i}/${Object.keys(nhap.anh).length})`);
          const [dau, data] = du.split(",");
          const duoi = dau.includes("webp") ? "webp" : "jpg";
          const p = `img/sua/${k}-${await bamNgan(data)}.${duoi}`;
          const bl = await gh(token, "/git/blobs", { method: "POST", body: JSON.stringify({ content: data, encoding: "base64" }) });
          tree.push({ path: "public/" + p, mode: "100644", type: "blob", sha: bl.sha });
          anhMoi[k] = "/" + p;
        }
        const ver = Date.now();
        const moi = { ver, chu: { ...hienTai.chu, ...nhap.chu }, anh: { ...hienTai.anh, ...anhMoi }, sp: { ...(hienTai.sp || {}) } };
        for (const [id, v] of Object.entries(nhap.sp)) { const { ten, ...truong } = v; moi.sp[id] = { ...(moi.sp[id] || {}), ...truong }; }
        const bl = await gh(token, "/git/blobs", { method: "POST", body: JSON.stringify({ content: JSON.stringify(moi, null, 2) + "\n", encoding: "utf-8" }) });
        tree.push({ path: "src/data/sua.json", mode: "100644", type: "blob", sha: bl.sha });
        buoc("Ghi lên GitHub");
        const t = await gh(token, "/git/trees", { method: "POST", body: JSON.stringify({ base_tree: cm.tree.sha, tree }) });
        const c = await gh(token, "/git/commits", { method: "POST", body: JSON.stringify({ message: `Sửa nội dung trên web (${dem()} chỗ)`, tree: t.sha, parents: [ref.object.sha] }) });
        try { await gh(token, "/git/refs/heads/main", { method: "PATCH", body: JSON.stringify({ sha: c.sha }) }); }
        catch (e) { if (e.status === 422 && lan < 2) continue; throw e; } // người khác vừa lưu: đọc lại và thử lại
        // ảnh mới chưa có trên web cho tới khi dựng xong: giữ bản trong trình duyệt để vẫn hiện
        if (!ghi(K_LUU, { ver, chu: nhap.chu, anh: nhap.anh })) ghi(K_LUU, { ver, chu: nhap.chu, anh: {} });
        nhap = rong(); capNhat();
        $(".hop", md).innerHTML = `<h3>Đã lưu ✓</h3><p class="ok">Web sẽ cập nhật cho mọi người sau khoảng 1–2 phút.</p><p>Trong lúc chờ, trang này vẫn hiện nội dung bạn vừa sửa.</p><div class="nut"><button class="chinh" data-xong>Xong</button></div>`;
        $("[data-xong]", md).onclick = () => md.remove();
        return;
      }
    } catch (e) {
      $(".hop", md).innerHTML = `<h3>Chưa lưu được</h3><p class="loi">${e.message}</p><p>Bản nháp vẫn còn nguyên trong trình duyệt, bạn có thể thử lại.</p><div class="nut"><button class="chinh" data-xong>Đóng</button></div>`;
      $("[data-xong]", md).onclick = () => md.remove();
    }
  }
})();
