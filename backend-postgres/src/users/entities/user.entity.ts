import { ApiProperty } from '@nestjs/swagger';

import { Role } from '../../common/enums/role.enum.js';

/**
 * The public shape of a user. Both backends (Mongo and Postgres) return exactly this,
 * so the frontend does not care which database is behind the API.
 */
export class UserEntity {
  @ApiProperty({ example: '3f1c2b9e-8a4d-4c6e-9b1a-2d3e4f5a6b7c', format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Jane Doe' })
  name: string;

  @ApiProperty({ example: 'jane@example.com' })
  email: string;

  @ApiProperty({ enum: Role, example: Role.USER })
  role: Role;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  lastLoginAt: Date | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;
}

export class PaginatedUsers {
  @ApiProperty({ type: [UserEntity] })
  items: UserEntity[];

  @ApiProperty({ example: 42 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;
}
