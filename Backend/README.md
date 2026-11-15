# Cafena Coffee - Backend REST API (Node.js + NestJS + PostgreSQL + Prisma)

Hệ thống Backend quản lý và kinh doanh cà phê trực tuyến (lấy cảm hứng từ thương hiệu Cafena Coffee), được thiết kế chuẩn theo mô hình **MVC kết hợp Service & Repository Pattern**, đáp ứng đầy đủ yêu cầu nghiệp vụ của đề tài.

---

## ☕ 1. Cấu Trúc Thư Mục Chuẩn (MVC + Service + Repository)

Toàn bộ mã nguồn `src` được tổ chức phân tầng rõ ràng theo đúng yêu cầu:

```
Backend/src/
├── config/                  # Quản lý cấu hình hệ thống (port, database, jwt, ai service)
│   └── configuration.ts
├── models/                  # Định nghĩa các Data Model / Entity Interfaces
│   └── index.ts
├── controllers/             # Tầng tiếp nhận HTTP Request & định tuyến REST API
│   ├── product.controller.ts
│   ├── auth.controller.ts
│   ├── user.controller.ts
│   ├── category.controller.ts
│   ├── order.controller.ts
│   ├── inventory.controller.ts
│   ├── statistics.controller.ts
│   ├── ai-recommendation.controller.ts
│   ├── app.controller.ts
│   └── index.ts
├── services/                # Tầng nghiệp vụ (Business Logic)
│   ├── product.service.ts
│   ├── auth.service.ts
│   ├── user.service.ts
│   ├── category.service.ts
│   ├── order.service.ts
│   ├── inventory.service.ts
│   ├── statistics.service.ts
│   ├── ai-recommendation.service.ts
│   ├── app.service.ts
│   └── index.ts
├── repositories/            # Tầng truy xuất CSDL (Data Access Layer - Repository Pattern)
│   ├── prisma.service.ts
│   ├── product.repository.ts
│   ├── user.repository.ts
│   ├── category.repository.ts
│   ├── order.repository.ts
│   ├── inventory.repository.ts
│   └── index.ts
├── dto/                     # Data Transfer Objects & Validation (class-validator)
│   ├── pagination.dto.ts
│   ├── product.dto.ts
│   ├── auth.dto.ts
│   ├── user.dto.ts
│   ├── category.dto.ts
│   ├── order.dto.ts
│   ├── inventory.dto.ts
│   └── ai-recommendation.dto.ts
├── middlewares/             # Filters xử lý lỗi và Interceptor chuẩn hóa response
│   ├── http-exception.filter.ts
│   ├── transform.interceptor.ts
│   └── logger.middleware.ts
├── guards/                  # Bảo vệ route bằng JWT & phân quyền vai trò (RBAC)
│   ├── jwt-auth.guard.ts
│   ├── roles.guard.ts
│   ├── jwt.strategy.ts
│   ├── public.decorator.ts
│   ├── roles.decorator.ts
│   ├── current-user.decorator.ts
│   └── index.ts
├── utils/                   # Các tiện ích bổ trợ (Excel, XML, Phân trang)
│   ├── excel.util.ts
│   ├── xml.util.ts
│   └── pagination.util.ts
├── app.module.ts            # Root Module đăng ký toàn bộ Controller, Service, Repository
└── main.ts                  # Điểm khởi chạy (Swagger, CORS, Interceptor, Validation)
```

---

## 🔐 2. Chức Năng 1: Authentication & Authorization (Xác Thực & Phân Quyền)

Hệ thống cung cấp đầy đủ 12 yêu cầu xác thực và phân quyền RBAC:

