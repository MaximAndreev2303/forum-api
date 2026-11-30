import { ConflictError, UnauthorizedError } from "../../domain/errors.js";
import type { AuthService, AuthServiceDeps } from "./auth.types.js";

export function createAuthService({
	users,
	sessions,
	passwords,
	tokens,
	refreshTtlMs,
}: AuthServiceDeps): AuthService {
	return {
		async register(email, password) {
			const existing = await users.findByEmail(email);

			if (existing) {
				throw new ConflictError("User with this email already exists");
			}

			const passwordHash = await passwords.hash(password);
			const user = await users.create(email, passwordHash);

			return { id: user.id, email: user.email };
		},

		async login(email, password) {
			const user = await users.findByEmail(email);

			if (!user || !(await passwords.verify(user.password, password))) {
				throw new UnauthorizedError("Invalid email or password");
			}

			const refreshToken = tokens.signRefresh(user.id);

			await sessions.create({
				userId: user.id,
				tokenHash: tokens.hash(refreshToken),
				expiresAt: new Date(Date.now() + refreshTtlMs),
			});

			return {
				accessToken: tokens.signAccess(user.id),
				refreshToken,
				user: { id: user.id, email: user.email },
			};
		},

		async refresh(refreshToken) {
			let userId: number;

			try {
				userId = tokens.verifyRefresh(refreshToken);
			} catch {
				throw new UnauthorizedError("Invalid refresh token");
			}

			const oldHash = tokens.hash(refreshToken);
			const session = await sessions.findByHash(oldHash);

			if (
				!session ||
				session.userId !== userId ||
				session.expiresAt <= new Date()
			) {
				throw new UnauthorizedError("Invalid refresh token");
			}

			const user = await users.findById(userId);

			if (!user) {
				throw new UnauthorizedError("Invalid refresh token");
			}

			const newRefreshToken = tokens.signRefresh(userId);

			const rotated = await sessions.rotate(
				oldHash,
				tokens.hash(newRefreshToken),
				new Date(Date.now() + refreshTtlMs),
			);

			if (!rotated) {
				throw new UnauthorizedError("Invalid refresh token");
			}

			return {
				accessToken: tokens.signAccess(user.id),
				refreshToken: newRefreshToken,
			};
		},

		async me(userId) {
			const user = await users.findById(userId);

			if (!user) {
				throw new UnauthorizedError("Unauthorized");
			}

			return { id: user.id, email: user.email };
		},

		async logout(refreshToken) {
			if (!refreshToken) return;

			await sessions.deleteByHash(tokens.hash(refreshToken));
		},
	};
}