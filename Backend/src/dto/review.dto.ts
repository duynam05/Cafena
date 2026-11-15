import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PaginationDto } from './pagination.dto.js';

export class CreateReviewDto {
  @ApiProperty({
    example: 'CF-0001',
    description: 'Mã sản phẩm (ProductID) cần đánh giá',
  })
  @IsString()
  @IsNotEmpty({ message: 'Mã sản phẩm không được để trống' })
  productId!: string;

  @ApiProperty({
    example: 5,
    minimum: 1,
    maximum: 5,
    description: 'Điểm đánh giá từ 1 đến 5 sao',
  })
  @Type(() => Number)
  @IsInt({ message: 'Số sao phải là số nguyên từ 1 đến 5' })
  @Min(1, { message: 'Điểm đánh giá thấp nhất là 1 sao' })
  @Max(5, { message: 'Điểm đánh giá cao nhất là 5 sao' })
  rating!: number;

  @ApiPropertyOptional({
    example: 'Cà phê rất thơm, hậu vị ngọt dịu, rang vừa chuẩn gu phin Việt Nam!',
    description: 'Nội dung nhận xét chi tiết về sản phẩm',
  })
  @IsOptional()
  @IsString()
  comment?: string;

  @ApiPropertyOptional({
    example: ['https://example.com/review-photo.jpg'],
    type: [String],
    description: 'Danh sách đường dẫn ảnh đính kèm đánh giá',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];
}

export class UpdateReviewDto {
  @ApiPropertyOptional({
    example: 4,
    minimum: 1,
    maximum: 5,
    description: 'Cập nhật lại số sao (1-5)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Số sao phải là số nguyên từ 1 đến 5' })
  @Min(1, { message: 'Điểm đánh giá thấp nhất là 1 sao' })
  @Max(5, { message: 'Điểm đánh giá cao nhất là 5 sao' })
  rating?: number;

  @ApiPropertyOptional({
    example: 'Đã uống thử thêm vài lần, rất hài lòng với hương vị caramel.',
    description: 'Cập nhật nội dung nhận xét',
  })
  @IsOptional()
  @IsString()
  comment?: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'Cập nhật danh sách ảnh đính kèm',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];
}

export class AdminReplyReviewDto {
  @ApiProperty({
    example: 'Cafena cảm ơn bạn đã tin tưởng và ủng hộ! Chúc bạn có những tách cà phê thật ngon mỗi sáng.',
    description: 'Nội dung phản hồi từ Quản trị viên / Nhân viên cửa hàng',
  })
  @IsString()
  @IsNotEmpty({ message: 'Nội dung phản hồi không được để trống' })
  adminReply!: string;
}

export class QueryReviewDto extends PaginationDto {
  @ApiPropertyOptional({
    example: 5,
    description: 'Lọc đánh giá theo số sao (1, 2, 3, 4, 5)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @ApiPropertyOptional({
    example: 'newest',
    enum: ['newest', 'oldest', 'highest', 'lowest'],
    default: 'newest',
    description: 'Sắp xếp đánh giá: newest, oldest, highest, lowest',
  })
  @IsOptional()
  @IsString()
  sortBy?: 'newest' | 'oldest' | 'highest' | 'lowest' = 'newest';

  @ApiPropertyOptional({
    example: false,
    description: 'Chỉ hiển thị các đánh giá có kèm hình ảnh',
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  hasImages?: boolean;
}