| STT | Yêu cầu nghiệp vụ | Trạng thái | Endpoint RESTful API | Ghi chú |
| :---: | :--- | :---: | :--- | :--- |
| **1** | Đăng ký tài khoản khách hàng | ✅ Hoàn thành | `POST /api/v1/auth/register` | Tự động tạo giỏ hàng rỗng, gửi mã OTP & link xác minh email |
| **2** | Đăng nhập email & mật khẩu | ✅ Hoàn thành | `POST /api/v1/auth/login` | Trả về thông tin user + cặp `accessToken` & `refreshToken` |
| **3** | Đăng xuất | ✅ Hoàn thành | `POST /api/v1/auth/logout` | Vô hiệu hóa `hashedRefreshToken` trong CSDL |
| **4** | Xác thực JWT Access Token | ✅ Hoàn thành | `Bearer <accessToken>` | Sử dụng `JwtAuthGuard`, payload `sub`, `email`, `role` |
| **5** | Làm mới Access Token | ✅ Hoàn thành | `POST /api/v1/auth/refresh` | Cơ chế Refresh Token Rotation, so khớp mã băm trong DB |
| **6** | Quên mật khẩu | ✅ Hoàn thành | `POST /api/v1/auth/forgot-password` | Tạo OTP 6 số (15p) & secure link token gửi qua mail |
| **7** | Gửi OTP / Link qua Email | ✅ Hoàn thành | Tích hợp MailService | Gửi qua Nodemailer SMTP; ở Dev Mode in log trực tiếp ra Terminal |
| **8** | Đặt lại mật khẩu | ✅ Hoàn thành | `POST /api/v1/auth/reset-password`<br>`POST /api/v1/auth/reset-password-otp` | Hỗ trợ cả 2 cách: qua đường Link hoặc nhập trực tiếp mã OTP 6 số |
| **9** | Xác minh email | ✅ Hoàn thành | `POST /api/v1/auth/verify-email`<br>`POST /api/v1/auth/verify-email-otp`<br>`POST /api/v1/auth/resend-verification` | Kích hoạt `isEmailVerified = true` qua Link hoặc mã OTP |
| **10** | Kiểm tra trạng thái tài khoản | ✅ Hoàn thành | `GET /api/v1/auth/check-status`<br>`GET /api/v1/auth/profile` | Chặn đăng nhập & gọi API ngay lập tức nếu `isActive = false` |
| **11** | Phân quyền RBAC | ✅ Hoàn thành | Roles: `CUSTOMER`, `STAFF`, `ADMIN` | Sử dụng enum `Role` trong Prisma CSDL |
| **12** | Kiểm tra quyền truy cập API | ✅ Hoàn thành | `@Roles(...)` + `RolesGuard` | Chặn truy cập trái quyền (403 Forbidden) cho từng endpoint |

```bash
# Lệnh chạy kiểm thử tự động toàn bộ 12 mục chức năng Authentication:
npm run test:auth
```

---

## 👤 3. Chức Năng 2: User – Quản Lý Tài Khoản

Cung cấp đầy đủ các API quản lý tài khoản cá nhân, danh bạ địa chỉ giao hàng và theo dõi đơn hàng:

| STT | Yêu cầu nghiệp vụ | Trạng thái | Endpoint RESTful API | Ghi chú |
| :---: | :--- | :---: | :--- | :--- |
| **1** | Lấy thông tin tài khoản hiện tại | ✅ Hoàn thành | `GET /api/v1/users/profile` | Kèm danh sách địa chỉ đã lưu và số lượng đơn hàng |
| **2** | Cập nhật họ tên, email, số điện thoại | ✅ Hoàn thành | `PATCH /api/v1/users/profile` | Nếu đổi email mới: kiểm tra trùng lặp, chuyển `isEmailVerified=false` và tự động gửi mã OTP xác thực lại |
| **3** | Cập nhật ảnh đại diện (Avatar) | ✅ Hoàn thành | `PATCH /api/v1/users/profile/avatar` | Tải lên tệp ảnh (Multer, max 5MB, JPG/PNG/WEBP), tự động dọn dẹp file cũ |
| **4** | Thay đổi mật khẩu | ✅ Hoàn thành | `POST /api/v1/users/profile/change-password` | Kiểm tra mật khẩu cũ, hash mật khẩu mới và thu hồi Refresh Token cũ |
| **5** | Xem danh sách địa chỉ giao hàng | ✅ Hoàn thành | `GET /api/v1/users/addresses` | Tự động sắp xếp địa chỉ mặc định lên đầu |
| **6** | Thêm địa chỉ giao hàng mới | ✅ Hoàn thành | `POST /api/v1/users/addresses` | Nếu là địa chỉ đầu tiên, tự động gán làm mặc định (`isDefault=true`) |
| **7** | Cập nhật địa chỉ giao hàng | ✅ Hoàn thành | `PATCH /api/v1/users/addresses/:id` | Cho phép sửa họ tên người nhận, SĐT, số nhà, phường/xã, quận/huyện |
| **8** | Xóa địa chỉ giao hàng | ✅ Hoàn thành | `DELETE /api/v1/users/addresses/:id` | Nếu xóa địa chỉ mặc định, tự động chuyển địa chỉ còn lại làm mặc định |
| **9** | Thiết lập địa chỉ mặc định | ✅ Hoàn thành | `PATCH /api/v1/users/addresses/:id/default` | Hủy mặc định của các địa chỉ cũ và gán địa chỉ này làm mặc định |
| **10** | Xem lịch sử mua hàng của bản thân | ✅ Hoàn thành | `GET /api/v1/users/orders` | Hỗ trợ phân trang (`page`, `limit`) và bộ lọc theo trạng thái (`status`) |
| **11** | Xem chi tiết đơn hàng của bản thân | ✅ Hoàn thành | `GET /api/v1/users/orders/:id` | Kiểm tra quyền sở hữu đơn hàng (chỉ xem được đơn của chính mình) |

