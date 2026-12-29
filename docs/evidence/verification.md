# Bảng kiểm bản 0.2

Link chạy: Chưa deploy lên mạng (môi trường chưa cấu hình/đăng nhập dịch vụ cloud hosting; chạy local tại `http://localhost:5191`)
Commit gắn tag v0.2: xem `git rev-parse v0.2` sau khi hoàn tất commit phát hành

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

| Tiêu chí | Ở máy | Trên mạng |
|---|---|---|
| 1. Đổi giờ lịch hợp lệ thành công | Chưa kiểm & chụp ảnh được trên trình duyệt (bị chặn bởi `DevToolsActivePort` — Chrome remote debugging chưa bật) | Chưa có bản trên mạng |
| 2. Từ chối đổi giờ lịch đã hủy / đã bắt đầu | Chưa kiểm & chụp ảnh được trên trình duyệt (bị chặn bởi `DevToolsActivePort`) | Chưa có bản trên mạng |
| 3. Từ chối đổi giờ khi trùng khung giờ / giờ không hợp lệ | Chưa kiểm & chụp ảnh được trên trình duyệt (bị chặn bởi `DevToolsActivePort`) | Chưa có bản trên mạng |
| 4. Hủy thao tác đổi giờ (`Quay lại`) & dữ liệu cũ | Chưa kiểm & chụp ảnh được trên trình duyệt (bị chặn bởi `DevToolsActivePort`) | Chưa có bản trên mạng |

## Dữ liệu từ bản 0.1
- Đã chạy bản 0.1, khởi tạo `server/data.db` với dữ liệu seed (`Họp nhóm tuần`, `Demo cho khách`, `Phỏng vấn`) và tạo thêm bản ghi mẫu `Họp giữ dữ liệu v0.1` (`2027-01-15`, `10:00–11:00`, `Phòng Trúc`).
- Bản 0.2 giữ nguyên schema và file `server/data.db`, không xóa hay ghi đè dữ liệu cũ.

## Cách quay lại bản 0.1
```bash
git checkout v0.1
npm install
npm run build
npm start
```
