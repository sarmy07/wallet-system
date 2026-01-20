import { Body, Controller, Param, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto } from './dtos/signup.dto';
import { SigninDto } from './dtos/signin.dto';
import { StandardResponseDto } from 'src/shared/output/standard.response.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  async signup(@Body() dto: SignupDto) {
    const user = await this.authService.signUp(dto);
    if (!user) {
      return new StandardResponseDto(
        'error',
        'Error occured while signing up',
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'user Signed up successfully',
      user,
    );
  }

  @Post('signin')
  async signin(@Body() dto: SigninDto) {
    const user = await this.authService.signin(dto);
    if (!user) {
      return new StandardResponseDto(
        'error',
        'Error occured while signing in',
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'user signed in successfully',
      user,
    );
  }

  @Post('logout')
  async logout(@Param('id') id: number) {
    const user = await this.authService.logout(id);
    if (!user) {
      return new StandardResponseDto(
        'error',
        'Error occured while logging out',
        null,
      );
    }
    return new StandardResponseDto('success', 'User logged out successfully');
  }
}
