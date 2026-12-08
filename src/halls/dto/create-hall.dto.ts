import { IsInt, IsNotEmpty, IsString, Length, Min } from 'class-validator';

export class CreateHallDto {
  @IsString()
  @IsNotEmpty()
  @Length(3, 50)
  name: string;

  @IsInt()
  @Min(1, { message: 'ظرفیت سالن باید حداقل ۱ نفر باشد' })
  capacity: number;
}
