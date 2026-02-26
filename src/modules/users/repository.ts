import { prisma } from '@infra/prisma';

export class UserRepository {
  async list() {
    return prisma.user.findMany({
      select: { id: true, email: true, role: true, isActive: true, createdAt: true }
    });
  }

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, role: true, isActive: true, createdAt: true }
    });
  }
}
