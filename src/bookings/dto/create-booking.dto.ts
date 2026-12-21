import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, ArrayUnique, IsArray, IsInt, Min } from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({ example: 1, description: 'Screening ID to reserve seats for' })
  @IsInt()
  @Min(1)
  screening_id: number;

  @ApiProperty({
    example: [1, 2],
    type: [Number],
    description: 'Unique list of seat IDs belonging to the screening hall',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  seat_ids: number[];
}
