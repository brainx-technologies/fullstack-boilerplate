import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

/** Public signup. There is deliberately no `role` field: new users are always `user`. */
export class SignupDto {
  /** Display name */
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  /** Email address (stored lowercased) */
  @IsEmail()
  @MaxLength(254)
  email: string;

  /** At least 8 characters */
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;
}
