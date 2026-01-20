import { IsNumber, IsString } from 'class-validator';

export class DebitWalletDto {
  @IsNumber()
  amount: number;

  @IsNumber()
  walletId: number;
}
