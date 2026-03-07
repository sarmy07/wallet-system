import { User } from 'src/users/entities/user.entity';
import { Wallet } from 'src/wallet/entities/wallet.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum transactionType {
  FUND = 'fund',
  CREDIT = 'credit',
  DEBIT = 'debit',
}

export enum transactionStatus {
  PENDING = 'pending',
  SUCCESSFUL = 'successful',
  FAILED = 'failed',
}

@Entity()
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: string;

  @Column({ type: 'enum', enum: transactionType })
  type: transactionType;

  @Column({ type: 'enum', enum: transactionStatus })
  status: transactionStatus;

  @Column()
  description: string;

  @Column({ unique: true })
  reference: string;

  @ManyToOne(() => User)
  user: User;

  @ManyToOne(() => Wallet, (w) => w.transactions)
  wallet: Wallet;

  @CreateDateColumn()
  createdAt: Date;
}
