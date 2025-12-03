# Hướng dẫn Deploy Socket Server (Signaling Server)

Hiện tại, **Vercel không hỗ trợ** chạy Socket.io server (vì Vercel là nền tảng Serverless, không hỗ trợ kết nối WebSocket lâu dài).

Bạn cần deploy file `src/server/socket-server.js` lên một nền tảng khác hỗ trợ Node.js server như **Render**, **Railway**, hoặc **Heroku**.

Dưới đây là hướng dẫn deploy miễn phí lên **Render.com**:

## Bước 1: Chuẩn bị Code

1. Tạo một file `package.json` riêng cho socket server (nếu muốn tách riêng) hoặc sử dụng repo hiện tại.
2. Đảm bảo file `src/server/socket-server.js` lắng nghe port từ biến môi trường:
   ```javascript
   const PORT = process.env.PORT || 3001;
   httpServer.listen(PORT, ...);
   ```
   *(Code hiện tại đã đúng)*.

## Bước 2: Deploy lên Render (Miễn phí)

1. Đăng ký tài khoản tại [dashboard.render.com](https://dashboard.render.com/).
2. Chọn **New +** -> **Web Service**.
3. Kết nối với GitHub/GitLab repository của bạn (`ivy-spa-platform`).
4. Cấu hình như sau:
   - **Name:** `ivy-socket-server` (hoặc tên tùy ý)
   - **Root Directory:** `website-next` (Quan trọng: vì code nằm trong folder này)
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node src/server/socket-server.js`
   - **Plan:** Free

5. Bấm **Create Web Service**.

## Bước 3: Cập nhật Vercel

Sau khi deploy xong trên Render, bạn sẽ nhận được một URL (ví dụ: `https://ivy-socket-server.onrender.com`).

1. Quay lại **Vercel Dashboard** -> Project `ivy-spa-platform`.
2. Vào **Settings** -> **Environment Variables**.
3. Tìm biến `NEXT_PUBLIC_SOCKET_URL`.
4. Cập nhật giá trị thành URL mới từ Render (bỏ dấu `/` ở cuối nếu có).
   - Ví dụ: `https://ivy-socket-server.onrender.com`
5. **Redeploy** lại project trên Vercel để áp dụng biến môi trường mới.

## Lưu ý quan trọng

- **Render Free Tier:** Server sẽ "ngủ" sau 15 phút không hoạt động. Lần gọi đầu tiên sẽ mất khoảng 30-60 giây để khởi động lại. Nếu cần chạy 24/7, bạn nên nâng cấp gói trả phí hoặc dùng **Railway** / **Fly.io**.
