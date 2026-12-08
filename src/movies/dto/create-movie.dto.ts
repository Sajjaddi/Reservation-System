import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class CreateMovieDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsInt()
  @Min(1, { message: 'مدت زمان فیلم باید حداقل ۱ دقیقه باشد' })
  duration_minutes: number;
}