```bash
# Lệnh chạy kiểm thử tự động toàn bộ chức năng User:
npm run test:user
```

---

## ☕ 4. Chức Năng 3: Product – Quản Lý và Hiển Thị Sản Phẩm

Thực thể **Product**: `ProductID`, `ProductName`, `slug`, `PathImage`, `images`, `ProductType`, `Quantity`, `Unit`, `Price`, `Description`, `isActive`, `roastLevel`, `flavorNotes`, `origin`, `isFeatured`, `CreateDate`, `UpdateDate`.

| STT | Yêu cầu nghiệp vụ | Trạng thái | Endpoint RESTful API | Ghi chú |
| :---: | :--- | :---: | :--- | :--- |
| **1** | Lấy danh sách sản phẩm | ✅ Hoàn thành | `GET /api/v1/products` | Mặc định phân trang 10–15 sản phẩm mỗi trang |
| **2** | Lấy chi tiết theo ID hoặc Slug | ✅ Hoàn thành | `GET /api/v1/products/:idOrSlug` | Tự động nhận diện cả ProductID (`CF-0001`) và Slug SEO (`arabica-cau-dat`) |
| **3** | Tìm kiếm sản phẩm | ✅ Hoàn thành | `GET /api/v1/products?search=...` | Tìm kiếm không dấu / không phân biệt hoa thường theo tên, mã, mô tả |
| **4** | Lọc theo danh mục | ✅ Hoàn thành | `GET /api/v1/products?categoryId=...`<br>`GET /api/v1/products?categorySlug=...` | Lọc theo ID hoặc Slug đường dẫn danh mục |
| **5** | Lọc theo loại sản phẩm | ✅ Hoàn thành | `GET /api/v1/products?productType=...` | Hạt rang mộc, Bột pha phin, Cà phê ủ lạnh, Dụng cụ pha chế... |
| **6** | Lọc theo khoảng giá | ✅ Hoàn thành | `GET /api/v1/products?minPrice=...&maxPrice=...` | Lọc giá linh hoạt từ min đến max |
| **7** | Lọc sản phẩm còn hàng | ✅ Hoàn thành | `GET /api/v1/products?inStockOnly=true` | Loại bỏ các sản phẩm đã hết hàng trong kho (`Quantity > 0`) |
| **8** | Sắp xếp theo giá tăng/giảm | ✅ Hoàn thành | `GET /api/v1/products?sortBy=price_asc`<br>`GET /api/v1/products?sortBy=price_desc` | Hoặc dùng `sortBy=Price&sortOrder=asc/desc` |
| **9** | Sắp xếp theo ngày tạo | ✅ Hoàn thành | `GET /api/v1/products?sortBy=newest`<br>`GET /api/v1/products?sortBy=oldest` | Mới nhất trước hoặc cũ nhất trước |
| **10** | Sắp xếp theo bán chạy | ✅ Hoàn thành | `GET /api/v1/products?sortBy=best_seller` | Sắp xếp theo số lượng bán ra thực tế từ các đơn hàng |
| **11** | Phân trang sản phẩm | ✅ Hoàn thành | `GET /api/v1/products?page=1&limit=10` | Trả về metadata chuẩn: `page`, `limit`, `totalItems`, `totalPages`, `hasNextPage`, `hasPrevPage` |
| **12** | Lấy sản phẩm mới nhất | ✅ Hoàn thành | `GET /api/v1/products/collection/newest?limit=8` | Phục vụ hiển thị mục "Sản phẩm mới về" ở trang chủ |
| **13** | Lấy sản phẩm nổi bật | ✅ Hoàn thành | `GET /api/v1/products/collection/featured?limit=8` | Phục vụ hiển thị mục "Sản phẩm đặc sắc" (`isFeatured = true`) |
| **14** | Lấy sản phẩm bán chạy nhất | ✅ Hoàn thành | `GET /api/v1/products/collection/best-sellers?limit=8` | Phục vụ hiển thị mục "Best Sellers" |
| **15** | Lấy sản phẩm liên quan | ✅ Hoàn thành | `GET /api/v1/products/:idOrSlug/related?limit=4` | Tự động đối sánh cùng Danh mục & Loại cà phê, loại trừ sản phẩm hiện tại |
| **16** | Lấy ảnh & thuộc tính chi tiết | ✅ Hoàn thành | Trong chi tiết sản phẩm | `images`, `PathImage`, `roastLevel`, `flavorNotes`, `origin`, `Unit` |
| **17** | Kiểm tra tình trạng kho & kinh doanh | ✅ Hoàn thành | `GET /api/v1/products/:idOrSlug/stock-status` | Trả về `stockStatus`: `IN_STOCK`, `LOW_STOCK`, `OUT_OF_STOCK` và cờ `canOrder` |
| **18** | Thêm mới sản phẩm | ✅ Hoàn thành | `POST /api/v1/products` | Tự động sinh mã `CF-xxxx` và sinh slug chuẩn SEO |
| **19** | Cập nhật sản phẩm | ✅ Hoàn thành | `PATCH /api/v1/products/:id` | Cập nhật thuộc tính và đồng bộ slug mới nếu đổi tên |
| **20** | Xóa sản phẩm đơn & hàng loạt | ✅ Hoàn thành | `DELETE /api/v1/products/:id`<br>`POST /api/v1/products/batch-delete` | Hỗ trợ xóa đơn bản ghi hoặc chọn nhiều bản ghi bằng checkbox |
| **21** | Nhân bản đơn & hàng loạt | ✅ Hoàn thành | `POST /api/v1/products/:id/duplicate`<br>`POST /api/v1/products/batch-duplicate` | Tự động tạo mã và slug mới cho bản sao |
| **22** | Xuất/Nhập dữ liệu | ✅ Hoàn thành | Excel (`.xlsx`), JSON, XML | Hỗ trợ cả 3 định dạng dữ liệu theo yêu cầu đề tài |

