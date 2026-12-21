import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class InitiatePaymentDto {
  @ApiProperty({
    example: 1,
    description: 'ID of the PENDING booking to initiate payment for',
  })
  @IsInt()
  @Min(1)
  booking_id: number;
}
