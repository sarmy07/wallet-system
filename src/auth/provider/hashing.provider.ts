export abstract class HashingProvider {
  abstract hashPassword(password: string);

  abstract comparePassword(
    password: string,
    hashPass: string,
  ): Promise<boolean>;
}