```bash
# Lệnh chạy kiểm thử tự động toàn bộ chức năng Product:
npm run test:product
```

---

## 🗂️ 5. Chức Năng 4: Category – Quản Lý Danh Mục

Mô hình **Category**: `id`, `name`, `slug`, `description`, `isActive`, `parentId`, `createdAt`, `updatedAt`. Hỗ trợ quan hệ phân cấp cây đa cấp (Cha -> Con) và chặn xóa an toàn.

| STT | Yêu cầu nghiệp vụ | Trạng thái | Endpoint RESTful API | Ghi chú |
| :---: | :--- | :---: | :--- | :--- |
| **1** | Lấy danh sách danh mục | ✅ Hoàn thành | `GET /api/v1/categories` | Hỗ trợ phân trang, tìm kiếm và lọc theo danh mục cha/con |
| **2** | Lấy chi tiết danh mục | ✅ Hoàn thành | `GET /api/v1/categories/:idOrSlug` | Tự động nhận diện cả UUID và Slug SEO (`ca-phe-arabica`) |
| **3** | Cấu trúc cây danh mục đa cấp | ✅ Hoàn thành | `GET /api/v1/categories/tree` | Trả về cây phân cấp lồng nhau (Cha -> Con) cho Menu Navbar |
| **4** | Lấy sản phẩm theo danh mục | ✅ Hoàn thành | `GET /api/v1/categories/:idOrSlug/products` | Tự động gom cả sản phẩm của danh mục con (`includeChildren=true`) |
| **5** | Tìm kiếm danh mục | ✅ Hoàn thành | `GET /api/v1/categories?search=...` | Quét theo tên, slug và mô tả danh mục |
| **6** | Phân trang danh mục | ✅ Hoàn thành | `GET /api/v1/categories?page=1&limit=10` | Trả về metadata phân trang chuẩn (`totalItems`, `totalPages`, v.v.) |
| **7** | Quản lý danh mục cha & con | ✅ Hoàn thành | `POST /api/v1/categories` (với `parentId`) | Chống vòng lặp phân cấp tổ tiên và tự chọn chính mình |
| **8** | Ẩn hoặc hiển thị danh mục | ✅ Hoàn thành | `PATCH /api/v1/categories/:id/status` | Bật/tắt cờ `isActive: true/false` mà không cần xóa danh mục |
| **9** | Cập nhật danh mục | ✅ Hoàn thành | `PATCH /api/v1/categories/:id` | Cập nhật tên, slug, mô tả, danh mục cha (Admin, Staff) |
| **10** | Chặn xóa an toàn | ✅ Hoàn thành | `DELETE /api/v1/categories/:id` | Chặn xóa (400 Bad Request) nếu đang có sản phẩm hoặc có danh mục con |

