import {
  IsEmail,
  IsNotEmpty,
  IsPhoneNumber,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(4)
  @MaxLength(30)
  username: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'رمز عبور باید حداقل ۸ کاراکتر باشد' })
  password: string;

  @IsEmail({}, { message: 'فرمت ایمیل معتبر نیست' })
  email: string;

  @IsString()
  @IsPhoneNumber('IR', {
    message: 'شماره موبایل باید ۱۱ رقم و با 09 شروع شود',
  })
  phone_number: string;
}
