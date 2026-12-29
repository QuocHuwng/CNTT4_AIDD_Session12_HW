# Changelog

## [0.2.0] - 2026-12-29

### Added
- Tính năng **Đổi giờ lịch đã đặt** (`PATCH /api/bookings/:id/reschedule`) trên backend và hộp thoại **Đổi giờ lịch** trên màn hình `Lịch của tôi`.
- Quy tắc từ chối:
  - Không cho đổi giờ lịch đã hủy (`409`: `Không thể đổi giờ lịch đã hủy`).
  - Không cho đổi giờ lịch đã bắt đầu hoặc ở quá khứ (`409`: `Không thể đổi giờ lịch đã bắt đầu`).
  - Không cho đổi sang khung giờ trùng với lịch `Đã đặt` khác cùng phòng/cùng ngày (`409`: `Phòng đã có người đặt trong giờ này`).
  - Từ chối dữ liệu không hợp lệ (`400`) và lịch không tồn tại (`404`).
- Bộ test TDD `tests/reschedule-booking.test.js` (6 test mới, tổng 14/14 test pass) cùng bằng chứng đỏ/xanh và kiểm tra bỏ quy tắc trong `docs/evidence/`.
- Kế hoạch triển khai `docs/plans/reschedule-booking.md`, nhật ký giao việc `docs/delegation-log.md`, và hướng dẫn deploy `docs/deploy.md`.

## [0.1.0] - 2026-12-29

### Added
- Ứng dụng `Đặt phòng họp` bản khởi đầu (`starter-booking-app`): đặt phòng đơn, đặt lịch lặp hằng tuần, xem phòng họp theo ngày, xem `Lịch của tôi`, và hủy lịch.
