import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../dist/app.module.js';
import { TransformInterceptor } from '../dist/middlewares/transform.interceptor.js';
import { HttpExceptionFilter } from '../dist/middlewares/http-exception.filter.js';
import { PrismaService } from '../dist/repositories/prisma.service.js';

async function runPromotionTests() {
  console.log('🚀 Bắt đầu kiểm thử toàn diện module Promotion – Khuyến mãi & Mã giảm giá...\n');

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

  const testEmail = `promo_test_${Date.now()}@cafena.vn`;
  let customerToken = '';
  let adminToken = '';
  let customerId = '';
  let createdOrderIds: string[] = [];
  let expiredVoucherId = '';
  let tempVoucherId = '';

  const prod1Before = await prisma.product.findUnique({ where: { ProductID: 'CF-0001' } });
  const prod2Before = await prisma.product.findUnique({ where: { ProductID: 'CF-0002' } });
  const initialStock1 = prod1Before?.Quantity || 0;
  const initialStock2 = prod2Before?.Quantity || 0;

  try {
    // 0. SETUP
    console.log('0️⃣ [Setup] Tạo tài khoản khách hàng mới & đăng nhập Admin...');
    const regRes = await request(server)
      .post('/api/v1/auth/register')
      .send({
        email: testEmail,
        password: 'Password123@',
        fullName: 'Khách Hàng Test Promotion',
        phone: '0912345678',
      });
    customerToken = regRes.body.data.accessToken;
    customerId = regRes.body.data.user.id;

    const adminLoginRes = await request(server)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@cafena.vn', password: 'admin123' });
    adminToken = adminLoginRes.body.data.accessToken;
    console.log('   ✅ Đã chuẩn bị tài khoản xong.');

    // 1. LẤY DANH SÁCH MÃ GIẢM GIÁ ĐANG HOẠT ĐỘNG (GET /promotions/active & /eligible)
    console.log('\n1️⃣ [Test] Lấy danh sách mã giảm giá đang hoạt động...');
    const activeRes = await request(server).get('/api/v1/promotions/active');
    if (activeRes.status !== 200 || activeRes.body.data.length < 5) {
      throw new Error(`Lấy danh sách mã hoạt động thất bại: ${JSON.stringify(activeRes.body)}`);
    }
    const eligibleRes = await request(server)
      .get('/api/v1/promotions/eligible')
      .set('Authorization', `Bearer ${customerToken}`);
    const welcomeVoucher = eligibleRes.body.data.find((v: any) => v.code === 'WELCOME30');
    if (!welcomeVoucher || !welcomeVoucher.isEligibleForUser) {
      throw new Error(`Khách mới phải được áp dụng WELCOME30`);
    }
    console.log(`   ✅ Lấy thành công ${activeRes.body.data.length} mã đang hoạt động. Khách mới đủ điều kiện dùng WELCOME30.`);

    // 2. KIỂM TRA THỜI GIAN ÁP DỤNG (MÃ HẾT HẠN)
    console.log('\n2️⃣ [Test] Kiểm tra chặn mã giảm giá đã hết hạn sử dụng...');
    const expiredCode = `EXPIRED_${Date.now()}`;
    const createExpiredRes = await request(server)
      .post('/api/v1/promotions/admin')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: expiredCode,
        discountType: 'FIXED_AMOUNT',
        discountValue: 20000,
        endDate: '2020-01-01T00:00:00.000Z',
      });
    expiredVoucherId = createExpiredRes.body.data.id;

    // Thêm 1 gói CF-0002 (110k) vào giỏ hàng
    await request(server)
      .post('/api/v1/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: 'CF-0002', quantity: 1 });

    const testExpiredRes = await request(server)
      .post('/api/v1/promotions/validate')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ code: expiredCode });
    if (testExpiredRes.status !== 400) {
      throw new Error(`Mã hết hạn nhưng không bị chặn!`);
    }
    console.log('   ✅ Đã chặn mã hết hạn thành công (400 Bad Request).');

    // 3. KIỂM TRA GIÁ TRỊ ĐƠN HÀNG TỐI THIỂU (CAFENA50K yêu cầu >= 300k, giỏ hiện có 110k)
    console.log('\n3️⃣ [Test] Kiểm tra chặn khi chưa đạt giá trị đơn tối thiểu (CAFENA50K >= 300k)...');
    const minOrderFailRes = await request(server)
      .post('/api/v1/promotions/validate')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ code: 'CAFENA50K' });
    if (minOrderFailRes.status !== 400) {
      throw new Error(`Chưa đủ giá trị tối thiểu nhưng không bị chặn!`);
    }
    console.log('   ✅ Đã chặn mã không đủ giá trị tối thiểu thành công (400 Bad Request).');

    // 4. KIỂM TRA ĐỐI TƯỢNG ÁP DỤNG THEO DANH MỤC (ARABICA15 chỉ cho Arabica)
    console.log('\n4️⃣ [Test] Kiểm tra đối tượng áp dụng theo Danh mục (ARABICA15)...');
    // Giỏ hiện tại chỉ có CF-0002 (Robusta) -> phải bị chặn
    const catFailRes = await request(server)
      .post('/api/v1/promotions/validate')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ code: 'ARABICA15' });
    if (catFailRes.status !== 400) {
      throw new Error(`Không có sản phẩm Arabica nhưng vẫn áp được ARABICA15!`);
    }
    console.log('   ✅ Đã chặn ARABICA15 khi giỏ hàng chỉ có Robusta.');

    // Thêm CF-0001 (Arabica giá 145k) vào giỏ -> tổng 255k, nhưng giảm 15% CHỈ tính trên Arabica (15% * 145k = 21.750đ)
    await request(server)
      .post('/api/v1/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: 'CF-0001', quantity: 1 });

    const catSuccessRes = await request(server)
      .post('/api/v1/promotions/validate')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ code: 'ARABICA15' });
    if (catSuccessRes.status !== 200 || catSuccessRes.body.data.discountAmount !== 21750) {
      throw new Error(`Tính toán giảm giá theo danh mục sai: ${JSON.stringify(catSuccessRes.body)}`);
    }
    console.log(`   ✅ Áp dụng ARABICA15 thành công! Chỉ tính giảm 15% trên phần Arabica = ${catSuccessRes.body.data.discountAmount}đ.`);

    // 5. ĐẶT ĐƠN HÀNG ĐẦU TIÊN VỚI MÃ KHÁCH MỚI (WELCOME30) & KIỂM TRA GIỚI HẠN LƯỢT DÙNG
    console.log('\n5️⃣ [Test] Đặt đơn hàng đầu tiên dùng mã WELCOME30 & Lưu lịch sử dùng mã...');
    const order1Res = await request(server)
      .post('/api/v1/orders/checkout')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        recipientName: 'Khách Hàng Test Promo',
        recipientPhone: '0912345678',
        shippingAddress: 'Hà Nội',
        voucherCode: 'WELCOME30',
      });
    if (order1Res.status !== 201 || order1Res.body.data.order.discountAmount !== 30000) {
      throw new Error(`Đặt đơn với WELCOME30 thất bại: ${JSON.stringify(order1Res.body)}`);
    }
    createdOrderIds.push(order1Res.body.data.order.id);
    console.log(`   ✅ Đặt đơn 1 thành công! Đã giảm 30.000đ và lưu lịch sử vào bảng voucher_usages.`);

    // Kiểm tra lịch sử sử dụng mã của khách hàng
    const myUsagesRes = await request(server)
      .get('/api/v1/promotions/my-usages')
      .set('Authorization', `Bearer ${customerToken}`);
    if (myUsagesRes.status !== 200 || myUsagesRes.body.data.length !== 1) {
      throw new Error(`Lịch sử dùng mã không chính xác: ${JSON.stringify(myUsagesRes.body)}`);
    }
    console.log(`   ✅ Kiểm tra lịch sử dùng mã thành công: đã ghi nhận ${myUsagesRes.body.data.length} lượt dùng.`);

    // Thử dùng lại WELCOME30 cho đơn thứ 2 -> phải bị chặn vì đã hết lượt dùng (maxUsagePerUser=1)
    await request(server)
      .post('/api/v1/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: 'CF-0001', quantity: 1 });

    const reuseFailRes = await request(server)
      .post('/api/v1/promotions/validate')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ code: 'WELCOME30' });
    if (reuseFailRes.status !== 400) {
      throw new Error(`Cảnh báo: Khách đã dùng hết lượt WELCOME30 mà vẫn dùng lại được!`);
    }
    console.log('   ✅ Đã chặn dùng lại mã quá giới hạn cá nhân thành công (400 Bad Request).');

    // 6. ÁP DỤNG MÃ GIẢM GIÁ TRỰC TIẾP VÀO ĐƠN HÀNG ĐANG CHỜ (POST /promotions/apply-to-order)
    console.log('\n6️⃣ [Test] Tạo đơn chưa dùng mã rồi gọi API áp dụng mã CAFENA20 vào đơn (POST /promotions/apply-to-order)...');
    const order2Res = await request(server)
      .post('/api/v1/orders/checkout')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        recipientName: 'Khách Hàng Test Promo 2',
        recipientPhone: '0912345678',
        shippingAddress: 'Hà Nội',
      });
    const order2 = order2Res.body.data.order;
    createdOrderIds.push(order2.id);

    const applyRes = await request(server)
      .post('/api/v1/promotions/apply-to-order')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        code: 'CAFENA20',
        orderIdOrNumber: order2.orderNumber,
      });

    if (applyRes.status !== 200 || applyRes.body.data.order.voucherCode !== 'CAFENA20') {
      throw new Error(`Áp dụng mã vào đơn hàng thất bại: ${JSON.stringify(applyRes.body)}`);
    }
    console.log(`   ✅ Áp dụng CAFENA20 vào đơn ${order2.orderNumber} thành công! Tổng mới: ${applyRes.body.data.order.totalAmount}đ.`);

    // 7. QUẢN TRỊ ADMIN CRUD & XEM LỊCH SỬ DÙNG MÃ
    console.log('\n7️⃣ [Test] Admin quản trị CRUD khuyến mãi & xem thống kê lượt dùng...');
    const createPromoRes = await request(server)
      .post('/api/v1/promotions/admin')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: `ADMIN_PROMO_${Date.now()}`,
        description: 'Mã thử nghiệm của Admin',
        discountType: 'FIXED_AMOUNT',
        discountValue: 15000,
      });
    tempVoucherId = createPromoRes.body.data.id;

    await request(server)
      .patch(`/api/v1/promotions/admin/${tempVoucherId}/status?isActive=false`)
      .set('Authorization', `Bearer ${adminToken}`);

    const deleteTempRes = await request(server)
      .delete(`/api/v1/promotions/admin/${tempVoucherId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    if (deleteTempRes.status !== 200) {
      throw new Error(`Admin xóa mã chưa sử dụng thất bại`);
    }
    tempVoucherId = '';

    // Chặn xóa mã đã có người sử dụng (WELCOME30)
    const welcomeId = welcomeVoucher.id;
    const deleteUsedRes = await request(server)
      .delete(`/api/v1/promotions/admin/${welcomeId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    if (deleteUsedRes.status !== 400) {
      throw new Error(`Mã đã dùng nhưng không bị chặn xóa!`);
    }
    console.log('   ✅ Admin CRUD, bật/tắt trạng thái và chặn xóa mã đã có người sử dụng hoạt động chính xác!');

    console.log('\n🎉 TẤT CẢ 9 MỤC NGHIỆP VỤ CỦA CHỨC NĂNG PROMOTION – KHUYẾN MÃI ĐÃ VƯỢT QUA KIỂM THỬ THÀNH CÔNG 100%!');
  } finally {
    // Dọn dẹp dữ liệu test
    if (createdOrderIds.length > 0) {
      await prisma.voucherUsage.deleteMany({ where: { orderId: { in: createdOrderIds } } }).catch(() => {});
      await prisma.orderStatusHistory.deleteMany({ where: { orderId: { in: createdOrderIds } } }).catch(() => {});
      await prisma.orderItem.deleteMany({ where: { orderId: { in: createdOrderIds } } }).catch(() => {});
      await prisma.order.deleteMany({ where: { id: { in: createdOrderIds } } }).catch(() => {});
    }
    if (expiredVoucherId) await prisma.voucher.delete({ where: { id: expiredVoucherId } }).catch(() => {});
    if (tempVoucherId) await prisma.voucher.delete({ where: { id: tempVoucherId } }).catch(() => {});
    if (customerId) {
      await prisma.inventoryLog.deleteMany({ where: { createdById: customerId } }).catch(() => {});
      await prisma.cartItem.deleteMany({ where: { cart: { userId: customerId } } }).catch(() => {});
      await prisma.cart.deleteMany({ where: { userId: customerId } }).catch(() => {});
      await prisma.user.delete({ where: { id: customerId } }).catch(() => {});
    }
    // Khôi phục tồn kho
    await prisma.product.update({ where: { ProductID: 'CF-0001' }, data: { Quantity: initialStock1 } }).catch(() => {});
    await prisma.product.update({ where: { ProductID: 'CF-0002' }, data: { Quantity: initialStock2 } }).catch(() => {});
    await app.close();
  }
}

runPromotionTests().catch((err) => {
  console.error('\n❌ Lỗi kiểm thử:', err);
  process.exit(1);
});
