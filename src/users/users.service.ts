import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { HashingProvider } from 'src/auth/provider/hashing.provider';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
    private readonly hashingProvider: HashingProvider,
  ) {}
  async create(dto: CreateUserDto) {
    const user = this.repo.create(dto);
    await this.repo.save(user);
    return user;
  }

  findAll() {
    return `This action returns all users`;
  }

  async findOne(id: number) {
    return await this.repo.findOne({
      where: {
        id,
      },
    });
  }

  async findByEmail(email: string) {
    return await this.repo.findOne({
      where: {
        email,
      },
    });
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }

  async findByUsername(username: string) {
    return await this.repo.findOne({
      where: {
        username,
      },
    });
  }

  async updateRefreshToken(userId: number, refreshToken: string | null) {
    const hashedToken = refreshToken
      ? await this.hashingProvider.hashPassword(refreshToken)
      : null;

    await this.repo.update(userId, {
      refreshToken: hashedToken,
    });
  }

  async generateUsernameForUsers(firstname: string, lastname: string) {
    const baseUsername = `${firstname.toLowerCase()}-${lastname.toLowerCase()}`;
    let finalUsername = baseUsername;

    while (
      await this.repo.findOne({
        where: {
          username: finalUsername,
        },
      })
    ) {
      finalUsername = `${baseUsername}_${Math.floor(Math.random() * 10)}`;
    }
    return finalUsername;
  }
}