```bash
# Lệnh chạy kiểm thử tự động toàn bộ chức năng Category:
npm run test:category
```

---

## 🛒 6. Chức Năng 5: Cart – Quản Lý Giỏ Hàng

Mô hình **Cart** & **CartItem**: Tự động liên kết mỗi khách hàng với 1 giỏ hàng duy nhất (`1-to-1`). Mỗi sản phẩm trong giỏ được kiểm tra tính hợp lệ về giá bán, tình trạng kinh doanh và số lượng tồn kho thực tế.

| STT | Yêu cầu nghiệp vụ | Trạng thái | Endpoint RESTful API | Ghi chú |
| :---: | :--- | :---: | :--- | :--- |
| **1** | Tạo giỏ hàng cho khách hàng | ✅ Hoàn thành | `GET /api/v1/cart` | Tự động tạo giỏ hàng rỗng ngay khi khách hàng truy cập lần đầu |
| **2** | Lấy thông tin giỏ hàng | ✅ Hoàn thành | `GET /api/v1/cart` | Trả về danh sách sản phẩm, số lượng, thành tiền từng món, `stockStatus` và `isAvailable` |
| **3** | Thêm sản phẩm vào giỏ hàng | ✅ Hoàn thành | `POST /api/v1/cart` | Nhận `productId` và `quantity`. Tự động cộng dồn số lượng nếu sản phẩm đã có trong giỏ |
| **4** | Kiểm tra sản phẩm tồn tại | ✅ Hoàn thành | Trong `POST /api/v1/cart` | Chặn và trả về `404 Not Found` nếu mã sản phẩm không tồn tại |
| **5** | Kiểm tra số lượng tồn kho | ✅ Hoàn thành | Trong `POST` & `PATCH` | Chặn và trả về `400 Bad Request` nếu sản phẩm hết hàng hoặc số lượng yêu cầu vượt quá kho |
| **6** | Cập nhật số lượng sản phẩm | ✅ Hoàn thành | `PATCH /api/v1/cart/items/:id` | Nhận `quantity` mới. Tự động xóa món nếu `quantity <= 0` |
| **7** | Xóa một sản phẩm khỏi giỏ | ✅ Hoàn thành | `DELETE /api/v1/cart/items/:id` | Xóa món cụ thể theo `cartItemId` |
| **8** | Xóa toàn bộ giỏ hàng | ✅ Hoàn thành | `DELETE /api/v1/cart` | Dọn sạch tất cả sản phẩm trong giỏ hàng chỉ với 1 thao tác |
| **9** | Tính tổng số lượng sản phẩm | ✅ Hoàn thành | `totalItems` trong Cart | Tự động tính tổng số lượng của toàn bộ các mặt hàng trong giỏ |
| **10** | Tính tổng tiền giỏ hàng | ✅ Hoàn thành | `totalAmount` trong Cart | Tự động nhân đơn giá với số lượng của từng món và cộng dồn |
| **11** | Kiểm tra lại giá & kho trước khi đặt | ✅ Hoàn thành | `GET /api/v1/cart/validate` | Đối chiếu toàn bộ giỏ hàng với CSDL thực tế: cảnh báo nếu có món đổi giá, hết hàng, không đủ kho |

```bash
# Lệnh chạy kiểm thử tự động toàn bộ chức năng Cart:
npm run test:cart
```

---

## 📦 7. Chức Năng 6: Order – Quản Lý Đơn Hàng

Mô hình **Order**, **OrderItem** (lưu Snapshot sản phẩm bất biến), **OrderStatusHistory** (lưu vết chuyển đổi trạng thái) và **Voucher** (mã giảm giá trong PostgreSQL).

