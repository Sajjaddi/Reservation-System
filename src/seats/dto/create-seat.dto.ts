import { IsInt, IsNotEmpty, IsString, Length, Min } from 'class-validator';

export class CreateSeatDto {
  @IsNotEmpty()
  @Length(1, 2)
  @IsString()
  row_label: string;

  @IsInt()
  @Min(1, { message: 'حداقل ۱ شماره باید به این صندلی تعلق بگیرد' })
  seat_number: number;

  @IsInt()
  @Min(1)
  hall_id: number;
}
