import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import { Role } from '../common/enums/role.enum.js';
import { hashPassword, verifyAgainstDummy, verifyPassword } from '../common/security/password.js';
import { generateOpaqueToken, hashToken } from '../common/security/tokens.js';
import { type JwtPayload } from '../common/types/authenticated-user.js';
import { type Env } from '../config/env.validation.js';
import { type UserEntity } from '../users/entities/user.entity.js';
import { UsersRepository } from '../users/users.repository.js';
import { type AuthResponseDto, type MessageResponseDto } from './dto/auth-response.dto.js';
import { type ChangePasswordDto } from './dto/change-password.dto.js';
import { type LoginDto } from './dto/login.dto.js';
import { type ResetPasswordDto } from './dto/reset-password.dto.js';
import { type SignupDto } from './dto/signup.dto.js';

const INVALID_CREDENTIALS = 'Invalid email or password';
const FORGOT_PASSWORD_MESSAGE = 'If that email is registered, a reset link has been sent';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async signup(dto: SignupDto): Promise<AuthResponseDto> {
    const user = await this.usersRepository.create({
      name: dto.name.trim(),
      email: dto.email.toLowerCase().trim(),
      passwordHash: await hashPassword(dto.password),
      role: Role.USER,
    });
    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const record = await this.usersRepository.findWithPasswordByEmail(
      dto.email.toLowerCase().trim(),
    );
    // Same message and the same bcrypt cost for "no such user" and "wrong password".
    const valid = record
      ? await verifyPassword(dto.password, record.passwordHash)
      : await verifyAgainstDummy(dto.password);
    if (!record || !valid) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }
    if (!record.user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }
    await this.usersRepository.updateLastLogin(record.user.id);
    return this.buildAuthResponse({ ...record.user, lastLoginAt: new Date() });
  }

  async me(userId: string): Promise<UserEntity> {
    const user = await this.usersRepository.findById(userId);
    if (!user) throw new UnauthorizedException();
    return user;
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<MessageResponseDto> {
    const record = await this.usersRepository.findWithPasswordById(userId);
    if (!record || !(await verifyPassword(dto.currentPassword, record.passwordHash))) {
      throw new BadRequestException('Current password is incorrect');
    }
    await this.usersRepository.updatePassword(userId, await hashPassword(dto.newPassword));
    return { message: 'Password changed' };
  }

  /**
   * Always returns the same message, whether or not the email exists. The raw token is
   * never returned or stored; only its SHA-256 hash is saved. There is no mailer in the
   * boilerplate, so in development the reset link is written to the log instead.
   */
  async forgotPassword(email: string): Promise<MessageResponseDto> {
    const user = await this.usersRepository.findByEmail(email.toLowerCase().trim());
    if (user && user.isActive) {
      const token = generateOpaqueToken();
      const minutes = this.config.get('PASSWORD_RESET_EXPIRES_MINUTES', { infer: true });
      await this.usersRepository.setPasswordResetToken(
        user.id,
        hashToken(token),
        new Date(Date.now() + minutes * 60_000),
      );
      // No mailer is included: replace this dev-only log with an email (e.g. @nestjs/mail).
      if (this.config.get('NODE_ENV', { infer: true }) === 'development') {
        const frontendUrl = this.config.get('FRONTEND_URL', { infer: true });
        this.logger.log(
          `[dev only] Password reset link: ${frontendUrl}/reset-password?token=${token}`,
        );
      }
    }
    return { message: FORGOT_PASSWORD_MESSAGE };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<MessageResponseDto> {
    const user = await this.usersRepository.findByValidResetTokenHash(hashToken(dto.token));
    if (!user) {
      throw new BadRequestException('Reset link is invalid or has expired');
    }
    // updatePassword also clears the reset token, so a link works only once.
    await this.usersRepository.updatePassword(user.id, await hashPassword(dto.password));
    return { message: 'Password has been reset' };
  }

  private async buildAuthResponse(user: UserEntity): Promise<AuthResponseDto> {
    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
    return { user, accessToken: await this.jwtService.signAsync(payload) };
  }
}
