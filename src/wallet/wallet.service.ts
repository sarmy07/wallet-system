import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Wallet, walletStatus } from './entities/wallet.entity';
import { DataSource, Repository } from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { UsersService } from 'src/users/users.service';
import { TransactionService } from 'src/transaction/transaction.service';
import {
  Transaction,
  transactionStatus,
  transactionType,
} from 'src/transaction/entities/transaction.entity';
import { FundWalletDto } from './dto/fund.wallet.dto';
import { TransferDto } from './dto/transfer.dto';
import { QueryDto } from 'src/shared/pagination/queryDto';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet)
    private readonly repo: Repository<Wallet>,
    private readonly dataSource: DataSource,
    private readonly userService: UsersService,
    private readonly transactionService: TransactionService,
  ) {}

  async createWallet(dto: CreateWalletDto, userId: number) {
    const user = await this.userService.findOne(userId);
    if (!user) return false;

    const wallet = this.repo.create({
      ...dto,
      user,
    });
    return await this.repo.save(wallet);
  }

  async getWalletbyUserId(userId: number) {
    const wallet = await this.repo.findOne({
      where: {
        user: {
          id: userId,
        },
      },
      relations: {
        user: true,
      },
    });
    if (!wallet) throw new NotFoundException('wallet not found');
    return wallet;
  }

  async fundWallet(dto: FundWalletDto) {
    if (dto.amount <= 0) {
      throw new BadRequestException('amount must be greater than zero');
    }

    const existingTx = await this.transactionService.findByReference(
      dto.reference,
    );

    if (existingTx) {
      throw new BadRequestException('Duplicate transaction reference');
    }

    return await this.dataSource.transaction(async (manager) => {
      const walletRepo = manager.getRepository(Wallet);

      const wallet = await walletRepo.findOne({
        where: { id: dto.walletId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!wallet) throw new NotFoundException('wallet not found');

      if (wallet.status !== walletStatus.ACTIVE) {
        throw new BadRequestException('wallet is not active');
      }

      wallet.balance = Number(wallet.balance) + dto.amount;

      await walletRepo.save(wallet);

      await this.transactionService.create({
        wallet,
        amount: dto.amount,
        type: transactionType.FUND,
        status: transactionStatus.SUCCESSFUL,
        reference: dto.reference,
        description: 'wallet funding',
      });

      return {
        message: 'wallet funded successfully',
        balance: wallet.balance,
      };
    });
  }

  async transfer(dto: TransferDto) {
    if (dto.fromWalletId === dto.toWalletId) {
      throw new BadRequestException('you cannot transfer to the same wallet');
    }

    if (dto.amount <= 0) {
      throw new BadRequestException('amount must be greater than zero');
    }

    const existingTx = await this.transactionService.findByReference(
      dto.reference,
    );

    if (existingTx) {
      throw new BadRequestException('Duplicate transaction reference');
    }

    return await this.dataSource.transaction(async (manager) => {
      const walletRepo = manager.getRepository(Wallet);
      const transactionRepo = manager.getRepository(Transaction);

      const sender = await walletRepo.findOne({
        where: { id: dto.fromWalletId },
        relations: ['user'],
        lock: { mode: 'pessimistic_write' },
      });

      const receiver = await walletRepo.findOne({
        where: { id: dto.toWalletId },
        relations: ['user'],
        lock: { mode: 'pessimistic_write' },
      });

      if (!sender || !receiver) {
        throw new NotFoundException('sender/receiver wallet not found');
      }

      if (sender.status !== walletStatus.ACTIVE) {
        throw new BadRequestException('sender wallet is not active');
      }

      if (receiver.status !== walletStatus.ACTIVE) {
        throw new BadRequestException('receiver wallet is not active');
      }

      if (Number(sender.balance) < dto.amount) {
        throw new BadRequestException('insufficient funds');
      }

      sender.balance = Number(sender.balance) - dto.amount;
      receiver.balance = Number(receiver.balance) + dto.amount;

      await walletRepo.save([sender, receiver]);

      // await this.transactionService.create({
      //   wallet: sender,
      //   amount: dto.amount,
      //   type: transactionType.DEBIT,
      //   status: transactionStatus.SUCCESSFUL,
      //   reference: dto.reference,
      //   description: `Transferred to wallet ${dto.toWalletId}`,
      // });

      // await this.transactionService.create({
      //   wallet: receiver,
      //   amount: dto.amount,
      //   type: transactionType.CREDIT,
      //   status: transactionStatus.SUCCESSFUL,
      //   reference: dto.reference + '_credit',
      //   description: `Received from wallet ${dto.fromWalletId}`,
      // });

      await transactionRepo.save({
        wallet: sender,
        amount: dto.amount.toString(),
        type: transactionType.DEBIT,
        status: transactionStatus.SUCCESSFUL,
        reference: dto.reference,
        description: `Transferred to wallet ${dto.toWalletId}`,
      });

      await transactionRepo.save({
        wallet: receiver,
        amount: dto.amount.toString(),
        type: transactionType.CREDIT,
        status: transactionStatus.SUCCESSFUL,
        reference: dto.reference + '_credit',
        description: `Received from wallet ${dto.fromWalletId}`,
      });

      return {
        message: `Successfully transferred ${dto.amount} from ${sender.user.username} to ${receiver.user.username}`,
        senderBalance: sender.balance,
        receiverBalance: receiver.balance,
      };
    });
  }

  async freezeWallet(walletId: number, user: User) {
    const wallet = await this.repo.findOne({
      where: {
        id: walletId,
      },
    });
    if (!wallet) return false;

    if (user.role !== 'admin') {
      throw new UnauthorizedException(
        'you are not authorized to perform this action',
      );
    }

    wallet.status = walletStatus.FROZEN;
    return await this.repo.save(wallet);
  }

  async activateWallet(walletId: number, user: User) {
    const wallet = await this.repo.findOne({
      where: {
        id: walletId,
      },
    });
    if (!wallet) return false;

    if (user.role !== 'admin') {
      throw new UnauthorizedException(
        'you are not authorized to perform this action',
      );
    }

    wallet.status = walletStatus.ACTIVE;
    return await this.repo.save(wallet);
  }

  async findAll(dto: QueryDto) {
    const { page, limit } = dto;

    const skip = (page - 1) * limit;
    const [wallets, total] = await this.repo.findAndCount({
      take: limit,
      skip,
    });

    return {
      data: wallets,
      meta: {
        page,
        limit,
        total,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  findOne(id: number) {
    return `This action returns a #${id} wallet`;
  }

  update(id: number, dto: UpdateWalletDto) {
    return `This action updates a #${id} wallet`;
  }

  async remove(walletId: number, user: User) {
    const wallet = await this.repo.findOne({
      where: {
        id: walletId,
      },
    });
    if (!wallet) return false;

    if (user.role !== 'admin') {
      throw new UnauthorizedException('only admin can perform this action');
    }
    return await this.repo.delete(wallet);
  }
}
