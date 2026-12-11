import { ApiProperty } from '@nestjs/swagger';

import { UserEntity } from '../../users/entities/user.entity.js';

export class AuthResponseDto {
  @ApiProperty({ type: UserEntity })
  user: UserEntity;

  @ApiProperty({ description: 'JWT access token. Send as `Authorization: Bearer <token>`.' })
  accessToken: string;
}

export class MessageResponseDto {
  @ApiProperty({ example: 'Done' })
  message: string;
}
