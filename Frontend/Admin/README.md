# Cafena Admin

Ứng dụng quản trị dùng API NestJS của Cafena và yêu cầu tài khoản có vai trò Admin hoặc Staff.

## Chạy tại máy phát triển

1. Khởi động PostgreSQL và cấu hình kết nối theo `Backend/.env.example`. Docker Compose trong `Backend` ánh xạ PostgreSQL ra cổng `5433`.
2. Khởi động backend bằng `npm.cmd run start:dev` trong thư mục `Backend`. Cấu hình mẫu dùng cổng `4000`.
3. Trong `Frontend/Admin`, chạy `npm.cmd install` nếu chưa có dependencies rồi chạy `npm.cmd run dev`. Mặc định Admin mở tại `http://localhost:5174` và chuyển tiếp `/api` đến backend trên cổng `4000`.
4. Đăng nhập bằng tài khoản Admin hoặc Staff đã có trong cơ sở dữ liệu.

Dùng `CAFENA_BACKEND_URL` khi chạy Vite nếu backend dùng địa chỉ khác. Khi triển khai bản build, cấu hình reverse proxy cho `/api` hoặc đặt `VITE_API_URL` thành địa chỉ API đầy đủ, gồm đường dẫn `/api/v1`, trước khi build.

## Phạm vi tích hợp

Dashboard, đơn hàng, thanh toán và hoàn tiền, khuyến mãi, sản phẩm, danh mục, kho, khách hàng, đánh giá, nhân viên hiện có và hai màn hình kiểm thử AI dùng dữ liệu API. Nhập dữ liệu sản phẩm thực hiện từng dòng qua API tạo mới và báo lỗi theo dòng. Đánh giá AI dùng bộ tình huống mẫu và kết quả API, với lịch sử lần chạy lưu trong trạng thái của màn hình.

Các mục hóa đơn, bài viết, liên hệ, đặt bàn và nhật ký thao tác cần API nghiệp vụ tương ứng. Việc tạo nhân viên và chỉnh quyền riêng từng module cũng cần được hỗ trợ ở máy chủ.

