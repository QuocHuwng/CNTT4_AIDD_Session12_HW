# Kế hoạch triển khai: Đổi giờ lịch đã đặt (`reschedule-booking`)

## Lý do chọn tính năng
Ứng dụng `starter-booking-app` bản 0.1 đã có sẵn tính năng **Hủy lịch** (`PATCH /api/bookings/:id/cancel` và nút `Hủy lịch` trên `Lịch của tôi`). Theo yêu cầu đề bài (*nếu app đã có tính năng hủy lịch thì chọn việc cùng kiểu và ghi rõ lý do*), nhóm chọn tính năng **Đổi giờ lịch đã đặt** (`reschedule-booking`), cho phép người dùng (`Nam`) đổi ngày và khung giờ của một lịch `Đã đặt` chưa diễn ra, kèm các quy tắc từ chối chặt chẽ.

## Cách giữ dữ liệu bản 0.1
- Không xóa hoặc reset `server/data.db`, không thay đổi cấu trúc cột bắt buộc của bảng `bookings` hay `rooms`.
- Thao tác đổi giờ chỉ thực hiện `UPDATE bookings SET date = ?, start_time = ?, end_time = ? WHERE id = ?` trên đúng bản ghi hiện có, giữ nguyên `id`, `owner`, `room_id`, `title`, `status`, `series_id`.
- Dữ liệu mẫu tạo từ bản 0.1 (`Họp nhóm tuần`, `Demo cho khách`, `Phỏng vấn`, `Họp giữ dữ liệu v0.1`) vẫn còn nguyên và sử dụng được bình thường ở bản 0.2.

---

## Tiêu chí nghiệm thu (Acceptance Criteria)

1. **Đổi giờ lịch hợp lệ thành công:**
   - *Làm gì:* Tại màn `Lịch của tôi`, bấm `Đổi giờ` trên thẻ lịch `Đã đặt` chưa bắt đầu (ví dụ `Họp giữ dữ liệu v0.1`, `Phòng Trúc`, `15/01/2027 · 10:00–11:00`), đổi sang `15/01/2027`, từ `14:00` đến `15:00`, rồi bấm `Lưu giờ mới`.
   - *Thấy gì:* Thẻ lịch cập nhật thành `15/01/2027 · 14:00–15:00`, trạng thái vẫn là `Đã đặt`, không tạo thêm thẻ mới. Tải lại trang vẫn giữ giờ mới; sang `Phòng họp` lọc `15/01/2027` thấy `Phòng Trúc` hiển thị `14:00–15:00 đã đặt` và khung `10:00–11:00` đã trống.

2. **Từ chối đổi giờ lịch đã hủy hoặc lịch đã bắt đầu:**
   - *Làm gì:*
     - (a) Lịch có trạng thái `Đã hủy` không hiển thị nút `Đổi giờ`; nếu gọi `PATCH /api/bookings/:id/reschedule` cho lịch này thì bị từ chối.
     - (b) Lịch đã bắt đầu hoặc nằm trong quá khứ (ví dụ `14/12/2026 · 09:00–10:00` khi ngày hiện tại là `29/12/2026`), khi bấm `Đổi giờ` (hoặc gọi API `PATCH /api/bookings/:id/reschedule`), hệ thống từ chối.
   - *Thấy gì:* API trả `409` với thông báo `Không thể đổi giờ lịch đã hủy` hoặc `Không thể đổi giờ lịch đã bắt đầu`; trên trình duyệt hiện thông báo lỗi tiếng Việt rõ ràng và lịch giữ nguyên giờ/trạng thái cũ.

3. **Từ chối khi khung giờ mới bị trùng hoặc giờ không hợp lệ:**
   - *Làm gì:* Có sẵn lịch A (`Phòng Sen`, `20/01/2027`, `09:00–10:00`) và lịch B (`Phòng Sen`, `20/01/2027`, `11:00–12:00`). Bấm `Đổi giờ` trên lịch B và chọn `09:30–10:30` cùng ngày `20/01/2027` (trùng lịch A), hoặc chọn `11:00–10:00` (`Từ >= Đến`).
   - *Thấy gì:* Hệ thống từ chối (`409` `Phòng đã có người đặt trong giờ này` khi trùng lịch, hoặc `400` `Thông tin chưa hợp lệ` khi `Từ >= Đến`); lịch B giữ nguyên `11:00–12:00`. Đổi giờ trùng lên chính khoảng giờ cũ của bản thân (ví dụ `11:00–12:00` -> `11:30–12:30` khi không trùng ai khác) vẫn được phép.

