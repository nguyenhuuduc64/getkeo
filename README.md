# Lenkeo

Bản chuyển đổi độc lập của ứng dụng Lenkeo: React + Vite ở client, Node.js + Express ở server, PostgreSQL + Prisma lưu dữ liệu, JWT xác thực và Socket.IO cho cập nhật trực tiếp. Dự án không phụ thuộc AWS và hiện chưa gửi email.

Giao diện dashboard, lịch, chat và các modal được sao chép từ dự án hiện tại; không thay đổi layout hay styling của các màn hình đó. Phần xác thực được thay bằng đăng nhập/đăng ký trên Express, không có bước OTP/email.

## Yêu cầu

- Node.js 20.19+ hoặc 22.12+
- npm
- Docker Desktop để chạy PostgreSQL cục bộ (hoặc một PostgreSQL tương thích)

## Chạy lần đầu

Từ thư mục dự án:

```powershell
docker compose up -d postgres
npm install
Copy-Item server\.env.example server\.env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
npm run db:generate --workspace server
npm run db:push --workspace server
```

Sao chép chuỗi được tạo vào `JWT_SECRET` trong `server/.env`. Server sẽ không khởi động nếu thiếu secret an toàn hoặc `DATABASE_URL`. Không dùng secret mẫu hay chia sẻ secret này.

Mở hai terminal:

```powershell
npm run dev
```

```powershell
npm run dev:client
```

Frontend: http://localhost:5173  
API health check: http://localhost:4000/api/health

## Các luồng đã chuyển

- Đăng ký/đăng nhập bằng email và mật khẩu (hash bcrypt, token JWT)
- Tạo nhóm, tham gia nhóm bằng mã 6 số, rời/xóa nhóm và chuyển quyền owner
- Thành viên và khung giờ rảnh; tính các khoảng thời gian giao nhau theo giờ Việt Nam
- Chat nhóm và cập nhật lịch qua Socket.IO; chỉ thành viên nhóm được phép vào kênh
- Xóa tài khoản và dọn dữ liệu liên quan

## Cấu hình

- `server\.env`: `DATABASE_URL`, `JWT_SECRET`, `PORT`, `CLIENT_ORIGIN`
- `client\.env`: `VITE_API_URL`, `VITE_SOCKET_URL` (không cần thiết cho cấu hình local mặc định)

`npm run db:push --workspace server` đồng bộ schema Prisma vào database phát triển. Production dùng migration đã kiểm tra với `npm run db:deploy --workspace server`; cần cấu hình database backup, HTTPS, secrets và giới hạn request.

## UI/UX skills trong VS Code

Các skill UI/UX được cài trong `.github\skills` để Copilot nhận diện trong workspace này. Copilot có thể tự dùng skill theo yêu cầu hoặc gọi thủ công bằng lệnh như `/ui-ux-pro-max`, `/ui-styling`, `/design-system`, `/brand`, `/banner-design`, `/slides` và `/design`. Nội dung gốc nằm trong `ui-ux-pro-max-skill`.

## Cấu trúc backend

- `server/src/config`: tải và kiểm tra biến môi trường
- `server/src/routes`: định tuyến và xử lý endpoint xác thực/nhóm
- `server/src/middleware`: xác thực JWT và xử lý lỗi HTTP
- `server/src/services`: nghiệp vụ dùng chung như mật khẩu và token
- `server/src/sockets`: xác thực Socket.IO và tham gia kênh nhóm
- `server/src/db`: Prisma Client; định nghĩa model nằm trong `server/prisma/schema.prisma`

## Giới hạn di chuyển dữ liệu

Bản mới dùng database độc lập; dữ liệu AWS hiện tại không được tự động import. Mật khẩu Cognito không thể chuyển trực tiếp — người dùng cần tạo tài khoản mới. Không xóa hoặc dừng AWS cho đến khi dữ liệu cần giữ đã được xuất và bản mới được kiểm thử.
