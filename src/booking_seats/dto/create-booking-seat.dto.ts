import { IsInt, IsNumber, Min } from 'class-validator';

export class CreateBookingSeatDto {
  @IsNumber()
  @Min(0)
  price: number;

  @IsInt()
  @Min(1)
  booking_id: number;

  @IsInt()
  @Min(1)
  seat_id: number;

  @IsInt()
  @Min(1)
  screening_id: number;
}
