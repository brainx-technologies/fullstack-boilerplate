import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { type AuthenticatedUser, type JwtPayload } from '../../common/types/authenticated-user.js';
import { type Env } from '../../config/env.validation.js';
import { UsersRepository } from '../../users/users.repository.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService<Env, true>,
    private readonly usersRepository: UsersRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get('JWT_SECRET', { infer: true }),
    });
  }

  /**
   * Runs after the signature and expiry are verified. Re-reads the user so that deleted
   * or deactivated accounts, role changes and password changes take effect without
   * waiting for expiry.
   */
  async validate(payload: JwtPayload & { iat?: number }): Promise<AuthenticatedUser> {
    const record = await this.usersRepository.findWithPasswordById(payload.sub);
    if (!record || !record.user.isActive) {
      throw new UnauthorizedException();
    }
    // A password change or reset signs out every token issued before it.
    // iat has whole-second precision, so compare in seconds.
    const changedAt = record.passwordChangedAt;
    if (changedAt && (payload.iat ?? 0) < Math.floor(changedAt.getTime() / 1000)) {
      throw new UnauthorizedException('Session expired, please log in again');
    }
    const { user } = record;
    return { id: user.id, email: user.email, role: user.role };
  }
}
