import request from 'supertest';
import { prisma } from '../src/infrastructure/prisma';
import { redisClient } from '../src/infrastructure/redis';
import { createApp } from '../src/app';

const app = createApp();

describe('Auth integration', () => {
  beforeAll(async () => {
    await prisma.refreshToken.deleteMany();
    await prisma.auditLog.deleteMany();
    await prisma.transaction.deleteMany();
    await prisma.payment.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await redisClient.quit();
  });

  it('registers and logs in', async () => {
    const register = await request(app).post('/auth/register').send({
      email: 'admin@example.com',
      password: 'StrongPassword123'
    });

    expect(register.status).toBe(201);

    const login = await request(app).post('/auth/login').send({
      email: 'admin@example.com',
      password: 'StrongPassword123'
    });

    expect(login.status).toBe(200);
    expect(login.body.data.accessToken).toBeDefined();
  });
});
