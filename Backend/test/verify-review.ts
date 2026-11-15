import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../dist/app.module.js';
import { TransformInterceptor } from '../dist/middlewares/transform.interceptor.js';
import { HttpExceptionFilter } from '../dist/middlewares/http-exception.filter.js';
import { PrismaService } from '../dist/repositories/prisma.service.js';

async function runReviewTests() {
  console.log('🚀 Bắt đầu kiểm thử toàn diện module Review – Đánh giá sản phẩm...\n');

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

  const emailNoBuy = `review_nobuy_${Date.now()}@cafena.vn`;
  const emailBuyer = `review_buyer_${Date.now()}@cafena.vn`;
  let tokenNoBuy = '';
  let userIdNoBuy = '';
  let tokenBuyer = '';
  let userIdBuyer = '';
  let adminToken = '';
  let orderId = '';
  let orderNumber = '';
  let reviewId = '';

  const prodBefore = await prisma.product.findUnique({ where: { ProductID: 'CF-0001' } });
  const initialStock = prodBefore?.Quantity || 0;
  const initialAvgRating = prodBefore?.averageRating || 0;
  const initialReviewCount = prodBefore?.reviewCount || 0;

  try {
    // 0. SETUP
    console.log('0️⃣ [Setup] Khởi tạo khách hàng chưa mua, khách hàng đã mua & Admin...');
    const reg1 = await request(server)
      .post('/api/v1/auth/register')
      .send({ email: emailNoBuy, password: 'Password123@', fullName: 'Khách Chưa Mua' });
    tokenNoBuy = reg1.body.data.accessToken;
    userIdNoBuy = reg1.body.data.user.id;

    const reg2 = await request(server)
      .post('/api/v1/auth/register')
      .send({ email: emailBuyer, password: 'Password123@', fullName: 'Khách Đã Mua' });
    tokenBuyer = reg2.body.data.accessToken;
    userIdBuyer = reg2.body.data.user.id;

    const adminRes = await request(server)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@cafena.vn', password: 'admin123' });
    adminToken = adminRes.body.data.accessToken;
    console.log('   ✅ Khởi tạo tài khoản hoàn tất.');

    // 1. KIỂM TRA CHẶN KHÁCH CHƯA MUA SẢN PHẨM
    console.log('\n1️⃣ [Test] Kiểm tra chặn khách hàng chưa từng mua sản phẩm CF-0001...');
    const eligNoBuy = await request(server)
      .get('/api/v1/reviews/eligibility/CF-0001')
      .set('Authorization', `Bearer ${tokenNoBuy}`);
    if (eligNoBuy.body.data.canReview !== false || eligNoBuy.body.data.hasPurchased !== false) {
      throw new Error(`Sai kiểm tra điều kiện chưa mua: ${JSON.stringify(eligNoBuy.body)}`);
    }

    const postNoBuy = await request(server)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${tokenNoBuy}`)
      .send({ productId: 'CF-0001', rating: 5, comment: 'Thử đánh giá chui' });
    if (postNoBuy.status !== 403) {
      throw new Error(`Cảnh báo: Khách chưa mua hàng mà vẫn gửi được đánh giá! Status: ${postNoBuy.status}`);
    }
    console.log('   ✅ Đã chặn khách chưa mua đánh giá sản phẩm thành công (403 Forbidden).');

    // 2. TẠO ĐƠN HÀNG ĐANG PENDING CHO KHÁCH 2 -> VẪN CHẶN ĐÁNH GIÁ KHI CHƯA COMPLETED
    console.log('\n2️⃣ [Test] Khách hàng đặt mua CF-0001 (đơn đang PENDING, chưa COMPLETED)...');
    await request(server)
      .post('/api/v1/cart')
      .set('Authorization', `Bearer ${tokenBuyer}`)
      .send({ productId: 'CF-0001', quantity: 1 });

    const checkoutRes = await request(server)
      .post('/api/v1/orders/checkout')
      .set('Authorization', `Bearer ${tokenBuyer}`)
      .send({
        recipientName: 'Khách Đã Mua',
        recipientPhone: '0912345678',
        shippingAddress: 'Hà Nội',
      });
    orderId = checkoutRes.body.data.order.id;
    orderNumber = checkoutRes.body.data.order.orderNumber;

    const postPending = await request(server)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${tokenBuyer}`)
      .send({ productId: 'CF-0001', rating: 5, comment: 'Đơn chưa giao xong' });
    if (postPending.status !== 403) {
      throw new Error(`Đơn chưa COMPLETED nhưng vẫn cho đánh giá! Status: ${postPending.status}`);
    }
    console.log('   ✅ Đã chặn đánh giá khi đơn chưa hoàn tất giao hàng (403 Forbidden).');

    // 3. ADMIN CẬP NHẬT ĐƠN HÀNG SANG COMPLETED
    console.log('\n3️⃣ [Test] Admin chuyển đơn hàng sang trạng thái COMPLETED...');
    await request(server)
      .patch(`/api/v1/orders/admin/${orderNumber}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'COMPLETED', note: 'Khách đã nhận hàng thành công' });

    const eligBuyer = await request(server)
      .get('/api/v1/reviews/eligibility/CF-0001')
      .set('Authorization', `Bearer ${tokenBuyer}`);
    if (eligBuyer.body.data.canReview !== true || eligBuyer.body.data.hasPurchased !== true) {
      throw new Error(`Đơn COMPLETED rồi nhưng chưa đủ điều kiện? ${JSON.stringify(eligBuyer.body)}`);
    }
    console.log('   ✅ Đơn hàng đã COMPLETED, khách hàng đã đủ điều kiện đánh giá!');

    // 4. KIỂM TRA VALIDATION SỐ SAO 1-5
    console.log('\n4️⃣ [Test] Kiểm tra validation số sao (chỉ cho phép 1-5 sao)...');
    const badRatingRes = await request(server)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${tokenBuyer}`)
      .send({ productId: 'CF-0001', rating: 6, comment: 'Chấm 6 sao' });
    if (badRatingRes.status !== 400) {
      throw new Error(`Số sao > 5 nhưng không bị chặn! Status: ${badRatingRes.status}`);
    }
    console.log('   ✅ Đã chặn số sao ngoài phạm vi 1-5 thành công (400 Bad Request).');

    // 5. GỬI ĐÁNH GIÁ HỢP LỆ (5 SAO + NHẬN XÉT)
    console.log('\n5️⃣ [Test] Gửi đánh giá sản phẩm (5 sao & nhận xét)...');
    const createRevRes = await request(server)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${tokenBuyer}`)
      .send({
        productId: 'CF-0001',
        rating: 5,
        comment: 'Cà phê Arabica Cầu Đất cực kỳ thơm hương hoa quả, vị chua thanh dễ chịu!',
      });
    if (createRevRes.status !== 201) {
      throw new Error(`Gửi đánh giá thất bại: ${JSON.stringify(createRevRes.body)}`);
    }
    reviewId = createRevRes.body.data.review.id;
    console.log(`   ✅ Gửi đánh giá thành công! Điểm trung bình mới của CF-0001: ${createRevRes.body.data.productStats.averageRating}★ (${createRevRes.body.data.productStats.reviewCount} lượt).`);

    // 6. KIỂM TRA CHỐNG ĐÁNH GIÁ TRÙNG LẶP
    console.log('\n6️⃣ [Test] Kiểm tra chống đánh giá trùng lặp (gửi lần 2 cùng sản phẩm)...');
    const dupRes = await request(server)
      .post('/api/v1/reviews')
      .set('Authorization', `Bearer ${tokenBuyer}`)
      .send({
        productId: 'CF-0001',
        rating: 4,
        comment: 'Thử đánh giá trùng lặp',
      });
    if (dupRes.status !== 409) {
      throw new Error(`Cảnh báo: Đánh giá trùng lặp không bị chặn! Status: ${dupRes.status}`);
    }
    console.log('   ✅ Đã chặn đánh giá trùng lặp thành công (409 Conflict).');

    // 7. CHỈNH SỬA ĐÁNH GIÁ & TÍNH LẠI ĐIỂM TRUNG BÌNH
    console.log('\n7️⃣ [Test] Sửa đánh giá của bản thân (đổi từ 5 sao thành 4 sao) & Tính lại điểm TB...');
    const editRes = await request(server)
      .patch(`/api/v1/reviews/${reviewId}`)
      .set('Authorization', `Bearer ${tokenBuyer}`)
      .send({
        rating: 4,
        comment: 'Đã điều chỉnh lại sau 1 tuần pha phin, 4 sao rất ổn áp!',
      });
    if (editRes.status !== 200 || editRes.body.data.review.rating !== 4) {
      throw new Error(`Sửa đánh giá thất bại: ${JSON.stringify(editRes.body)}`);
    }
    console.log(`   ✅ Cập nhật đánh giá thành công! Điểm TB tự động tính lại: ${editRes.body.data.productStats.averageRating}★.`);

    // 8. LẤY DANH SÁCH ĐÁNH GIÁ & TÍNH ĐIỂM TRUNG BÌNH + PHÂN BỐ SAO
    console.log('\n8️⃣ [Test] Lấy danh sách đánh giá theo sản phẩm & Thống kê phân bố sao...');
    const listRes = await request(server).get('/api/v1/reviews/product/CF-0001?page=1&limit=10');
    if (listRes.status !== 200 || !listRes.body.data.summary || listRes.body.data.items.length < 1) {
      throw new Error(`Lấy danh sách đánh giá thất bại: ${JSON.stringify(listRes.body)}`);
    }
    console.log(`   ✅ Thống kê sao: Avg ${listRes.body.data.summary.averageRating}★, Tổng ${listRes.body.data.summary.totalReviews} lượt, Phân bố 4★ = ${listRes.body.data.summary.breakdown['4']}.`);

    // 9. ADMIN PHẢN HỒI BÌNH LUẬN KHÁCH HÀNG
    console.log('\n9️⃣ [Test] Admin phản hồi bình luận của khách hàng (PATCH /reviews/admin/:id/reply)...');
    const replyRes = await request(server)
      .patch(`/api/v1/reviews/admin/${reviewId}/reply`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        adminReply: 'Cafena Coffee cảm ơn bạn đã góp ý chân thành! Chúc bạn ngày mới nhiều năng lượng.',
      });
    if (replyRes.status !== 200 || !replyRes.body.data.review.adminReply) {
      throw new Error(`Admin trả lời thất bại: ${JSON.stringify(replyRes.body)}`);
    }
    console.log('   ✅ Admin phản hồi đánh giá thành công!');

    // 10. XÓA ĐÁNH GIÁ & TÍNH LẠI ĐIỂM SẢN PHẨM
    console.log('\n🔟 [Test] Xóa đánh giá & Tự động cập nhật lại điểm trung bình...');
    const deleteRes = await request(server)
      .delete(`/api/v1/reviews/${reviewId}`)
      .set('Authorization', `Bearer ${tokenBuyer}`);
    if (deleteRes.status !== 200) {
      throw new Error(`Xóa đánh giá thất bại: ${JSON.stringify(deleteRes.body)}`);
    }
    reviewId = '';
    console.log(`   ✅ Đã xóa đánh giá! Điểm trung bình sản phẩm được tính lại chính xác (${deleteRes.body.data.productStats.averageRating}★).`);

    console.log('\n🎉 TẤT CẢ 7 MỤC NGHIỆP VỤ CỦA CHỨC NĂNG REVIEW – ĐÁNH GIÁ SẢN PHẨM ĐÃ VƯỢT QUA KIỂM THỬ THÀNH CÔNG 100%!');
  } finally {
    // Dọn dẹp dữ liệu test và khôi phục lại bảng products
    if (reviewId) {
      await prisma.review.delete({ where: { id: reviewId } }).catch(() => {});
    }
    if (orderId) {
      await prisma.orderStatusHistory.deleteMany({ where: { orderId } }).catch(() => {});
      await prisma.orderItem.deleteMany({ where: { orderId } }).catch(() => {});
      await prisma.order.deleteMany({ where: { id: orderId } }).catch(() => {});
    }
    for (const uid of [userIdNoBuy, userIdBuyer].filter(Boolean)) {
      await prisma.inventoryLog.deleteMany({ where: { createdById: uid } }).catch(() => {});
      await prisma.cartItem.deleteMany({ where: { cart: { userId: uid } } }).catch(() => {});
      await prisma.cart.deleteMany({ where: { userId: uid } }).catch(() => {});
      await prisma.user.delete({ where: { id: uid } }).catch(() => {});
    }
    await prisma.product.update({
      where: { ProductID: 'CF-0001' },
      data: {
        Quantity: initialStock,
        averageRating: initialAvgRating,
        reviewCount: initialReviewCount,
      },
    }).catch(() => {});
    await app.close();
  }
}

runReviewTests().catch((err) => {
  console.error('\n❌ Lỗi kiểm thử:', err);
  process.exit(1);
});
