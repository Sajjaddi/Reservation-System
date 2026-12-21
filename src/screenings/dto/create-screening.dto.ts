import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNumber, Min } from 'class-validator';

export class CreateScreeningDto {
  @ApiProperty({ example: 1, description: 'Movie ID' })
  @IsInt()
  @Min(1)
  movie_id: number;

  @ApiProperty({ example: 1, description: 'Hall ID' })
  @IsInt()
  @Min(1)
  hall_id: number;

  @ApiProperty({ example: '2026-12-25T18:00:00.000Z' })
  @IsDateString()
  starts_at: string;

  @ApiProperty({ example: '2026-12-25T20:49:00.000Z' })
  @IsDateString()
  ends_at: string;

  @ApiProperty({ example: 150000, description: 'Ticket price per seat', minimum: 0 })
  @IsNumber()
  @Min(0)
  ticket_price: number;
}
