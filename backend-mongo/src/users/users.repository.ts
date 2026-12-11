import { type Role } from '../common/enums/role.enum.js';
import { type UserEntity } from './entities/user.entity.js';

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}

export interface UpdateUserData {
  name?: string;
  role?: Role;
  isActive?: boolean;
}

export interface UserWithPassword {
  user: UserEntity;
  passwordHash: string;
  /** When the password last changed. Tokens issued before this are rejected. */
  passwordChangedAt: Date | null;
}

/**
 * Persistence port for users. Services depend on this abstract class only, so the
 * database can change (Mongoose here, Prisma/Postgres in backend-postgres) without
 * touching services, controllers or DTOs.
 *
 * Contract for implementations:
 * - emails are stored lowercased; lookups receive an already-lowercased email
 * - an id that is not valid for the database returns null / false, never throws
 * - createUser throws ConflictException when the email is taken
 */
export abstract class UsersRepository {
  abstract create(data: CreateUserData): Promise<UserEntity>;
  abstract findById(id: string): Promise<UserEntity | null>;
  abstract findByEmail(email: string): Promise<UserEntity | null>;
  abstract findWithPasswordByEmail(email: string): Promise<UserWithPassword | null>;
  abstract findWithPasswordById(id: string): Promise<UserWithPassword | null>;
  abstract findMany(params: {
    skip: number;
    take: number;
  }): Promise<{ items: UserEntity[]; total: number }>;
  abstract update(id: string, data: UpdateUserData): Promise<UserEntity | null>;
  abstract delete(id: string): Promise<boolean>;
  /** Also clears any reset token and sets passwordChangedAt to now. */
  abstract updatePassword(id: string, passwordHash: string): Promise<void>;
  abstract setPasswordResetToken(id: string, tokenHash: string, expiresAt: Date): Promise<void>;
  abstract findByValidResetTokenHash(tokenHash: string): Promise<UserEntity | null>;
  abstract updateLastLogin(id: string): Promise<void>;
}