| STT | Yêu cầu nghiệp vụ | Trạng thái | Endpoint RESTful API | Ghi chú |
| :---: | :--- | :---: | :--- | :--- |
| **1** | Tạo đơn hàng từ giỏ hàng | ✅ Hoàn thành | `POST /api/v1/orders/checkout` | Thực thi trong `$transaction`: tạo đơn, trừ kho, cộng lượt voucher, xóa giỏ |
| **2** | Sinh mã đơn hàng tự động | ✅ Hoàn thành | `ORD-YYYYMMDD-XXXX` | Sinh mã duy nhất theo ngày đặt hàng |
| **3** | Kiểm tra thông tin người nhận | ✅ Hoàn thành | Trong Checkout | Kiểm tra tên, định dạng SĐT Việt Nam hợp lệ |
| **4** | Kiểm tra địa chỉ giao hàng | ✅ Hoàn thành | Hỗ trợ `addressId` / text | Tự động lấy từ sổ địa chỉ hoặc nhập trực tiếp |
| **5** | Kiểm tra tồn kho | ✅ Hoàn thành | Trong Checkout | Chặn đặt hàng nếu ngừng bán hoặc số lượng kho không đủ |
| **6** | Tính tiền sản phẩm (`subtotal`) | ✅ Hoàn thành | `POST /api/v1/orders/preview` & Checkout | Cộng dồn số lượng x đơn giá từng món |
| **7** | Tính phí vận chuyển (`shippingFee`) | ✅ Hoàn thành | Tự động tính | **Miễn phí (0đ) nếu đơn >= 299.000đ**, dưới 299k phí **30.000đ** |
| **8** | Áp dụng mã giảm giá (`voucherCode`) | ✅ Hoàn thành | `GET /api/v1/orders/vouchers`<br>`POST /api/v1/orders/preview` | Kiểm tra hạn dùng, giá tối thiểu, số lượt (`CAFENA20`, `FREESHIP`, `CAFENA50K`) |
| **9** | Tính tổng tiền thanh toán | ✅ Hoàn thành | `totalAmount` | `subtotal + shippingFee - discountAmount` |
| **10** | Lưu Snapshot sản phẩm khi đặt | ✅ Hoàn thành | Bảng `order_items` | Lưu bất biến `productName`, `productImage`, `unit`, `price` tại thời điểm mua |
| **11** | Lưu lịch sử thay đổi trạng thái | ✅ Hoàn thành | Bảng `order_status_history` | Tự động ghi nhận người đổi, thời gian, trạng thái, ghi chú |
| **12** | Danh sách đơn hàng của khách | ✅ Hoàn thành | `GET /api/v1/orders/my-orders` | Hỗ trợ phân trang (`page`, `limit`), tìm kiếm, lọc theo trạng thái |
| **13** | Xem chi tiết đơn hàng | ✅ Hoàn thành | `GET /api/v1/orders/my-orders/:idOrNumber` | Tìm linh hoạt bằng UUID hoặc Mã đơn (`ORD-...`), bảo vệ quyền sở hữu |
| **14** | Theo dõi trạng thái đơn hàng | ✅ Hoàn thành | `GET /api/v1/orders/my-orders/:idOrNumber/tracking` | Trả về Timeline lịch sử chuyển trạng thái đầy đủ |
| **15** | Hủy đơn hàng theo điều kiện | ✅ Hoàn thành | `POST /api/v1/orders/my-orders/:idOrNumber/cancel` | Khách chỉ được hủy khi ở `PENDING` hoặc `CONFIRMED`; chặn khi đã `SHIPPING` |
| **16** | Cập nhật tồn kho theo quy trình | ✅ Hoàn thành | Tự động + `PATCH /api/v1/orders/admin/:id/status` | **Trừ kho khi đặt** (`ORDER_DEDUCT`), **Hoàn kho khi hủy** (`ORDER_RESTORE`) |

```bash
# Lệnh chạy kiểm thử tự động toàn bộ chức năng Order:
npm run test:order

# Lệnh chạy kiểm thử tự động toàn bộ chức năng Payment:
npm run test:payment

# Chạy kiểm thử toàn bộ tất cả 7 chức năng cùng lúc:
npm run test:all
```

---

## 💳 8. Chức Năng 7: Payment – Thanh Toán & Hoàn Tiền

Mô hình **PaymentTransaction** (lịch sử giao dịch chi tiết, mã tham chiếu, phản hồi từ cổng) và **RefundRequest** (quy trình hoàn tiền 2 bước). Tích hợp chuẩn VNPay v2.1.0 (HMAC-SHA512) và VietQR.

