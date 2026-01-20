import { Exclude } from 'class-transformer';
import { Transaction } from 'src/transaction/entities/transaction.entity';
import { Wallet } from 'src/wallet/entities/wallet.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum userRole {
  USER = 'user',
  ADMIN = 'admin',
}

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  email: string;

  @Column()
  password: string;

  @Column()
  firstname: string;

  @Column()
  lastname: string;

  @Column({ nullable: true })
  username: string;

  @Column({
    type: 'enum',
    enum: userRole,
    default: userRole.USER,
  })
  role: userRole;

  @Column({
    nullable: true,
  })
  @Exclude()
  refreshToken: string;

  @OneToOne(() => Wallet, (w) => w.user)
  wallet: Wallet;

  @OneToMany(() => Transaction, (tx) => tx.user)
  transaction: Transaction[];

  @CreateDateColumn()
  createdAt: Date;
}
