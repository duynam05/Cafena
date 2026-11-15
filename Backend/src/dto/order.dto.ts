import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { PaginationDto } from './pagination.dto.js';

export class CreateOrderDto {
  @ApiPropertyOptional({
    example: '',
    description: 'ID địa chỉ đã lưu từ danh bạ người dùng (nếu truyền addressId, hệ thống tự điền thông tin người nhận & địa chỉ)',
  })
  @IsOptional()
  @IsString()
  addressId?: string;

  @ApiPropertyOptional({
    example: 'Nguyễn Văn A',
    description: 'Tên người nhận hàng (bắt buộc nếu không dùng addressId)',
  })
  @IsOptional()
  @IsString()
  recipientName?: string;

  @ApiPropertyOptional({
    example: '0901234567',
    description: 'Số điện thoại người nhận (bắt buộc nếu không dùng addressId)',
  })
  @IsOptional()
  @IsString()
  recipientPhone?: string;

  @ApiPropertyOptional({
    example: '123 Đường Cà Phê, Phường Bến Nghé, Quận 1, TP.HCM',
    description: 'Địa chỉ giao hàng chi tiết (bắt buộc nếu không dùng addressId)',
  })
  @IsOptional()
  @IsString()
  shippingAddress?: string;

  @ApiPropertyOptional({
    example: 'CAFENA20',
    description: 'Mã giảm giá / Voucher áp dụng (ví dụ: CAFENA20, FREESHIP, CAFENA50K)',
  })
  @IsOptional()
  @IsString()
  voucherCode?: string;

  @ApiPropertyOptional({
    example: 'Giao giờ hành chính, gọi trước khi đến',
    description: 'Ghi chú cho người giao hàng / cửa hàng',
  })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiPropertyOptional({
    example: 'COD',
    default: 'COD',
    description: 'Phương thức thanh toán: COD, VNPAY, MOMO, BANK_TRANSFER',
  })
  @IsOptional()
  @IsString()
  paymentMethod?: string = 'COD';
}

export class PreviewOrderDto {
  @ApiPropertyOptional({
    example: 'CAFENA20',
    description: 'Mã giảm giá muốn kiểm tra áp dụng thử với giỏ hàng hiện tại',
  })
  @IsOptional()
  @IsString()
  voucherCode?: string;
}

export class CancelOrderDto {
  @ApiPropertyOptional({
    example: 'Tôi muốn thay đổi địa chỉ nhận hàng / chọn sản phẩm khác',
    description: 'Lý do hủy đơn hàng',
  })
  @IsOptional()
  @IsString()
  cancelReason?: string;
}

export class UpdateOrderStatusDto {
  @ApiPropertyOptional({
    enum: OrderStatus,
    example: OrderStatus.CONFIRMED,
    description: 'Trạng thái mới của đơn hàng',
  })
  @IsOptional()
  @IsEnum(OrderStatus, { message: 'Trạng thái đơn hàng không hợp lệ' })
  status?: OrderStatus;

  @ApiPropertyOptional({
    enum: PaymentStatus,
    example: PaymentStatus.PAID,
    description: 'Trạng thái thanh toán mới',
  })
  @IsOptional()
  @IsEnum(PaymentStatus, { message: 'Trạng thái thanh toán không hợp lệ' })
  paymentStatus?: PaymentStatus;

  @ApiPropertyOptional({
    example: 'Đã đóng gói và bàn giao cho đơn vị vận chuyển',
    description: 'Ghi chú lịch sử chuyển trạng thái',
  })
  @IsOptional()
  @IsString()
  note?: string;
}

export class QueryOrderDto extends PaginationDto {
  @ApiPropertyOptional({
    enum: OrderStatus,
    description: 'Lọc theo trạng thái đơn hàng',
  })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @ApiPropertyOptional({
    description: 'Tìm kiếm theo mã đơn hàng (ORD-...), tên người nhận hoặc SĐT',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
