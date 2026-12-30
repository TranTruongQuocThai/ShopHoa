# Dalat Flowers: web bán hoa

Khách chọn hoa, điền nơi giao, web soạn sẵn đơn để gửi qua Zalo. Shop sửa hoa và giá tại `/admin`.

## Chạy trên máy (cần Node 24 trở lên)

```bash
npm install
npm run seed           # nạp 28 mẫu tạm, chỉ chạy khi chưa có mẫu nào
npm run set-password   # đặt mật khẩu quản trị
npm run dev            # mở http://localhost:3000
```

## Đổi mật khẩu quản trị

Chạy `npm run set-password`, nhập mật khẩu mới rồi khởi động lại web. Mọi máy đang đăng nhập sẽ bị đăng xuất.

## Sao lưu

Toàn bộ hoa, giá, ảnh và thông tin shop nằm trong thư mục `data/`. Dừng web rồi chép cả thư mục này ra nơi khác. Khôi phục bằng cách chép ngược lại.

## Đưa lên mạng

- Cần VPS hoặc hosting Node.js có ổ đĩa lưu bền. Hosting chỉ chạy web tĩnh hoặc tự xóa ổ đĩa sẽ làm mất dữ liệu.
- Sửa `SITE_URL` trong `.env.local` thành tên miền thật, chạy `npm run build` rồi `npm start`.
- Đặt web sau Nginx hoặc Caddy có HTTPS, và cho proxy gửi `X-Forwarded-Proto` cùng `X-Forwarded-For`. Cho phép tải lên ít nhất 10 MB.
- Đặt `DATA_DIR` nếu muốn lưu dữ liệu ở thư mục khác.

## Kiểm tra

`npm test`, `npm run typecheck`, `npm run build`
