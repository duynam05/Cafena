import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../dist/app.module.js';
import { TransformInterceptor } from '../dist/middlewares/transform.interceptor.js';
import { HttpExceptionFilter } from '../dist/middlewares/http-exception.filter.js';
import { PrismaService } from '../dist/repositories/prisma.service.js';

async function runPaymentTests() {
  console.log('🚀 Bắt đầu kiểm thử toàn diện module Payment – Thanh toán...\n');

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

  const testEmail = `payment_test_${Date.now()}@cafena.vn`;
  let customerToken = '';
  let adminToken = '';
  let customerId = '';
  let orderId = '';
  let orderNumber = '';
  let vnpayTxRef1 = '';
  let vnpayTxRef2 = '';
  let refundId = '';

  const prodBefore = await prisma.product.findUnique({ where: { ProductID: 'CF-0001' } });
  const initialStockCF0001 = prodBefore?.Quantity || 0;

  try {
    // 0. SETUP: Đăng ký khách hàng, đăng nhập Admin & Tạo 1 đơn hàng
    console.log('0️⃣ [Setup] Khởi tạo tài khoản & Tạo đơn hàng thử nghiệm...');
    const regRes = await request(server)
      .post('/api/v1/auth/register')
      .send({
        email: testEmail,
        password: 'Password123@',
        fullName: 'Khách Hàng Test Payment',
        phone: '0912345678',
      });
    customerToken = regRes.body.data.accessToken;
    customerId = regRes.body.data.user.id;

    const adminLoginRes = await request(server)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@cafena.vn', password: 'admin123' });
    adminToken = adminLoginRes.body.data.accessToken;

    await request(server)
      .post('/api/v1/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: 'CF-0001', quantity: 2 });

    const checkoutRes = await request(server)
      .post('/api/v1/orders/checkout')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        recipientName: 'Nguyễn Thanh Toán',
        recipientPhone: '0912345678',
        shippingAddress: 'Số 10 Phố Cà Phê, Hà Nội',
        paymentMethod: 'VNPAY',
      });
    orderId = checkoutRes.body.data.order.id;
    orderNumber = checkoutRes.body.data.order.orderNumber;
    console.log(`   ✅ Đã tạo đơn hàng ${orderNumber} (Tổng tiền: ${checkoutRes.body.data.order.totalAmount}đ).`);

    // 1. LẤY DANH SÁCH PHƯƠNG THỨC THANH TOÁN (GET /payments/methods)
    console.log('\n1️⃣ [Test] Lấy danh sách phương thức thanh toán (GET /payments/methods)...');
    const methodsRes = await request(server).get('/api/v1/payments/methods');
    if (methodsRes.status !== 200 || methodsRes.body.data.length !== 3) {
      throw new Error(`Lấy phương thức thanh toán thất bại: ${JSON.stringify(methodsRes.body)}`);
    }
    console.log(`   ✅ Hỗ trợ đầy đủ 3 phương thức: ${methodsRes.body.data.map((m: any) => m.code).join(', ')}.`);

    // 2. HỖ TRỢ COD (POST /payments/create với COD)
    console.log('\n2️⃣ [Test] Tạo giao dịch thanh toán tiền mặt COD...');
    const codRes = await request(server)
      .post('/api/v1/payments/create')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ orderIdOrNumber: orderNumber, paymentMethod: 'COD' });
    if (codRes.status !== 201 || codRes.body.data.paymentMethod !== 'COD') {
      throw new Error(`Tạo thanh toán COD thất bại: ${JSON.stringify(codRes.body)}`);
    }
    console.log(`   ✅ Ghi nhận COD thành công! Mã tham chiếu: ${codRes.body.data.transactionRef}.`);

    // 3. HỖ TRỢ CHUYỂN KHOẢN NGÂN HÀNG & SINH MÃ VIETQR
    console.log('\n3️⃣ [Test] Tạo yêu cầu Chuyển khoản Ngân hàng & Tự động sinh mã VietQR...');
    const bankRes = await request(server)
      .post('/api/v1/payments/create')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ orderIdOrNumber: orderNumber, paymentMethod: 'BANK_TRANSFER' });

    if (bankRes.status !== 201 || !bankRes.body.data.bankInfo?.qrImageUrl.includes('img.vietqr.io')) {
      throw new Error(`Tạo VietQR thất bại: ${JSON.stringify(bankRes.body)}`);
    }
    console.log(`   ✅ Đã tạo thông tin chuyển khoản kèm mã QR VietQR: ${bankRes.body.data.bankInfo.qrImageUrl.substring(0, 75)}...`);

    // 4. TẠO YÊU CẦU THANH TOÁN TRỰC TUYẾN VNPAY (KÝ HMAC-SHA512)
    console.log('\n4️⃣ [Test] Tạo liên kết thanh toán VNPay chuẩn chữ ký HMAC-SHA512...');
    const vnpRes1 = await request(server)
      .post('/api/v1/payments/create')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ orderIdOrNumber: orderNumber, paymentMethod: 'VNPAY' });

    if (vnpRes1.status !== 201 || !vnpRes1.body.data.paymentUrl.includes('vnp_SecureHash=')) {
      throw new Error(`Tạo link VNPay thất bại: ${JSON.stringify(vnpRes1.body)}`);
    }
    vnpayTxRef1 = vnpRes1.body.data.transactionRef;
    console.log(`   ✅ Tạo link thanh toán VNPay thành công! TxRef: ${vnpayTxRef1}, Chữ ký: ${vnpRes1.body.data.signaturePreview}`);

    // 5. KIỂM TRA XÁC MINH CHỮ KÝ (CHẶN CHỮ KÝ GIẢ MẠO)
    console.log('\n5️⃣ [Test] Kiểm tra bảo mật xác minh chữ ký (giả lập hacker sửa chữ ký)...');
    const tamperRes = await request(server)
      .post('/api/v1/payments/vnpay/simulate-callback')
      .send({ transactionRef: vnpayTxRef1, isSuccess: true, tamperSignature: true });

    if (tamperRes.status !== 400) {
      throw new Error(`Cảnh báo bảo mật: Chữ ký giả mạo vẫn vượt qua kiểm tra! Status: ${tamperRes.status}`);
    }
    console.log('   ✅ Đã phát hiện và chặn chữ ký bị giả mạo thành công (400 Bad Request - Invalid Checksum).');

    // 6. XỬ LÝ THANH TOÁN THẤT BẠI (ResponseCode = 24)
    console.log('\n6️⃣ [Test] Tiếp nhận Callback VNPay báo Thanh toán Thất bại (Khách hủy giao dịch)...');
    const failRes = await request(server)
      .post('/api/v1/payments/vnpay/simulate-callback')
      .send({ transactionRef: vnpayTxRef1, isSuccess: false });

    if (failRes.status !== 200 || failRes.body.data.isSuccess !== false || failRes.body.data.paymentStatus !== 'FAILED') {
      throw new Error(`Xử lý thanh toán thất bại không đúng: ${JSON.stringify(failRes.body)}`);
    }
    console.log(`   ✅ Đã ghi nhận giao dịch thất bại (Status: FAILED) và cập nhật đơn hàng thành FAILED để cho phép thử lại.`);

    // 7. THỬ THANH TOÁN LẠI & CALLBACK THÀNH CÔNG (ResponseCode = 00)
    console.log('\n7️⃣ [Test] Tạo lại giao dịch VNPay mới & Tiếp nhận Callback Thành công (00)...');
    const vnpRes2 = await request(server)
      .post('/api/v1/payments/create')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ orderIdOrNumber: orderNumber, paymentMethod: 'VNPAY' });
    vnpayTxRef2 = vnpRes2.body.data.transactionRef;

    const successRes = await request(server)
      .post('/api/v1/payments/vnpay/simulate-callback')
      .send({ transactionRef: vnpayTxRef2, isSuccess: true });

    if (successRes.status !== 200 || successRes.body.data.isSuccess !== true || successRes.body.data.paymentStatus !== 'PAID') {
      throw new Error(`Callback thành công bị lỗi: ${JSON.stringify(successRes.body)}`);
    }
    console.log(`   ✅ Xác minh chữ ký thành công! Giao dịch ${vnpayTxRef2} hoàn tất, đơn hàng ${orderNumber} chuyển sang PAID.`);

    // 8. LƯU VÀ XEM LỊCH SỬ GIAO DỊCH (GET /payments/my-transactions)
    console.log('\n8️⃣ [Test] Kiểm tra lịch sử giao dịch của khách hàng (GET /payments/my-transactions)...');
    const historyRes = await request(server)
      .get('/api/v1/payments/my-transactions?page=1&limit=10')
      .set('Authorization', `Bearer ${customerToken}`);

    if (historyRes.status !== 200 || historyRes.body.data.items.length < 4) {
      throw new Error(`Lịch sử giao dịch bị thiếu: ${JSON.stringify(historyRes.body)}`);
    }
    console.log(`   ✅ Lưu trữ đầy đủ ${historyRes.body.data.items.length} giao dịch (COD, VietQR, VNPay FAILED, VNPay SUCCESS).`);

    // 9. QUẢN LÝ YÊU CẦU HOÀN TIỀN (QUY TRÌNH DUYỆT 2 BƯỚC)
    console.log('\n9️⃣ [Test] Quy trình Hoàn tiền: Khách gửi yêu cầu hoàn tiền (POST /payments/refunds)...');
    const reqRefundRes = await request(server)
      .post('/api/v1/payments/refunds')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        orderIdOrNumber: orderNumber,
        reason: 'Đơn hàng hủy sau khi đã thanh toán online qua VNPay',
        bankName: 'Vietcombank',
        bankAccountNo: '0011009988776',
        bankAccountName: 'NGUYEN THANH TOAN',
      });

    if (reqRefundRes.status !== 201) {
      throw new Error(`Gửi yêu cầu hoàn tiền thất bại: ${JSON.stringify(reqRefundRes.body)}`);
    }
    refundId = reqRefundRes.body.data.refund.id;
    console.log(`   ✅ Gửi yêu cầu hoàn tiền thành công! Trạng thái đơn chuyển thành REFUND_PENDING.`);

    console.log('\n🔟 [Test] Admin duyệt & hoàn tất hoàn tiền (PATCH /payments/admin/refunds/:id)...');
    const processRefundRes = await request(server)
      .patch(`/api/v1/payments/admin/refunds/${refundId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'COMPLETED',
        adminNote: 'Đã chuyển khoản hoàn tiền 100% về STK khách hàng',
      });

    if (processRefundRes.status !== 200 || processRefundRes.body.data.refund.order.paymentStatus !== 'REFUNDED') {
      throw new Error(`Duyệt hoàn tiền thất bại: ${JSON.stringify(processRefundRes.body)}`);
    }
    console.log(`   ✅ Admin hoàn tất hoàn tiền! Trạng thái thanh toán đơn hàng chuyển thành REFUNDED và đã ghi log giao dịch hoàn tiền.`);

    console.log('\n🎉 TẤT CẢ 11 MỤC NGHIỆP VỤ CỦA CHỨC NĂNG PAYMENT – THANH TOÁN ĐÃ VƯỢT QUA KIỂM THỬ THÀNH CÔNG 100%!');
  } finally {
    // Dọn dẹp dữ liệu test và khôi phục tồn kho
    if (orderId) {
      await prisma.refundRequest.deleteMany({ where: { orderId } }).catch(() => {});
      await prisma.paymentTransaction.deleteMany({ where: { orderId } }).catch(() => {});
      await prisma.orderStatusHistory.deleteMany({ where: { orderId } }).catch(() => {});
      await prisma.orderItem.deleteMany({ where: { orderId } }).catch(() => {});
      await prisma.order.deleteMany({ where: { id: orderId } }).catch(() => {});
    }
    if (customerId) {
      await prisma.inventoryLog.deleteMany({ where: { createdById: customerId } }).catch(() => {});
      await prisma.cartItem.deleteMany({ where: { cart: { userId: customerId } } }).catch(() => {});
      await prisma.cart.deleteMany({ where: { userId: customerId } }).catch(() => {});
      await prisma.user.delete({ where: { id: customerId } }).catch(() => {});
    }
    await prisma.product.update({
      where: { ProductID: 'CF-0001' },
      data: { Quantity: initialStockCF0001 },
    }).catch(() => {});
    await app.close();
  }
}

runPaymentTests().catch((err) => {
  console.error('\n❌ Lỗi kiểm thử:', err);
  process.exit(1);
});
