import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class CreateMovieDto {
  @ApiProperty({ example: 'Interstellar', maxLength: 200 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiProperty({ example: 169, minimum: 1 })
  @IsInt()
  @Min(1, { message: 'Movie duration must be at least 1 minute' })
  duration_minutes: number;
}
