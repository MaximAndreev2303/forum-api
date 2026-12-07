import { Temporal } from "@js-temporal/polyfill";
import type { RefreshSession } from "../domain/refresh-session/entity.js";
import type { RefreshSessionRepository } from "../domain/refresh-session/repository.js";
import type { Database } from "../prisma/db.js";

const toInstant = (date: Date) =>
	Temporal.Instant.fromEpochMilliseconds(date.getTime()) as never;

const toDate = (instant: { epochMilliseconds: number }) =>
	new Date(instant.epochMilliseconds);

export const createRefreshSessionRepository = (
	db: Database,
): RefreshSessionRepository => {
	return {
		async create(data) {
			await db.orm.public.RefreshSession.create({
				userId: data.userId,
				tokenHash: data.tokenHash,
				expiresAt: toInstant(data.expiresAt),
			});
		},

		async findByHash(hash: string): Promise<RefreshSession | undefined> {
			// biome-ignore lint/suspicious/noExplicitAny: тип рядка приходить з Prisma-контракту
			const session: any = await db.orm.public.RefreshSession.where({
				tokenHash: hash,
			}).first();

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
			const updated = await db.orm.public.RefreshSession.where({
				tokenHash: oldHash,
			}).update({
				tokenHash: newHash,
				expiresAt: toInstant(expiresAt),
			});

			return updated !== null && updated !== undefined;
		},

		async deleteByHash(hash) {
			await db.orm.public.RefreshSession.where({ tokenHash: hash }).delete();
		},
	};
};
