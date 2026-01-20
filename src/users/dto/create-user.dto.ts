import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { CreateWalletDto } from 'src/wallet/dto/create-wallet.dto';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  firstname: string;

  @IsString()
  @IsNotEmpty()
  lastname: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsOptional()
  username: string;
}
