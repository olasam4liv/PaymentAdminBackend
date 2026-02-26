import request from 'supertest';
import { prisma } from '../src/infrastructure/prisma';
import { redisClient } from '../src/infrastructure/redis';
import { createApp } from '../src/app';

const app = createApp();

const login = async () => {
  await request(app).post('/auth/register').send({
    email: 'payadmin@example.com',
    password: 'StrongPassword123',
    role: 'ADMIN'
  });

  const res = await request(app).post('/auth/login').send({
    email: 'payadmin@example.com',
    password: 'StrongPassword123'
  });

  return res.body.data.accessToken as string;
};

describe('Payments integration', () => {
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

  it('creates a payment', async () => {
    const token = await login();
    const res = await request(app)
      .post('/payments')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 500, currency: 'USD', description: 'Test payment' });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('PENDING');
  });
});
