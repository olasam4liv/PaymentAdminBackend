import { AppError } from '@utils/errors';
import { UserRepository } from './repository';

export class UserService {
  constructor(private readonly repo: UserRepository) {}

  async listUsers() {
    return this.repo.list();
  }

  async getUser(id: string) {
    const user = await this.repo.findById(id);
    if (!user) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }
    return user;
  }
}
