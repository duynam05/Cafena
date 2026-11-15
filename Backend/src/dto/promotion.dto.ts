import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { DiscountType, VoucherTargetType } from '@prisma/client';
import { PaginationDto } from './pagination.dto.js';

export class CreatePromotionDto {
  @ApiProperty({ example: 'SUMMER25', description: 'Mã giảm giá duy nhất (tự động viết hoa)' })
  @IsString()
  @IsNotEmpty({ message: 'Mã giảm giá không được để trống' })
  code!: string;

  @ApiPropertyOptional({ example: 'Giảm 25% mừng khai trương mùa hè (tối đa 120.000đ)' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: DiscountType, example: DiscountType.PERCENTAGE })
  @IsEnum(DiscountType, { message: 'Loại giảm giá không hợp lệ' })
  discountType!: DiscountType;

  @ApiProperty({ example: 25, description: 'Giá trị giảm (% hoặc số tiền VNĐ)' })
  @Type(() => Number)
  @IsNumber()
  @Min(0, { message: 'Giá trị giảm không được âm' })
  discountValue!: number;

  @ApiPropertyOptional({ example: 120000, description: 'Số tiền giảm tối đa (áp dụng cho PERCENTAGE)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxDiscountAmount?: number;

  @ApiPropertyOptional({ example: 150000, default: 0, description: 'Giá trị đơn hàng tối thiểu để được áp dụng' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minOrderAmount?: number = 0;

  @ApiPropertyOptional({ example: 500, description: 'Tổng số lượt sử dụng tối đa toàn hệ thống (bỏ trống = không giới hạn)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  usageLimit?: number;

  @ApiPropertyOptional({ example: 1, default: 1, description: 'Số lượt sử dụng tối đa cho mỗi khách hàng' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxUsagePerUser?: number = 1;

  @ApiPropertyOptional({
    enum: VoucherTargetType,
    default: VoucherTargetType.ALL,
    description: 'Đối tượng áp dụng: ALL, NEW_CUSTOMER, SPECIFIC_USERS, SPECIFIC_CATEGORIES, SPECIFIC_PRODUCTS',
  })
  @IsOptional()
  @IsEnum(VoucherTargetType)
  targetType?: VoucherTargetType = VoucherTargetType.ALL;

  @ApiPropertyOptional({ type: [String], description: 'Danh sách ID người dùng được áp dụng (khi targetType = SPECIFIC_USERS)' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetUserIds?: string[];

  @ApiPropertyOptional({ type: [String], description: 'Danh sách ID danh mục được áp dụng (khi targetType = SPECIFIC_CATEGORIES)' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetCategoryIds?: string[];

  @ApiPropertyOptional({ type: [String], description: 'Danh sách ProductID được áp dụng (khi targetType = SPECIFIC_PRODUCTS)' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetProductIds?: string[];

  @ApiPropertyOptional({ example: '2026-01-01T00:00:00.000Z', description: 'Ngày bắt đầu áp dụng' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ example: '2026-12-31T23:59:59.000Z', description: 'Ngày hết hạn áp dụng' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ example: true, default: true, description: 'Trạng thái kích hoạt mã' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}

export class UpdatePromotionDto extends PartialType(CreatePromotionDto) {}

export class ValidatePromotionDto {
  @ApiProperty({ example: 'CAFENA20', description: 'Mã giảm giá cần kiểm tra hợp lệ với giỏ hàng hiện tại' })
  @IsString()
  @IsNotEmpty({ message: 'Mã giảm giá không được để trống' })
  code!: string;
}

export class ApplyPromotionToOrderDto {
  @ApiProperty({ example: 'CAFENA20', description: 'Mã giảm giá cần áp dụng' })
  @IsString()
  @IsNotEmpty({ message: 'Mã giảm giá không được để trống' })
  code!: string;

  @ApiProperty({ example: 'ORD-20261111-1234', description: 'ID hoặc Mã đơn hàng (trạng thái PENDING / UNPAID) cần áp dụng mã' })
  @IsString()
  @IsNotEmpty({ message: 'Mã đơn hàng không được để trống' })
  orderIdOrNumber!: string;
}

export class QueryPromotionDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Từ khóa tìm kiếm theo mã code hoặc mô tả' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: DiscountType, description: 'Lọc theo loại giảm giá' })
  @IsOptional()
  @IsEnum(DiscountType)
  discountType?: DiscountType;

  @ApiPropertyOptional({ enum: VoucherTargetType, description: 'Lọc theo đối tượng áp dụng' })
  @IsOptional()
  @IsEnum(VoucherTargetType)
  targetType?: VoucherTargetType;

  @ApiPropertyOptional({ description: 'Lọc theo trạng thái kích hoạt (true / false)' })
  @IsOptional()
  @Transform(({ value }) => (value === 'true' || value === true ? true : value === 'false' || value === false ? false : undefined))
  @IsBoolean()
  isActive?: boolean;
}
