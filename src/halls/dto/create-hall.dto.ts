import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Length, Min } from 'class-validator';

export class CreateHallDto {
  @ApiProperty({ example: 'IMAX Hall 1', minLength: 3, maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @Length(3, 50)
  name: string;

  @ApiProperty({ example: 50, minimum: 1 })
  @IsInt()
  @Min(1, { message: 'Hall capacity must be at least 1' })
  capacity: number;
}