4. **Hủy thao tác đổi giờ và giữ nguyên định dạng/dữ liệu cũ:**
   - *Làm gì:* Bấm `Đổi giờ` trên thẻ `Đã đặt`, thay đổi giá trị trong hộp thoại rồi bấm `Quay lại`. Kiểm tra lại các thẻ dữ liệu bản 0.1 trên `Lịch của tôi`.
   - *Thấy gì:* Hộp thoại đóng lại, lịch giữ nguyên ngày giờ ban đầu; toàn bộ ngày hiển thị đúng định dạng `DD/MM/YYYY`, giao diện dạng thẻ (không dùng `<table>`), nút chính màu `#b3121b`, dữ liệu bản 0.1 còn nguyên.

---

## Các task triển khai theo TDD

### Task 1: API `PATCH /api/bookings/:id/reschedule` — đổi giờ hợp lệ & kiểm tra trùng lịch
- **Phạm vi:** Thêm endpoint `PATCH /api/bookings/:id/reschedule` trong `server/index.js` nhận `{date, startTime, endTime}`, kiểm tra đầu vào hợp lệ (`YYYY-MM-DD`, `endTime > startTime`), kiểm tra tồn tại (`404`), kiểm tra trùng lịch với các lịch `booked` khác cùng phòng cùng ngày (`id != bookingId`, trả `409`), và cập nhật bản ghi trong SQLite.
- **Test cần viết (`tests/reschedule-booking.test.js`):**
  1. Đổi giờ lịch hợp lệ trả `200`, cập nhật `date`, `startTime`, `endTime`, giữ nguyên `id` và `status = 'booked'`, giải phóng khung giờ cũ trên `GET /api/rooms?date=...`.
  2. Đổi giờ trùng với chính khung giờ cũ của mình (khi không đụng lịch khác) vẫn thành công (`200`).
  3. Đổi giờ trùng với lịch `booked` khác cùng phòng trả `409`, giờ cũ giữ nguyên.
  4. Đổi giờ với `endTime <= startTime` hoặc ngày sai định dạng trả `400`; lịch không tồn tại trả `404`.
- **Cách kiểm trên trình duyệt (sau khi nối UI ở Task 3):** Đổi giờ một lịch trên `Lịch của tôi`, tải lại trang, kiểm tra `Phòng họp` thấy khung giờ cũ trống và khung giờ mới đã đặt.

### Task 2: Quy tắc từ chối lịch đã hủy và lịch đã bắt đầu
- **Phạm vi:** Bổ sung kiểm tra trạng thái và thời gian bắt đầu trong `PATCH /api/bookings/:id/reschedule` (`server/index.js`):
  - Nếu `existing.status === 'cancelled'` -> trả `409` (`Không thể đổi giờ lịch đã hủy`).
  - Nếu thời điểm bắt đầu của lịch (`existing.date` + `existing.startTime`) nhỏ hơn hoặc bằng thời điểm hiện tại (theo giờ hệ thống hoặc `process.env.NOW_ISO` nếu truyền trong test/cấu hình, mặc định `new Date()`) -> trả `409` (`Không thể đổi giờ lịch đã bắt đầu`).
- **Test cần viết (`tests/reschedule-booking.test.js`):**
  1. Đổi giờ lịch đã hủy trả `409` và giữ nguyên trạng thái `cancelled`.
  2. Đổi giờ lịch ở quá khứ / đã bắt đầu (ví dụ `2000-01-01` hoặc trước thời điểm hiện tại) trả `409` và giữ nguyên ngày giờ cũ.
- **Cách kiểm trên trình duyệt:** Kiểm tra thẻ `Đã hủy` không có nút `Đổi giờ`; thử đổi giờ một lịch quá khứ (`14/12/2026`) thấy báo lỗi từ chối bằng tiếng Việt.

### Task 3: Giao diện hộp thoại `Đổi giờ` trên màn hình `Lịch của tôi`
- **Phạm vi:** Cập nhật `src/MyBookingsView.jsx` (và `src/styles.css` nếu cần) thêm nút `Đổi giờ` cạnh `Hủy lịch` trên thẻ `Đã đặt`, mở hộp thoại `Đổi giờ lịch` dùng `DateField` (`DD/MM/YYYY`), input `Từ`/`Đến`, nút `Quay lại` và `Lưu giờ mới` (màu `#b3121b`), hiển thị lỗi từ API ngay trong hộp thoại nếu bị từ chối.
- **Test cần viết / kiểm tra:** Chạy `npm test` đảm bảo toàn bộ test API tiếp tục qua, chạy `npm run build` đảm bảo bundle frontend sạch không lỗi.
- **Cách kiểm trên trình duyệt:** Bấm thử từng tiêu chí 1–4 trên trình duyệt (đổi giờ thành công, từ chối trùng giờ, từ chối lịch đã bắt đầu, bấm `Quay lại`, kiểm tra thẻ `Đã hủy` không có nút `Đổi giờ`, kiểm tra dữ liệu bản 0.1).
