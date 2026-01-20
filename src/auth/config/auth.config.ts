import { registerAs } from '@nestjs/config';

export default registerAs('auth', () => ({
  secret: process.env.JWT_SECRET,
  expiresIn: parseInt(process.env.JWT_EXPIRES_IN ?? '15m'),
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  refreshExpiresIn: parseInt(process.env.JWT_REFRESH_EXPIRES_IN ?? '7d'),
}));
