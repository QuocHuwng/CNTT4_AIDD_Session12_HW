# Đặt phòng họp (Meeting Room Booking)

- **Link bản chạy:** Chưa deploy lên mạng (xem `docs/deploy.md` và `docs/evidence/verification.md`). Chạy local tại `http://localhost:5191`.
- **Phiên bản hiện tại:** `v0.2`

## Tính năng chính
- Đặt phòng họp đơn lẻ hoặc lặp hằng tuần (`2–12` tuần) với kiểm tra trùng lịch.
- Xem danh sách `Phòng họp` theo ngày (`DD/MM/YYYY`) và khung giờ đã đặt.
- Quản lý `Lịch của tôi`: **Đổi giờ** (mới ở `v0.2`) và **Hủy lịch** với xác nhận tiếng Việt và các quy tắc từ chối.

## Chạy ở máy
```bash
npm install
npm test
npm run build
npm start
```
