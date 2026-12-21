import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsPhoneNumber, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'ali_rezaei', minLength: 4, maxLength: 30 })
  @IsString()
  @IsNotEmpty()
  @MinLength(4)
  @MaxLength(30)
  username: string;

  @ApiProperty({ example: '09123456789' })
  @IsString()
  @IsPhoneNumber('IR', {
    message: 'Phone number must be a valid Iranian mobile number (e.g. 09123456789)',
  })
  phone_number: string;

  @ApiProperty({ example: 'StrongPass123!', minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;
}
