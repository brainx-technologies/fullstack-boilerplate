import { IsBoolean, IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

import { Role } from '../../common/enums/role.enum.js';

export class UpdateUserDto {
  /** Display name */
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name?: string;

  /** Admin only */
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  /** Admin only */
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
