import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';

import { Role } from '../common/enums/role.enum.js';
import { type AuthenticatedUser } from '../common/types/authenticated-user.js';
import { type ListUsersQueryDto } from './dto/list-users-query.dto.js';
import { type UpdateUserDto } from './dto/update-user.dto.js';
import { type PaginatedUsers, type UserEntity } from './entities/user.entity.js';
import { UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findAll({ page, limit }: ListUsersQueryDto): Promise<PaginatedUsers> {
    const { items, total } = await this.usersRepository.findMany({
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items, total, page, limit };
  }

  async findOne(id: string, actor: AuthenticatedUser): Promise<UserEntity> {
    this.assertSelfOrAdmin(id, actor);
    return this.getByIdOrThrow(id);
  }

  async update(id: string, dto: UpdateUserDto, actor: AuthenticatedUser): Promise<UserEntity> {
    this.assertSelfOrAdmin(id, actor);
    if (actor.role !== Role.ADMIN && (dto.role !== undefined || dto.isActive !== undefined)) {
      throw new ForbiddenException('Only admins can change role or active status');
    }
    const updated = await this.usersRepository.update(id, dto);
    if (!updated) throw new NotFoundException('User not found');
    return updated;
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.usersRepository.delete(id);
    if (!deleted) throw new NotFoundException('User not found');
  }

  async getByIdOrThrow(id: string): Promise<UserEntity> {
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  private assertSelfOrAdmin(id: string, actor: AuthenticatedUser): void {
    if (actor.role !== Role.ADMIN && actor.id !== id) {
      throw new ForbiddenException('You can only access your own account');
    }
  }
}
