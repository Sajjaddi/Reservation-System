import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';
import { BookingStatus } from '../entities/booking.entity.js';

export class CreateBookingDto {
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @IsNumber()
  @Min(0)
  total_amount: number;

  @IsDateString()
  expires_at: string;

  @IsInt()
  @Min(1)
  user_id: number;

  @IsInt()
  @Min(1)
  screening_id: number;
}
