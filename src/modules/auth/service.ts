import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '@config/env';
import { AppError } from '@utils/errors';
import type { Role } from '@modules/roles/types';
import { AuthRepository } from './repository';

export class AuthService {
  constructor(private readonly repo: AuthRepository) {}

  async register(email: string, password: string, role?: Role) {
    const existing = await this.repo.findUserByEmail(email);
    if (existing) {
      throw new AppError('Email already exists', 409, 'EMAIL_EXISTS');
    }

    const totalUsers = await this.repo.countUsers();
    const assignedRole = totalUsers === 0 ? 'SUPER_ADMIN' : role || 'ADMIN';
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await this.repo.createUser(email, passwordHash, assignedRole as Role);
    return { id: user.id, email: user.email, role: user.role };
  }

  async login(email: string, password: string) {
    const user = await this.repo.findUserByEmail(email);
    if (!user || !user.isActive) {
      throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
    }

    const { accessToken, refreshToken, refreshTokenHash, refreshExpiry } = this.generateTokens(user.id, user.role);
    await this.repo.createRefreshToken(user.id, refreshTokenHash, refreshExpiry);

    return {
      user: { id: user.id, email: user.email, role: user.role },
      accessToken,
      refreshToken
    };
  }

  async refresh(oldToken: string) {
    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(oldToken, env.JWT_REFRESH_SECRET) as jwt.JwtPayload;
    } catch {
      throw new AppError('Invalid refresh token', 401, 'INVALID_TOKEN');
    }

    const tokenHash = this.hashToken(oldToken);
    const stored = await this.repo.findRefreshTokenByHash(tokenHash);
    if (!stored) {
      throw new AppError('Refresh token revoked', 401, 'TOKEN_REVOKED');
    }

    // Rotate refresh tokens to reduce replay risk.
    await this.repo.revokeRefreshToken(stored.id);
    const userId = payload.sub as string;
    const role = payload.role as Role;

    const { accessToken, refreshToken, refreshTokenHash, refreshExpiry } = this.generateTokens(userId, role);
    await this.repo.createRefreshToken(userId, refreshTokenHash, refreshExpiry);

    return { accessToken, refreshToken };
  }

  async logout(refreshToken: string) {
    const tokenHash = this.hashToken(refreshToken);
    const stored = await this.repo.findRefreshTokenByHash(tokenHash);
    if (stored) {
      await this.repo.revokeRefreshToken(stored.id);
    }
  }

  private generateTokens(userId: string, role: Role) {
    const accessToken = jwt.sign({ sub: userId, role }, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_TTL as jwt.SignOptions['expiresIn']
    });

    const refreshToken = jwt.sign({ sub: userId, role, jti: crypto.randomUUID() }, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_TTL as jwt.SignOptions['expiresIn']
    });

    const refreshTokenHash = this.hashToken(refreshToken);
    const refreshExpiry = new Date(Date.now() + this.parseExpiry(env.JWT_REFRESH_TTL));

    return { accessToken, refreshToken, refreshTokenHash, refreshExpiry };
  }

  private hashToken(token: string) {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private parseExpiry(ttl: string): number {
    const match = ttl.match(/^(\d+)([smhd])$/);
    if (!match) {
      return 7 * 24 * 60 * 60 * 1000;
    }
    const value = Number(match[1]);
    const unit = match[2];
    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000
    };
    return value * multipliers[unit];
  }
}
