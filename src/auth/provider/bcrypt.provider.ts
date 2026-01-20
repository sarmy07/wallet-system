import { HashingProvider } from './hashing.provider';
import * as bcrypt from 'bcrypt';

export class BcryptProvider implements HashingProvider {
  async hashPassword(password: string) {
    return await bcrypt.hash(password, 10);
  }

  async comparePassword(password: string, hashPass: string): Promise<boolean> {
    return await bcrypt.compare(password, hashPass);
  }
}
