import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class VerifyPaymentDto {
  @ApiProperty({
    example: 'SIM-550e8400-e29b-41d4-a716-446655440000',
    description: 'Unique authority returned by POST /payments/initiate',
  })
  @IsString()
  @IsNotEmpty()
  authority: string;

  @ApiPropertyOptional({
    example: true,
    default: true,
    description:
      'Simulation flag: true simulates gateway approval (CONFIRMED), false simulates payment failure (booking stays PENDING for retry).',
  })
  @IsOptional()
  @IsBoolean()
  simulate_success?: boolean;
}
