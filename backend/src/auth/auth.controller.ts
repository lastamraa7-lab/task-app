import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { CurrentUser, AuthUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';


@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Бүртгүүлэх (Public). Анхны эрх USER' })
  @ApiResponse({ status: 201, description: 'Хэрэглэгч үүслээ (password_hash буцаахгүй)' })
  @ApiResponse({ status: 400, description: 'Validation алдаа / нууц үг таарахгүй' })
  @ApiResponse({ status: 409, description: 'Email давхардсан' })
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } }) // login rate limit: минутанд 5
  @HttpCode(200)
  @Post('login')
  @ApiOperation({ summary: 'Нэвтэрч JWT access token авах (Public)' })
  @ApiResponse({ status: 200, description: '{ accessToken, user: {id, name, email, role} }' })
  @ApiResponse({ status: 400, description: 'Validation алдаа' })
  @ApiResponse({ status: 401, description: 'Email эсвэл нууц үг буруу' })
  @ApiResponse({ status: 429, description: 'Хэт олон оролдлого' })
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ summary: 'Өөрийн мэдээлэл' })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 401, description: 'Token хүчингүй' })
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }
}
