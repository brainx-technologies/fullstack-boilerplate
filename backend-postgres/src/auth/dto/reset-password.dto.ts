import { IsString, MaxLength, MinLength } from 'class-validator';

export class ResetPasswordDto {
  /** Token from the reset link */
  @IsString()
  @MinLength(1)
  token: string;

  /** At least 8 characters */
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;
}
