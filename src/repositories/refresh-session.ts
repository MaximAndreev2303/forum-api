import { Temporal } from "@js-temporal/polyfill";
import { db } from "../prisma/db.js";
import { RefreshSession } from "../domain/refresh-session/entity.js";
import { RefreshSessionRepository } from "../domain/refresh-session/repository.js";

// Date -> Temporal.Instant, який очікує Prisma 8
const toInstant = (date: Date) =>
  Temporal.Instant.fromEpochMilliseconds(date.getTime()) as never;

// Temporal.Instant з БД -> звичайний Date
const toDate = (instant: { epochMilliseconds: number }) =>
  new Date(instant.epochMilliseconds);

export const createRefreshSessionRepository = (): RefreshSessionRepository => {
  return {
    async create(data) {
      await db.orm.public.RefreshSession.create({
        userId: data.userId,
        tokenHash: data.tokenHash,
        expiresAt: toInstant(data.expiresAt),
      });
    },

    async findByHash(hash: string): Promise<RefreshSession | undefined> {
      const session: any = await db.orm.public.RefreshSession
        .where({ tokenHash: hash })
        .first();

      if (!session) return undefined;

      return {
        id: session.id,
        userId: session.userId,
        tokenHash: session.tokenHash,
        expiresAt: toDate(session.expiresAt),
        createdAt: toDate(session.createdAt),
      };
    },

    async rotate(oldHash, newHash, expiresAt) {
      const updated = await db.orm.public.RefreshSession
        .where({ tokenHash: oldHash })
        .update({
          tokenHash: newHash,
          expiresAt: toInstant(expiresAt),
        });

      return updated !== null && updated !== undefined;
    },

    async deleteByHash(hash) {
      // Видаляємо тільки сесію з цим хешем — інші сесії користувача не чіпаємо
      await db.orm.public.RefreshSession.where({ tokenHash: hash }).delete();
    },
  };
};