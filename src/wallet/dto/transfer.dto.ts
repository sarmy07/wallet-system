import { IsNumber, IsPositive, IsString } from 'class-validator';

export class TransferDto {
  @IsNumber()
  @IsPositive()
  amount: number;

  @IsNumber()
  fromWalletId: number;

  @IsNumber()
  toWalletId: number;

  @IsString()
  reference: string;
}