| STT | Yêu cầu nghiệp vụ | Trạng thái | Endpoint RESTful API | Ghi chú |
| :---: | :--- | :---: | :--- | :--- |
| **1** | Danh sách phương thức thanh toán | ✅ Hoàn thành | `GET /api/v1/payments/methods` | Trả về `COD`, `BANK_TRANSFER`, `VNPAY` |
| **2** | Hỗ trợ COD | ✅ Hoàn thành | `POST /api/v1/payments/create` | Ghi nhận giao dịch thanh toán tiền mặt khi nhận hàng |
| **3** | Hỗ trợ Chuyển khoản & VietQR | ✅ Hoàn thành | `POST /api/v1/payments/create` | Tự động sinh link ảnh **VietQR** kèm số tiền & nội dung mã đơn |
| **4** | Tạo yêu cầu thanh toán online | ✅ Hoàn thành | `POST /api/v1/payments/create` | Khởi tạo giao dịch và chuyển hướng sang cổng VNPay |
| **5** | Tích hợp VNPay chuẩn HMAC-SHA512 | ✅ Hoàn thành | Chuẩn VNPay v2.1.0 | Đóng gói tham số, sắp xếp, encode và ký chữ ký `vnp_SecureHash` |
| **6** | Tiếp nhận Callback từ cổng | ✅ Hoàn thành | `GET /api/v1/payments/vnpay/callback`<br>`POST /api/v1/payments/vnpay/ipn`<br>`POST /api/v1/payments/vnpay/simulate-callback` | Hứng Return URL, IPN Webhook và có Simulator test trên Localhost |
| **7** | Xác minh chữ ký giao dịch | ✅ Hoàn thành | `VnpayUtil.verifySignature()` | Chặn và báo lỗi 400 ngay lập tức nếu chữ ký bị giả mạo |
| **8** | Cập nhật trạng thái thanh toán | ✅ Hoàn thành | Tự động & Admin Confirm | Chuyển đơn hàng sang `PAID` khi giao dịch thành công (`00`) |
| **9** | Lưu lịch sử giao dịch | ✅ Hoàn thành | `GET /api/v1/payments/my-transactions`<br>`GET /api/v1/payments/admin/transactions` | Bảng `payment_transactions` lưu vết mọi lần thử thanh toán |
| **10** | Xử lý thanh toán thất bại | ✅ Hoàn thành | Giao dịch `FAILED` | Lưu lý do lỗi từ cổng, chuyển đơn sang `FAILED` và cho phép thử lại |
| **11** | Quản lý yêu cầu hoàn tiền | ✅ Hoàn thành | `POST /api/v1/payments/refunds`<br>`PATCH /api/v1/payments/admin/refunds/:id` | Khách gửi yêu cầu (`REFUND_PENDING`), Admin duyệt (`COMPLETED` ➔ `REFUNDED`) |

---

## 🎟️ 9. Chức Năng 8: Promotion – Khuyến Mãi & Mã Giảm Giá

Mô hình **Voucher** (đa đối tượng: `ALL`, `NEW_CUSTOMER`, `SPECIFIC_USERS`, `SPECIFIC_CATEGORIES`, `SPECIFIC_PRODUCTS`) và **VoucherUsage** (lịch sử sử dụng chi tiết theo đơn hàng & khách hàng).

| STT | Yêu cầu nghiệp vụ | Trạng thái | Endpoint RESTful API | Ghi chú |
| :---: | :--- | :---: | :--- | :--- |
| **1** | Danh sách mã đang hoạt động | ✅ Hoàn thành | `GET /api/v1/promotions/active`<br>`GET /api/v1/promotions/eligible` | Tự động tính lượt còn lại và điều kiện riêng cho từng khách |
| **2** | Kiểm tra mã giảm giá | ✅ Hoàn thành | `POST /api/v1/promotions/validate` | Kiểm tra mã tồn tại và cờ `isActive` |
| **3** | Kiểm tra thời gian áp dụng | ✅ Hoàn thành | Trong Validate & Checkout | Xác thực `startDate <= now <= endDate` |
| **4** | Kiểm tra giá trị đơn tối thiểu | ✅ Hoàn thành | Trong Validate & Checkout | Chặn nếu `subtotal < minOrderAmount` |
| **5** | Kiểm tra giới hạn lượt dùng | ✅ Hoàn thành | Hệ thống & Cá nhân | Kiểm tra cả `usageLimit` toàn hệ thống và `maxUsagePerUser` |
| **6** | Kiểm tra đối tượng áp dụng | ✅ Hoàn thành | `targetType` | `ALL`, `NEW_CUSTOMER`, `SPECIFIC_USERS`, `SPECIFIC_CATEGORIES`, `SPECIFIC_PRODUCTS` |
| **7** | Tính số tiền giảm | ✅ Hoàn thành | `PERCENTAGE`, `FIXED_AMOUNT`, `FREE_SHIPPING` | Tính chính xác trên tổng đơn hoặc chỉ phần sản phẩm thuộc danh mục/sản phẩm chỉ định |
| **8** | Áp dụng mã vào đơn hàng | ✅ Hoàn thành | `POST /api/v1/orders/checkout`<br>`POST /api/v1/promotions/apply-to-order` | Áp dụng ngay khi tạo đơn hoặc áp dụng bổ sung vào đơn đang chờ `PENDING` |
| **9** | Lưu lịch sử sử dụng mã | ✅ Hoàn thành | Bảng `voucher_usages`<br>`GET /api/v1/promotions/my-usages`<br>`GET /api/v1/promotions/admin/:id/usages` | Lưu vết khách hàng, đơn hàng và số tiền đã giảm |
| **10** | Quản trị CRUD Khuyến mãi | ✅ Hoàn thành | `/api/v1/promotions/admin/**` | Tạo, sửa, bật/tắt trạng thái, chặn xóa an toàn mã đã được sử dụng |

