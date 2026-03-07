import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class FundWalletDto {
  @IsNumber()
  amount: number;

  @IsNumber()
  walletId: number;

  @IsString()
  reference: string;
}
