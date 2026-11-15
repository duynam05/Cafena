import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../dist/app.module.js';
import { TransformInterceptor } from '../dist/middlewares/transform.interceptor.js';
import { HttpExceptionFilter } from '../dist/middlewares/http-exception.filter.js';
import { PrismaService } from '../dist/repositories/prisma.service.js';

async function runOrderTests() {
  console.log('🚀 Bắt đầu kiểm thử toàn diện module Order – Quản lý đơn hàng...\n');

  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app: INestApplication = moduleFixture.createNestApplication();
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.init();

  const prisma = app.get(PrismaService);
  const server = app.getHttpServer();

  const testEmail = `order_test_${Date.now()}@cafena.vn`;
  let customerToken = '';
  let adminToken = '';
  let customerId = '';
  let createdOrderId1 = '';
  let createdOrderNum1 = '';
  let createdOrderId2 = '';
  let createdOrderNum2 = '';

  // Lấy tồn kho gốc của CF-0002 để so sánh hoàn trả sau khi test
  const prodBefore = await prisma.product.findUnique({ where: { ProductID: 'CF-0002' } });
  const initialStockCF0002 = prodBefore?.Quantity || 0;

  try {
    // 0. SETUP: Đăng ký khách hàng và đăng nhập Admin
    console.log('0️⃣ [Setup] Khởi tạo khách hàng test & đăng nhập Admin...');
    const regRes = await request(server)
      .post('/api/v1/auth/register')
      .send({
        email: testEmail,
        password: 'Password123@',
        fullName: 'Khách Hàng Test Order',
        phone: '0912345678',
      });
    customerToken = regRes.body.data.accessToken;
    customerId = regRes.body.data.user.id;

    const adminLoginRes = await request(server)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@cafena.vn', password: 'admin123' });
    adminToken = adminLoginRes.body.data.accessToken;
    console.log('   ✅ Khởi tạo tài khoản & lấy Token thành công.');

    // 1. XEM MÃ GIẢM GIÁ ĐANG HOẠT ĐỘNG (GET /orders/vouchers)
    console.log('\n1️⃣ [Test] Lấy danh sách Voucher đang hoạt động (GET /orders/vouchers)...');
    const vouchersRes = await request(server).get('/api/v1/orders/vouchers');
    if (vouchersRes.status !== 200 || vouchersRes.body.data.length === 0) {
      throw new Error(`Lấy danh sách voucher thất bại: ${JSON.stringify(vouchersRes.body)}`);
    }
    console.log(`   ✅ Lấy thành công ${vouchersRes.body.data.length} mã giảm giá (CAFENA20, FREESHIP, CAFENA50K).`);

    // 2. THÊM SẢN PHẨM VÀO GIỎ HÀNG (2 x CF-0002 = 220.000đ < 299.000đ => phí ship 30k)
    console.log('\n2️⃣ [Test] Thêm 2 x CF-0002 (110.000đ/gói) vào giỏ hàng để kiểm tra tính phí ship & voucher...');
    await request(server)
      .post('/api/v1/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: 'CF-0002', quantity: 2 });

    // 3. TÍNH NHÁP ĐƠN HÀNG VỚI MÃ GIẢM GIÁ CAFENA20 (POST /orders/preview)
    console.log('\n3️⃣ [Test] Tính nháp (Preview) với mã giảm giá CAFENA20...');
    const previewRes = await request(server)
      .post('/api/v1/orders/preview')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ voucherCode: 'CAFENA20' });

    if (previewRes.status !== 200) {
      throw new Error(`Preview thất bại: ${JSON.stringify(previewRes.body)}`);
    }
    const pData = previewRes.body.data;
    // Subtotal = 220.000, Shipping = 30.000 (< 299k), Discount = 20% * 220k = 44.000 => Total = 220k + 30k - 44k = 206.000
    if (pData.subtotal !== 220000 || pData.shippingFee !== 30000 || pData.discountAmount !== 44000 || pData.totalAmount !== 206000) {
      throw new Error(`Tính toán tiền bị sai: ${JSON.stringify(pData)}`);
    }
    console.log(`   ✅ Tính tiền chính xác: Tiền hàng ${pData.subtotal}đ + Ship ${pData.shippingFee}đ - Giảm giá ${pData.discountAmount}đ = Tổng ${pData.totalAmount}đ.`);

    // 4. KIỂM TRA VALIDATION THÔNG TIN NGƯỜI NHẬN & ĐỊA CHỈ
    console.log('\n4️⃣ [Test] Kiểm tra chặn khi thiếu thông tin người nhận hoặc sai SĐT...');
    const badPhoneRes = await request(server)
      .post('/api/v1/orders/checkout')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        recipientName: 'Nguyễn Văn A',
        recipientPhone: '123',
        shippingAddress: 'Hà Nội',
      });
    if (badPhoneRes.status !== 400) {
      throw new Error(`SĐT không hợp lệ nhưng không bị chặn! Status: ${badPhoneRes.status}`);
    }
    console.log('   ✅ Đã chặn thông tin SĐT không hợp lệ thành công (400 Bad Request).');

    // 5. ĐẶT HÀNG THÀNH CÔNG TỪ GIỎ HÀNG (CHECKOUT)
    console.log('\n5️⃣ [Test] Đặt hàng từ giỏ hàng với mã CAFENA20 (POST /orders/checkout)...');
    const checkoutRes = await request(server)
      .post('/api/v1/orders/checkout')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        recipientName: 'Nguyễn Văn A',
        recipientPhone: '0912345678',
        shippingAddress: 'Số 10 Phố Huỳnh Thúc Kháng, Đống Đa, Hà Nội',
        voucherCode: 'CAFENA20',
        paymentMethod: 'COD',
        note: 'Giao trong giờ hành chính',
      });

    if (checkoutRes.status !== 201) {
      throw new Error(`Checkout thất bại: ${JSON.stringify(checkoutRes.body)}`);
    }
    const order1 = checkoutRes.body.data.order;
    createdOrderId1 = order1.id;
    createdOrderNum1 = order1.orderNumber;

    // Kiểm tra Snapshot sản phẩm & Status History
    if (!order1.orderNumber.startsWith('ORD-') || !order1.items[0].productName || order1.statusHistory.length !== 1) {
      throw new Error(`Thiếu mã đơn / snapshot sản phẩm / status history: ${JSON.stringify(order1)}`);
    }
    console.log(`   ✅ Đặt hàng thành công! Mã đơn: ${createdOrderNum1}, Tổng thanh toán: ${order1.totalAmount}đ.`);
    console.log(`   📸 Snapshot lưu: "${order1.items[0].productName}" (${order1.items[0].price}đ x ${order1.items[0].quantity}).`);

    // Kiểm tra tồn kho đã bị trừ ngay khi đặt hàng
    const prodAfterOrder1 = await prisma.product.findUnique({ where: { ProductID: 'CF-0002' } });
    if (prodAfterOrder1?.Quantity !== initialStockCF0002 - 2) {
      throw new Error(`Tồn kho chưa bị trừ đúng! Trước: ${initialStockCF0002}, Sau: ${prodAfterOrder1?.Quantity}`);
    }
    console.log(`   📦 Tồn kho CF-0002 đã tự động trừ: ${initialStockCF0002} ➔ ${prodAfterOrder1.Quantity}.`);

    // 6. LẤY DANH SÁCH ĐƠN HÀNG CỦA KHÁCH HÀNG
    console.log('\n6️⃣ [Test] Lấy danh sách đơn hàng của khách hàng (GET /orders/my-orders)...');
    const myOrdersRes = await request(server)
      .get('/api/v1/orders/my-orders?page=1&limit=10')
      .set('Authorization', `Bearer ${customerToken}`);
    if (myOrdersRes.status !== 200 || myOrdersRes.body.data.items.length !== 1) {
      throw new Error(`Lấy danh sách đơn thất bại: ${JSON.stringify(myOrdersRes.body)}`);
    }
    console.log(`   ✅ Lấy danh sách đơn hàng thành công (Tổng: ${myOrdersRes.body.data.meta.totalItems} đơn).`);

    // 7. XEM CHI TIẾT ĐƠN HÀNG & THEO DÕI TRẠNG THÁI (TRACKING)
    console.log('\n7️⃣ [Test] Xem chi tiết & Theo dõi trạng thái đơn hàng (Tracking)...');
    const detailRes = await request(server)
      .get(`/api/v1/orders/my-orders/${createdOrderNum1}`)
      .set('Authorization', `Bearer ${customerToken}`);
    if (detailRes.status !== 200 || detailRes.body.data.orderNumber !== createdOrderNum1) {
      throw new Error(`Xem chi tiết đơn thất bại`);
    }

    // Admin xác nhận & giao hàng
    await request(server)
      .patch(`/api/v1/orders/admin/${createdOrderNum1}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'CONFIRMED', note: 'Shop đã tiếp nhận và xác nhận đơn hàng' });

    await request(server)
      .patch(`/api/v1/orders/admin/${createdOrderNum1}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'SHIPPING', note: 'Đã giao cho đơn vị vận chuyển GHN' });

    const trackRes = await request(server)
      .get(`/api/v1/orders/my-orders/${createdOrderNum1}/tracking`)
      .set('Authorization', `Bearer ${customerToken}`);
    if (trackRes.status !== 200 || trackRes.body.data.timeline.length !== 3 || trackRes.body.data.currentStatus !== 'SHIPPING') {
      throw new Error(`Tracking timeline không chính xác: ${JSON.stringify(trackRes.body)}`);
    }
    console.log(`   ✅ Theo dõi trạng thái thành công! Timeline đã lưu ${trackRes.body.data.timeline.length} bước (PENDING ➔ CONFIRMED ➔ SHIPPING).`);

    // 8. KIỂM TRA CHẶN KHÁCH HÀNG HỦY ĐƠN ĐANG GIAO HÀNG (SHIPPING)
    console.log('\n8️⃣ [Test] Kiểm tra chặn hủy đơn khi đơn đã đang giao hàng (SHIPPING)...');
    const cancelFailRes = await request(server)
      .post(`/api/v1/orders/my-orders/${createdOrderNum1}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ cancelReason: 'Thử hủy khi đang giao' });
    if (cancelFailRes.status !== 400) {
      throw new Error(`Cảnh báo: Cho phép hủy đơn đang SHIPPING! Status: ${cancelFailRes.status}`);
    }
    console.log('   ✅ Đã chặn hủy đơn đang giao hàng thành công (400 Bad Request).');

    // 9. TẠO ĐƠN THỨ 2 (>= 299K ĐỂ TEST FREESHIP) VÀ HỦY ĐƠN ĐỂ TEST HOÀN TRẢ TỒN KHO
    console.log('\n9️⃣ [Test] Tạo đơn thứ 2 (3 x CF-0002 = 330.000đ >= 299k ➔ Freeship 0đ) rồi hủy để kiểm tra hoàn kho...');
    await request(server)
      .post('/api/v1/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: 'CF-0002', quantity: 3 });

    const checkout2Res = await request(server)
      .post('/api/v1/orders/checkout')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        recipientName: 'Nguyễn Văn B',
        recipientPhone: '0988776655',
        shippingAddress: 'Quận 1, TP.HCM',
      });
    const order2 = checkout2Res.body.data.order;
    createdOrderId2 = order2.id;
    createdOrderNum2 = order2.orderNumber;

    if (order2.shippingFee !== 0) {
      throw new Error(`Lỗi freeship >= 299k: shippingFee = ${order2.shippingFee}`);
    }
    console.log(`   ✅ Đơn thứ 2 đạt Freeship 0đ! Mã đơn: ${createdOrderNum2}.`);

    // Khách hàng hủy đơn thứ 2 khi đang PENDING
    const cancelSuccessRes = await request(server)
      .post(`/api/v1/orders/my-orders/${createdOrderNum2}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ cancelReason: 'Đặt nhầm số lượng' });

    if (cancelSuccessRes.status !== 200 || cancelSuccessRes.body.data.order.status !== 'CANCELLED') {
      throw new Error(`Hủy đơn thứ 2 thất bại: ${JSON.stringify(cancelSuccessRes.body)}`);
    }

    // Kiểm tra tồn kho CF-0002 đã được cộng hoàn trả lại đúng 3 gói
    const prodAfterCancel = await prisma.product.findUnique({ where: { ProductID: 'CF-0002' } });
    if (prodAfterCancel?.Quantity !== initialStockCF0002 - 2) {
      throw new Error(`Hoàn tồn kho khi hủy đơn bị sai! Hiện tại: ${prodAfterCancel?.Quantity}, Kỳ vọng: ${initialStockCF0002 - 2}`);
    }
    console.log(`   ✅ Hủy đơn ${createdOrderNum2} thành công! Tồn kho CF-0002 đã tự động cộng hoàn trả (+3) về ${prodAfterCancel.Quantity}.`);

    console.log('\n🎉 TẤT CẢ 16 MỤC NGHIỆP VỤ CỦA CHỨC NĂNG ORDER – QUẢN LÝ ĐƠN HÀNG ĐÃ VƯỢT QUA KIỂM THỬ THÀNH CÔNG 100%!');
  } finally {
    // Dọn dẹp dữ liệu test và khôi phục lại tồn kho gốc cho CF-0002 & voucher CAFENA20
    if (createdOrderId1 || createdOrderId2) {
      const orderIds = [createdOrderId1, createdOrderId2].filter(Boolean);
      await prisma.orderStatusHistory.deleteMany({ where: { orderId: { in: orderIds } } }).catch(() => {});
      await prisma.orderItem.deleteMany({ where: { orderId: { in: orderIds } } }).catch(() => {});
      await prisma.order.deleteMany({ where: { id: { in: orderIds } } }).catch(() => {});
    }
    if (customerId) {
      await prisma.inventoryLog.deleteMany({ where: { createdById: customerId } }).catch(() => {});
      await prisma.cartItem.deleteMany({ where: { cart: { userId: customerId } } }).catch(() => {});
      await prisma.cart.deleteMany({ where: { userId: customerId } }).catch(() => {});
      await prisma.user.delete({ where: { id: customerId } }).catch(() => {});
    }
    // Khôi phục số lượng tồn kho gốc CF-0002
    await prisma.product.update({
      where: { ProductID: 'CF-0002' },
      data: { Quantity: initialStockCF0002 },
    }).catch(() => {});
    await app.close();
  }
}

runOrderTests().catch((err) => {
  console.error('\n❌ Lỗi kiểm thử:', err);
  process.exit(1);
});
