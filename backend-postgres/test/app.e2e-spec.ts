import { Test } from '@nestjs/testing';
import { type NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';

import { PrismaService } from '../src/prisma/prisma.service.js';
import { setupApp } from '../src/setup-app.js';
import { useTestDatabase } from './test-env.js';

/**
 * Runs the real app against the `<DB_NAME>_test` database (see test/test-env.ts).
 * test/global-setup.ts creates it and applies the migrations first.
 */
describe('API (e2e)', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    useTestDatabase();

    // Imported after the env is set: ConfigModule validates the env when AppModule loads.
    const { AppModule } = await import('../src/app.module.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>();
    setupApp(app);
    await app.init();
    await app.get(PrismaService).user.deleteMany();
  });

  afterAll(async () => {
    await app?.close();
  });

  const credentials = { name: 'Jane Doe', email: 'jane@example.com', password: 'password123' };

  it('GET /api/v1/health reports the database as up', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(res.body.status).toBe('ok');
  });

  it('signup -> me -> login', async () => {
    const signup = await request(app.getHttpServer())
      .post('/api/v1/auth/signup')
      .send(credentials)
      .expect(201);
    expect(signup.body.user).toMatchObject({ email: credentials.email, role: 'user' });
    expect(signup.body.user).not.toHaveProperty('passwordHash');

    const me = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${signup.body.accessToken}`)
      .expect(200);
    expect(me.body.id).toBe(signup.body.user.id);

    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: credentials.email, password: credentials.password })
      .expect(200);
  });

  it('rejects a duplicate email with 409', async () => {
    await request(app.getHttpServer()).post('/api/v1/auth/signup').send(credentials).expect(409);
  });

  it('rejects signup that tries to set a role', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/signup')
      .send({ ...credentials, email: 'mallory@example.com', role: 'admin' })
      .expect(400);
    expect(res.body).toMatchObject({ statusCode: 400, path: '/api/v1/auth/signup' });
  });

  it('requires a token for protected routes', async () => {
    await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
  });

  it('does not let a normal user list users', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: credentials.email, password: credentials.password })
      .expect(200);
    await request(app.getHttpServer())
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(403);
  });

  it('signs out older tokens after a password change', async () => {
    const user = { name: 'Sam Lee', email: 'sam@example.com', password: 'password123' };
    const signup = await request(app.getHttpServer())
      .post('/api/v1/auth/signup')
      .send(user)
      .expect(201);
    const oldToken = signup.body.accessToken as string;

    // JWT iat has whole-second precision: wait so the change is in a later second.
    await new Promise((resolve) => setTimeout(resolve, 1100));
    await request(app.getHttpServer())
      .patch('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${oldToken}`)
      .send({ currentPassword: user.password, newPassword: 'newpassword456' })
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${oldToken}`)
      .expect(401);
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: user.email, password: 'newpassword456' })
      .expect(200);
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200);
  });
});
