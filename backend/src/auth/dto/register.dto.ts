import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Test User' })
  @IsString()
  @IsNotEmpty({ message: 'Нэр заавал байна' })
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: 'user@example.com' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'Email буруу байна' })
  @MaxLength(255)
  email: string;

  @ApiProperty({ example: 'UserPass123!', minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'Нууц үг 8-аас доошгүй тэмдэгттэй байна' })
  @MaxLength(72) // bcrypt-ийн хязгаар
  password: string;

  @ApiProperty({ example: 'UserPass123!' })
  @IsString()
  confirmPassword: string;
}
