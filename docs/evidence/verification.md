# Bảng kiểm bản 0.2

Link chạy: Chưa deploy lên mạng (môi trường chưa cấu hình/đăng nhập dịch vụ cloud hosting; chạy local tại `http://localhost:5191`)
Commit gắn tag v0.2: xem `git rev-parse v0.2`

## Đỏ rồi xanh

| Task | Test trượt lúc đỏ (tên, lý do) | Kết quả lúc xanh | `git diff` tệp test trống? |
|---|---|---|---|
| Task 1 (`red-1.txt` / `green-1.txt`) | 4 test mới đều trượt với `404` vì endpoint `PATCH /api/bookings/:id/reschedule` chưa tồn tại: `đổi giờ lịch hợp lệ cập nhật ngày giờ và giải phóng khung giờ cũ`, `đổi giờ trùng lên chính khoảng giờ cũ của bản thân vẫn hợp lệ`, `từ chối đổi giờ sang khung giờ đã có người khác đặt`, `từ chối đổi giờ khi dữ liệu không hợp lệ hoặc lịch không tồn tại` | 12/12 test qua (`green-1.txt`) | Trống (`git diff tests/` không có thay đổi) |
| Task 2 (`red-2.txt` / `green-2.txt`) | 2 test mới đều trượt (`200 !== 409`) vì chưa có quy tắc từ chối: `từ chối đổi giờ lịch đã hủy`, `từ chối đổi giờ lịch đã bắt đầu hoặc trong quá khứ` | 14/14 test qua (`green-2.txt`) | Trống (`git diff tests/` không có thay đổi) |

## Thử bỏ quy tắc

| Quy tắc tạm bỏ | Test nào trượt | Đã khôi phục? |
|---|---|---|
| Bỏ kiểm tra `existing.status === 'cancelled'` trong `PATCH /api/bookings/:id/reschedule` (`docs/evidence/mutation-check.txt`) | `từ chối đổi giờ lịch đã hủy` (13 pass, 1 fail) | Đã khôi phục bằng `git restore server/index.js`; chạy lại `npm test` đạt 14/14 pass |

## Thử trên trình duyệt

| Tiêu chí | Ở máy (`http://localhost:5191`) | Trên mạng |
|---|---|---|
| 1. Đổi giờ lịch hợp lệ thành công | Đạt — Đổi lịch từ `10:00–11:00` sang `14:00–15:00` ngày `15/01/2027`, tải lại trang vẫn giữ nguyên (`browser-04-reschedule-persisted.png`); sang `Phòng họp` lọc `15/01/2027` thấy `Phòng Trúc` hiện `14:00–15:00 đã đặt`, khung `10:00–11:00` đã trống (`browser-05-rooms-slot-updated.png`) | Chưa deploy lên mạng |
| 2. Từ chối đổi giờ lịch đã hủy / đã bắt đầu | Đạt — Bấm `Đổi giờ` trên `Họp nhóm tuần` (`14/12/2026`), bấm `Lưu giờ mới` hiện lỗi `Không thể đổi giờ lịch đã bắt đầu` (`browser-02-reject-started.png`); thẻ `Đã hủy` (`Lịch B`) không hiện nút `Đổi giờ` (`browser-06-cancelled-no-reschedule.png`) | Chưa deploy lên mạng |
| 3. Từ chối đổi giờ khi trùng khung giờ / giờ không hợp lệ | Đạt — Tạo `Lịch A` (`09:00–10:00`) và `Lịch B` (`11:00–12:00`) ở `Phòng Sen` ngày `20/01/2027`, đổi `Lịch B` sang `09:30–10:30` hiện lỗi `Phòng đã có người đặt trong giờ này` (`browser-03-reject-conflict.png`) | Chưa deploy lên mạng |
| 4. Hủy thao tác đổi giờ (`Quay lại`) & dữ liệu cũ | Đạt — Đổi giờ thử rồi bấm `Quay lại` giữ nguyên `10:00–11:00`; dữ liệu `v0.1` (`Họp nhóm tuần`, `Demo cho khách`, lịch mẫu ngày `15/01/2027`) còn nguyên trên `Lịch của tôi` (`browser-01-v01-data.png`) | Chưa deploy lên mạng |

## Ảnh chụp minh chứng
- `docs/evidence/browser-01-v01-data.png`
- `docs/evidence/browser-02-reject-started.png`
- `docs/evidence/browser-03-reject-conflict.png`
- `docs/evidence/browser-04-reschedule-persisted.png`
- `docs/evidence/browser-05-rooms-slot-updated.png`
- `docs/evidence/browser-06-cancelled-no-reschedule.png`

## Dữ liệu từ bản 0.1
- Đã chạy bản 0.1, khởi tạo `server/data.db` với dữ liệu seed (`Họp nhóm tuần`, `Demo cho khách`, `Phỏng vấn`) và tạo thêm bản ghi mẫu ngày `2027-01-15` (`10:00–11:00`, `Phòng Trúc`). *(Lưu ý: khi thêm bản ghi từ PowerShell tiếng Việt có dấu bị chuyển thành `H?p gi? d? li?u v0.1`, dữ liệu ngày/giờ/phòng vẫn giữ nguyên qua bản 0.2 và thao tác đổi giờ bình thường.)*

## Cách quay lại bản 0.1
```bash
git checkout v0.1
npm install
npm run build
npm start
```
