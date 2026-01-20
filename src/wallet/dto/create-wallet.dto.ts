import { IsString } from 'class-validator';
import { walletStatus } from '../entities/wallet.entity';

export class CreateWalletDto {
  @IsString()
  balance: number;

  @IsString()
  currency: string;

  @IsString()
  status: walletStatus;
}
