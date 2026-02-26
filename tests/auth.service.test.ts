import { AuthService } from '../src/modules/auth/service';
import { AuthRepository } from '../src/modules/auth/repository';

const repo: jest.Mocked<AuthRepository> = {
  findUserByEmail: jest.fn(),
  findUserById: jest.fn(),
  createUser: jest.fn(),
  countUsers: jest.fn(),
  createRefreshToken: jest.fn(),
  findRefreshTokenByHash: jest.fn(),
  revokeRefreshToken: jest.fn()
};

describe('AuthService', () => {
  it('registers first user as super admin', async () => {
    repo.findUserByEmail.mockResolvedValue(null as any);
    repo.countUsers.mockResolvedValue(0);
    repo.createUser.mockResolvedValue({ id: '1', email: 'a@b.com', role: 'SUPER_ADMIN' } as any);

    const service = new AuthService(repo);
    const result = await service.register('a@b.com', 'StrongPassword123');

    expect(result.role).toBe('SUPER_ADMIN');
  });
});
