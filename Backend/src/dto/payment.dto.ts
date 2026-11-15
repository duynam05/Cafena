import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { RefundStatus, TransactionStatus } from '@prisma/client';
import { PaginationDto } from './pagination.dto.js';

export class CreatePaymentRequestDto {
  @ApiProperty({
    example: 'ORD-20261110-1234',
    description: 'ID hoặc Mã đơn hàng (ORD-...) cần thanh toán',
  })
  @IsString()
  @IsNotEmpty({ message: 'Mã đơn hàng không được để trống' })
  orderIdOrNumber!: string;

  @ApiProperty({
    example: 'VNPAY',
    enum: ['COD', 'BANK_TRANSFER', 'VNPAY'],
    description: 'Phương thức thanh toán muốn sử dụng',
  })
  @IsString()
  @IsNotEmpty({ message: 'Phương thức thanh toán không được để trống' })
  paymentMethod!: string;

  @ApiPropertyOptional({
    example: 'vn',
    default: 'vn',
    description: 'Ngôn ngữ hiển thị trên cổng thanh toán VNPay (vn / en)',
  })
  @IsOptional()
  @IsString()
  locale?: string = 'vn';
}

export class SimulateVnpayCallbackDto {
  @ApiProperty({
    example: 'PAY-1794296000000-1234',
    description: 'Mã tham chiếu giao dịch (transactionRef / vnp_TxnRef)',
  })
  @IsString()
  @IsNotEmpty({ message: 'Mã tham chiếu giao dịch không được để trống' })
  transactionRef!: string;

  @ApiProperty({
    example: true,
    default: true,
    description: 'true = Giả lập thanh toán thành công (00), false = Giả lập thanh toán thất bại/hủy (24)',
  })
  @IsBoolean()
  isSuccess: boolean = true;

  @ApiPropertyOptional({
    example: false,
    default: false,
    description: 'true = Giả lập chữ ký bị giả mạo để test tính năng kiểm tra chữ ký HMAC-SHA512',
  })
  @IsOptional()
  @IsBoolean()
  tamperSignature?: boolean = false;
}

export class ConfirmBankTransferDto {
  @ApiPropertyOptional({
    example: 'FT2611099887766',
    description: 'Mã bút toán / giao dịch chuyển khoản ngân hàng nhận được',
  })
  @IsOptional()
  @IsString()
  gatewayTransId?: string;

  @ApiPropertyOptional({
    example: 'Đã nhận đủ tiền chuyển khoản vào tài khoản MBBank',
  })
  @IsOptional()
  @IsString()
  note?: string;
}

export class CreateRefundRequestDto {
  @ApiProperty({
    example: 'ORD-20261110-1234',
    description: 'ID hoặc Mã đơn hàng đã thanh toán cần yêu cầu hoàn tiền',
  })
  @IsString()
  @IsNotEmpty({ message: 'Mã đơn hàng không được để trống' })
  orderIdOrNumber!: string;

  @ApiProperty({
    example: 'Đơn hàng đã hủy sau khi thanh toán qua VNPay, vui lòng hoàn lại tiền giúp tôi.',
    description: 'Lý do yêu cầu hoàn tiền',
  })
  @IsString()
  @IsNotEmpty({ message: 'Lý do hoàn tiền không được để trống' })
  reason!: string;

  @ApiPropertyOptional({
    example: 'Ngân hàng TMCP Ngoại Thương Việt Nam (Vietcombank)',
    description: 'Tên ngân hàng nhận tiền hoàn trả',
  })
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiPropertyOptional({
    example: '0011001234567',
    description: 'Số tài khoản ngân hàng nhận hoàn tiền',
  })
  @IsOptional()
  @IsString()
  bankAccountNo?: string;

  @ApiPropertyOptional({
    example: 'NGUYEN VAN A',
    description: 'Tên chủ tài khoản nhận tiền',
  })
  @IsOptional()
  @IsString()
  bankAccountName?: string;
}

export class ProcessRefundDto {
  @ApiProperty({
    enum: RefundStatus,
    example: RefundStatus.COMPLETED,
    description: 'Trạng thái duyệt hoàn tiền: APPROVED, COMPLETED, REJECTED',
  })
  @IsEnum(RefundStatus, { message: 'Trạng thái hoàn tiền không hợp lệ' })
  status!: RefundStatus;

  @ApiPropertyOptional({
    example: 'Đã chuyển khoản hoàn lại tiền vào tài khoản khách hàng. Mã GD: RF-9988',
    description: 'Ghi chú xử lý của quản trị viên',
  })
  @IsOptional()
  @IsString()
  adminNote?: string;
}

export class QueryTransactionDto extends PaginationDto {
  @ApiPropertyOptional({
    enum: TransactionStatus,
    description: 'Lọc theo trạng thái giao dịch',
  })
  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;

  @ApiPropertyOptional({
    description: 'Lọc theo phương thức thanh toán (COD, BANK_TRANSFER, VNPAY)',
  })
  @IsOptional()
  @IsString()
  paymentMethod?: string;
}
