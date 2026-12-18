# Nhận form website về Google Sheet (miễn phí)

Form Đăng ký đại lý, Đăng ký KOC và Liên hệ gửi về một Google Sheet qua Google Apps Script. Không tốn phí, không cần máy chủ.

## Cách làm (khoảng 5 phút)

1. Tạo một Google Sheet mới, đặt tên ví dụ **Ninemila web - Form**.
2. Vào **Tiện ích mở rộng → Apps Script**, xóa hết code có sẵn, dán đoạn dưới vào rồi bấm Lưu.
3. Bấm **Triển khai → Tùy chọn triển khai mới → Loại: Ứng dụng web**.
   - Thực thi bằng: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
4. Bấm Triển khai, cấp quyền, rồi sao chép **URL ứng dụng web** (dạng `https://script.google.com/macros/s/.../exec`).
5. Dán URL đó vào `src/data/site.json`, trường `"formUrl"`.

Mỗi loại form (Đại lý, KOC, Liên hệ) sẽ tự tạo một trang tính riêng trong Sheet.

```javascript
function doPost(e) {
  var p = e.parameter;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ten = p.loai || "Khác";
  var sh = ss.getSheetByName(ten) || ss.insertSheet(ten);
  var keys = Object.keys(p).filter(function (k) { return k !== "loai"; });
  if (sh.getLastRow() === 0) sh.appendRow(["Thời gian"].concat(keys));
  var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  keys.forEach(function (k) { if (head.indexOf(k) < 0) { head.push(k); sh.getRange(1, head.length).setValue(k); } });
  var row = head.map(function (h) { return h === "Thời gian" ? new Date() : (p[h] || ""); });
  sh.appendRow(row);
  return ContentService.createTextOutput("ok");
}
```
