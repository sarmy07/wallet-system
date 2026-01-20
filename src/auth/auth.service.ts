import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { SignupDto } from './dtos/signup.dto';
import { UsersService } from 'src/users/users.service';
import { HashingProvider } from './provider/hashing.provider';
import { SigninDto } from './dtos/signin.dto';
import { JwtService } from '@nestjs/jwt';
import authConfig from './config/auth.config';
import type { ConfigType } from '@nestjs/config';
import { WalletService } from 'src/wallet/wallet.service';
import { walletStatus } from 'src/wallet/entities/wallet.entity';
import { RefreshTokenDto } from './dtos/refresh.token.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(authConfig.KEY)
    private readonly authConfiguration: ConfigType<typeof authConfig>,
    private readonly userService: UsersService,
    private readonly hashingProvider: HashingProvider,
    private readonly jwtService: JwtService,
    private readonly walletService: WalletService,
  ) {}

  async signUp(dto: SignupDto) {
    const exists = await this.userService.findByEmail(dto.email);
    if (exists) throw new ConflictException('email already in use');

    const hashPassword = await this.hashingProvider.hashPassword(dto.password);

    const username = await this.userService.generateUsernameForUsers(
      dto.firstname,
      dto.lastname,
    );

    const user = await this.userService.create({
      ...dto,
      password: hashPassword,
      username,
    });

    const wallet = await this.walletService.createWallet(
      {
        balance: 0,
        currency: 'NGN',
        status: walletStatus.ACTIVE,
      },
      user.id,
    );
    if (!wallet) throw new BadRequestException('Failed to create wallet');

    const { password, ...rest } = user;
    const { user: _, ...result } = wallet;

    return { user: rest, wallet: result };
  }

  async signin(dto: SigninDto) {
    const user = await this.userService.findByEmail(dto.email);
    if (!user) {
      throw new BadRequestException('user does not exits');
    }

    const isValid = await this.hashingProvider.comparePassword(
      user.password,
      dto.password,
    );
    if (!isValid) {
      throw new BadRequestException('invalid credentials');
    }

    const { accessToken, refreshToken } = await this.generateTokens(user);
    await this.userService.updateRefreshToken(user.id, refreshToken);

    const { password, ...rest } = user;
    return {
      user: rest,
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(dto: RefreshTokenDto) {
    try {
      const payload = await this.jwtService.verifyAsync(dto.refreshToken, {
        secret: this.authConfiguration.secret,
      });

      const user = await this.userService.findOne(payload.id);
      if (!user) throw new UnauthorizedException('invalid refresh token');

      const valid = await this.hashingProvider.comparePassword(
        user.refreshToken,
        dto.refreshToken,
      );
      if (!valid) throw new UnauthorizedException('invalid refresh token');

      const tokens = await this.generateTokens(user);

      await this.userService.updateRefreshToken(user.id, tokens.refreshToken);
      return tokens;
    } catch (error) {
      throw new UnauthorizedException('invalid refresh token');
    }
  }

  async logout(userId: number) {
    await this.userService.updateRefreshToken(userId, null);
    return { message: 'logged out successfully' };
  }

  private async generateTokens(user: any) {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.authConfiguration.secret,
        expiresIn: this.authConfiguration.expiresIn,
      }),

      this.jwtService.signAsync(payload, {
        secret: this.authConfiguration.refreshSecret,
        expiresIn: this.authConfiguration.refreshExpiresIn,
      }),
    ]);

    return { accessToken, refreshToken };
  }
}
