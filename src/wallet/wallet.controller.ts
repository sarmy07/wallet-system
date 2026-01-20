import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  UseGuards,
} from '@nestjs/common';
import { WalletService } from './wallet.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';
import { FundWalletDto } from './dto/fund.wallet.dto';
import { DebitWalletDto } from './dto/debit.wallet.dto';
import { TransferDto } from './dto/transfer.dto';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { RoleGuard } from 'src/auth/guards/role.guard';
import { Roles } from 'src/auth/decorators/role.decorator';
import { userRole } from 'src/users/entities/user.entity';
import { QueryDto } from 'src/shared/pagination/queryDto';
import { StandardResponseDto } from 'src/shared/output/standard.response.dto';

@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Post()
  async create(@Body() createWalletDto: CreateWalletDto, @Req() req) {
    const wallet = await this.walletService.createWallet(
      createWalletDto,
      req.user,
    );
    if (!wallet) {
      return new StandardResponseDto(
        'error',
        'Error while creating wallet',
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'wallet created successfully',
      wallet,
    );
  }

  @Post('fund')
  async fundWallet(@Body() dto: FundWalletDto) {
    const wallet = await this.walletService.fundWallet(dto);
    if (!wallet) {
      return new StandardResponseDto(
        'error',
        'Error while funding wallet',
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'wallet funded successfully',
      wallet,
    );
  }

  @Post('transfer')
  async transfer(@Body() dto: TransferDto) {
    const tx = await this.walletService.transfer(dto);
    if (!tx) {
      return new StandardResponseDto(
        'error',
        'Error occured during transaction',
        null,
      );
    }
    return new StandardResponseDto('success', 'Transaction success', tx);
  }

  @Get()
  async findAll(dto: QueryDto) {
    const result = await this.walletService.findAll(dto);
    return new StandardResponseDto(
      'success',
      'Wallet fetched successfully',
      result.data,
      result.meta,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.walletService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateWalletDto: UpdateWalletDto) {
    return this.walletService.update(+id, updateWalletDto);
  }

  @UseGuards(AuthGuard, RoleGuard)
  @Roles(userRole.ADMIN)
  @Delete(':id')
  async remove(@Param('id') id: number, @Req() req) {
    const wallet = await this.walletService.remove(id, req.user);
    if (!wallet) {
      return new StandardResponseDto(
        'error',
        'Error while deleting wallet',
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'Wallet deleted successfully',
      wallet,
    );
  }
}
