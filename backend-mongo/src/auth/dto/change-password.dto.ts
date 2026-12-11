import { IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  @MinLength(1)
  currentPassword: string;

  /** At least 8 characters */
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  newPassword: string;
}
