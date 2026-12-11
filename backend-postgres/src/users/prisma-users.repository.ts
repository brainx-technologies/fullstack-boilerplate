import { ConflictException, Injectable } from '@nestjs/common';

import { type Role } from '../common/enums/role.enum.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { type UserEntity } from './entities/user.entity.js';
import {
  type CreateUserData,
  type UpdateUserData,
  UsersRepository,
  type UserWithPassword,
} from './users.repository.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Columns returned to callers. Never includes the password or reset token. */
const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

type PublicUserRow = Prisma.UserGetPayload<{ select: typeof publicUserSelect }>;

function toEntity(row: PublicUserRow): UserEntity {
  // The Prisma enum values ('user' | 'admin') match the Role enum values.
  return { ...row, role: row.role as Role };
}

function isPrismaError(error: unknown, code: string): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

const UNIQUE_VIOLATION = 'P2002';
const RECORD_NOT_FOUND = 'P2025';

@Injectable()
export class PrismaUsersRepository extends UsersRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async create(data: CreateUserData): Promise<UserEntity> {
    try {
      const row = await this.prisma.user.create({ data, select: publicUserSelect });
      return toEntity(row);
    } catch (error) {
      if (isPrismaError(error, UNIQUE_VIOLATION)) {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }
  }

  async findById(id: string): Promise<UserEntity | null> {
    if (!UUID_PATTERN.test(id)) return null;
    const row = await this.prisma.user.findUnique({ where: { id }, select: publicUserSelect });
    return row ? toEntity(row) : null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const row = await this.prisma.user.findUnique({ where: { email }, select: publicUserSelect });
    return row ? toEntity(row) : null;
  }

  async findWithPasswordByEmail(email: string): Promise<UserWithPassword | null> {
    const row = await this.prisma.user.findUnique({
      where: { email },
      select: { ...publicUserSelect, passwordHash: true, passwordChangedAt: true },
    });
    if (!row) return null;
    const { passwordHash, passwordChangedAt, ...user } = row;
    return { user: toEntity(user), passwordHash, passwordChangedAt };
  }

  async findWithPasswordById(id: string): Promise<UserWithPassword | null> {
    if (!UUID_PATTERN.test(id)) return null;
    const row = await this.prisma.user.findUnique({
      where: { id },
      select: { ...publicUserSelect, passwordHash: true, passwordChangedAt: true },
    });
    if (!row) return null;
    const { passwordHash, passwordChangedAt, ...user } = row;
    return { user: toEntity(user), passwordHash, passwordChangedAt };
  }

  async findMany({ skip, take }: { skip: number; take: number }) {
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        select: publicUserSelect,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      this.prisma.user.count(),
    ]);
    return { items: rows.map(toEntity), total };
  }

  async update(id: string, data: UpdateUserData): Promise<UserEntity | null> {
    if (!UUID_PATTERN.test(id)) return null;
    try {
      const row = await this.prisma.user.update({ where: { id }, data, select: publicUserSelect });
      return toEntity(row);
    } catch (error) {
      if (isPrismaError(error, RECORD_NOT_FOUND)) return null;
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    if (!UUID_PATTERN.test(id)) return false;
    const result = await this.prisma.user.deleteMany({ where: { id } });
    return result.count === 1;
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: {
        passwordHash,
        passwordChangedAt: new Date(),
        resetTokenHash: null,
        resetTokenExpiresAt: null,
      },
    });
  }

  async setPasswordResetToken(id: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { resetTokenHash: tokenHash, resetTokenExpiresAt: expiresAt },
    });
  }

  async findByValidResetTokenHash(tokenHash: string): Promise<UserEntity | null> {
    const row = await this.prisma.user.findFirst({
      where: { resetTokenHash: tokenHash, resetTokenExpiresAt: { gt: new Date() } },
      select: publicUserSelect,
    });
    return row ? toEntity(row) : null;
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.prisma.user.update({ where: { id }, data: { lastLoginAt: new Date() } });
  }
}
