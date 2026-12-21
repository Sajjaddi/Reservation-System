import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, ArrayUnique, IsArray, IsInt, IsString, Length, Max, Min } from 'class-validator';

export class GenerateSeatsDto {
  @ApiProperty({
    example: ['A', 'B', 'C'],
    type: [String],
    description: 'Row labels to generate seats for',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsString({ each: true })
  @Length(1, 2, { each: true })
  rows: string[];

  @ApiProperty({ example: 5, minimum: 1, maximum: 50 })
  @IsInt()
  @Min(1)
  @Max(50)
  seats_per_row: number;
}
