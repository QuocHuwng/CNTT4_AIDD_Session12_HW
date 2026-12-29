# Hướng dẫn Deploy (`docs/deploy.md`)

## Yêu cầu môi trường
- Node.js `>= 22.13.0` (sử dụng `node:sqlite` tích hợp sẵn).
- Không cần biến môi trường bí mật; tùy chọn:
  - `PORT`: cổng HTTP của server (mặc định `5191`).
  - `DB_PATH`: đường dẫn file SQLite (mặc định `server/data.db`).

## Các bước build và chạy
```bash
npm ci
npm test
npm run build
npm start
```

Server `node server/index.js` phục vụ cả API (`/api/*`) và frontend đã build trong `dist/`.

## Triển khai lên nền tảng cloud (ví dụ Render / Railway / Fly.io)
1. Kết nối repo GitHub `QuocHuwng/CNTT4_AIDD_Session12_HW`.
2. Cấu hình **Build Command**: `npm ci && npm run build`.
3. Cấu hình **Start Command**: `npm start`.
4. Nếu nền tảng dùng filesystem tạm thời, gắn persistent disk và trỏ `DB_PATH` vào thư mục persistent để giữ `data.db` qua các lần redeploy.
5. Kiểm tra endpoint `/api/health` trả về `{"ok":true}` sau khi deploy.
