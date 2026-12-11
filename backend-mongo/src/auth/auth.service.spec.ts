import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { type ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import { Role } from '../common/enums/role.enum.js';
import { hashPassword } from '../common/security/password.js';
import { hashToken } from '../common/security/tokens.js';
import { type Env } from '../config/env.validation.js';
import { type UserEntity } from '../users/entities/user.entity.js';
import { type UsersRepository } from '../users/users.repository.js';
import { AuthService } from './auth.service.js';

const user: UserEntity = {
  id: 'user-1',
  name: 'Jane',
  email: 'jane@example.com',
  role: Role.USER,
  isActive: true,
  lastLoginAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

function createRepositoryMock() {
  return {
    create: vi.fn(),
    findById: vi.fn(),
    findByEmail: vi.fn(),
    findWithPasswordByEmail: vi.fn(),
    findWithPasswordById: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    updatePassword: vi.fn(),
    setPasswordResetToken: vi.fn(),
    findByValidResetTokenHash: vi.fn(),
    updateLastLogin: vi.fn(),
  } satisfies Record<keyof UsersRepository, ReturnType<typeof vi.fn>>;
}

describe('AuthService', () => {
  let repo: ReturnType<typeof createRepositoryMock>;
  let service: AuthService;
  const config = {
    get: vi.fn(
      (key: keyof Env) =>
        ({
          PASSWORD_RESET_EXPIRES_MINUTES: 30,
          NODE_ENV: 'test',
          FRONTEND_URL: 'https://app.test',
        })[key as string],
    ),
  } as unknown as ConfigService<Env, true>;

  beforeEach(() => {
    repo = createRepositoryMock();
    service = new AuthService(
      repo as unknown as UsersRepository,
      new JwtService({ secret: 'test-secret' }),
      config,
    );
  });

  it('signup always creates a plain user with a hashed password and a lowercased email', async () => {
    repo.create.mockResolvedValue(user);

    const result = await service.signup({
      name: 'Jane',
      email: 'JANE@Example.com',
      password: 'secret123',
    });

    const data = repo.create.mock.calls[0][0];
    expect(data.role).toBe(Role.USER);
    expect(data.email).toBe('jane@example.com');
    expect(data.passwordHash).not.toBe('secret123');
    expect(result.accessToken).toEqual(expect.any(String));
  });

  it('login rejects a wrong password with a generic message', async () => {
    repo.findWithPasswordByEmail.mockResolvedValue({
      user,
      passwordHash: await hashPassword('right-password'),
    });

    await expect(service.login({ email: user.email, password: 'wrong-password' })).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('login rejects an unknown email with the same message', async () => {
    repo.findWithPasswordByEmail.mockResolvedValue(null);

    await expect(
      service.login({ email: 'nobody@example.com', password: 'whatever1' }),
    ).rejects.toThrow('Invalid email or password');
  });

  it('forgotPassword stores only a hash of the token and never returns it', async () => {
    repo.findByEmail.mockResolvedValue(user);

    const result = await service.forgotPassword(user.email);

    expect(result).toEqual({ message: expect.any(String) });
    expect(JSON.stringify(result)).not.toMatch(/token/i);
    const [, storedHash, expiresAt] = repo.setPasswordResetToken.mock.calls[0];
    expect(storedHash).toMatch(/^[a-f0-9]{64}$/);
    expect((expiresAt as Date).getTime()).toBeGreaterThan(Date.now());
  });

  it('forgotPassword gives the same answer for unknown emails', async () => {
    repo.findByEmail.mockResolvedValue(null);

    await expect(service.forgotPassword('nobody@example.com')).resolves.toEqual({
      message: expect.any(String),
    });
    expect(repo.setPasswordResetToken).not.toHaveBeenCalled();
  });

  it('resetPassword looks the token up by its hash', async () => {
    repo.findByValidResetTokenHash.mockResolvedValue(user);

    await service.resetPassword({ token: 'raw-token', password: 'new-password' });

    expect(repo.findByValidResetTokenHash).toHaveBeenCalledWith(hashToken('raw-token'));
    expect(repo.updatePassword).toHaveBeenCalledWith(user.id, expect.any(String));
  });

  it('resetPassword rejects an invalid or expired token', async () => {
    repo.findByValidResetTokenHash.mockResolvedValue(null);

    await expect(service.resetPassword({ token: 'bad', password: 'new-password' })).rejects.toThrow(
      BadRequestException,
    );
  });
});
