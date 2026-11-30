import bcrypt from "bcryptjs";
import { UserRepository } from "../domain/user/repository.js";
import { RefreshSessionRepository } from "../domain/refresh-session/repository.js";
import { PublicUser } from "../domain/user/entity.js";
import { ConflictError, UnauthorizedError } from "../domain/errors.js";
import { UserService, CreateUserService, AuthTokens } from "./types.js";
import {
  hashRefreshToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../lib/jwt.js";

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const createUserService: CreateUserService = (
  repository: UserRepository,
  sessions: RefreshSessionRepository
): UserService => {
  return {
    async register(email: string, password: string): Promise<PublicUser> {
      const existing = await repository.findByEmail(email);

      if (existing) {
        throw new ConflictError("User with this email already exists");
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await repository.create(email, passwordHash);

      return { id: user.id, email: user.email };
    },

    async login(
      email: string,
      password: string
    ): Promise<AuthTokens & { user: PublicUser }> {
      const user = await repository.findByEmail(email);

      if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new UnauthorizedError("Invalid email or password");
      }

      const accessToken = signAccessToken(user.id, user.email);
      const refreshToken = signRefreshToken(user.id);

      // Кожен вхід створює окрему сесію в БД (зберігаємо тільки хеш токена)
      await sessions.create({
        userId: user.id,
        tokenHash: hashRefreshToken(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      });

      return {
        accessToken,
        refreshToken,
        user: { id: user.id, email: user.email },
      };
    },

    async refresh(refreshToken: string): Promise<AuthTokens> {
      let userId: number;

      try {
        userId = verifyRefreshToken(refreshToken);
      } catch {
        throw new UnauthorizedError("Invalid refresh token");
      }

      const oldHash = hashRefreshToken(refreshToken);
      const session = await sessions.findByHash(oldHash);

      if (
        !session ||
        session.userId !== userId ||
        session.expiresAt <= new Date()
      ) {
        throw new UnauthorizedError("Invalid refresh token");
      }

      const user = await repository.findById(userId);

      if (!user) {
        throw new UnauthorizedError("Invalid refresh token");
      }

      const newRefreshToken = signRefreshToken(userId);

      const rotated = await sessions.rotate(
        oldHash,
        hashRefreshToken(newRefreshToken),
        new Date(Date.now() + REFRESH_TTL_MS)
      );

      if (!rotated) {
        throw new UnauthorizedError("Invalid refresh token");
      }

      return {
        accessToken: signAccessToken(user.id, user.email),
        refreshToken: newRefreshToken,
      };
    },

    async logout(refreshToken?: string): Promise<void> {
      if (!refreshToken) return;

      // Видаляємо тільки поточну сесію
      await sessions.deleteByHash(hashRefreshToken(refreshToken));
    },
  };
};