```bash
# Lệnh chạy kiểm thử tự động toàn bộ chức năng Promotion:
npm run test:promotion

# Lệnh chạy kiểm thử tự động toàn bộ chức năng Review:
npm run test:review

# Chạy kiểm thử toàn bộ tất cả 9 chức năng cùng lúc:
npm run test:all
```

---

## ⭐ 10. Chức Năng 9: Review – Đánh Giá Sản Phẩm

Mô hình **Review** (`reviews`) liên kết chặt chẽ với `User`, `Product` và đơn hàng đã giao thành công (`OrderStatus.COMPLETED`), đồng thời đồng bộ tự động `averageRating` và `reviewCount` trên bảng `products`.

| STT | Yêu cầu nghiệp vụ | Trạng thái | Endpoint RESTful API | Ghi chú |
| :---: | :--- | :---: | :--- | :--- |
| **1** | Gửi đánh giá sản phẩm | ✅ Hoàn thành | `POST /api/v1/reviews` | Hỗ trợ đính kèm hình ảnh đánh giá |
| **2** | Chấm điểm từ 1–5 sao | ✅ Hoàn thành | Validation DTO `@Min(1) @Max(5)` | Chặn ngay (400 Bad Request) nếu điểm không phải số nguyên 1–5 |
| **3** | Viết nhận xét | ✅ Hoàn thành | Trường `comment` & Sửa/Xóa | Hỗ trợ khách hàng chỉnh sửa lại nhận xét của mình (`PATCH /reviews/:id`) |
| **4** | Kiểm tra đã mua sản phẩm chưa | ✅ Hoàn thành | `GET /api/v1/reviews/eligibility/:idOrSlug` | Bắt buộc có ít nhất 1 đơn hàng **`COMPLETED`** chứa sản phẩm mới cho phép gửi (403 Forbidden nếu chưa mua) |
| **5** | Lấy danh sách đánh giá | ✅ Hoàn thành | `GET /api/v1/reviews/product/:idOrSlug` | Hỗ trợ phân trang, lọc theo số sao (`1-5`), lọc có hình ảnh, sắp xếp (`newest`, `highest`, `lowest`) |
| **6** | Tính điểm đánh giá trung bình | ✅ Hoàn thành | Tự động trong `$transaction` | Tính chính xác `averageRating` (làm tròn 1 số thập phân) và phân bố sao (`5★` -> `1★`) |
| **7** | Kiểm tra đánh giá trùng lặp | ✅ Hoàn thành | `@@unique([userId, productId])` | Mỗi tài khoản chỉ gửi 1 đánh giá / 1 sản phẩm (trả về `409 Conflict` nếu gửi lần 2) |
| **8** | Phản hồi & Kiểm duyệt (Admin/Staff) | ✅ Hoàn thành | `PATCH /api/v1/reviews/admin/:id/reply`<br>`PATCH /api/v1/reviews/admin/:id/status` | Hỗ trợ cửa hàng trả lời đánh giá và ẩn/hiện đánh giá vi phạm |

---

## 🚀 11. Hướng Dẫn Khởi Chạy

```bash
cd Backend

# 1. Khởi chạy PostgreSQL bằng Docker Compose (nếu chưa có DB cục bộ)
docker compose up -d

# 2. Đồng bộ CSDL và khởi tạo dữ liệu mẫu
npx prisma db push
npx tsx prisma/seed.ts
npm run build

# 3. Chạy server ở chế độ Development
npm run start:dev
```

* **Swagger API Documentation**: `http://localhost:4000/api/docs`
* **API Base URL**: `http://localhost:4000/api/v1`
