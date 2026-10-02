import bcrypt from "bcryptjs";

const ROUNDS = 11;

export const passwordHasher = {
  hash: (plain: string) => bcrypt.hash(plain, ROUNDS),
  verify: (plain: string, hash: string) => bcrypt.compare(plain, hash),
};
