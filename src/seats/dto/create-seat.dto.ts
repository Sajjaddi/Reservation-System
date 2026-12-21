import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Length, Min } from 'class-validator';

export class CreateSeatDto {
  @ApiProperty({ example: 'A', minLength: 1, maxLength: 2 })
  @IsNotEmpty()
  @Length(1, 2)
  @IsString()
  row_label: string;

  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1, { message: 'Seat number must be at least 1' })
  seat_number: number;

  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  hall_id: number;
}
