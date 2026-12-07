import { createHash, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import type { TokenService } from "../services/auth/auth.types.js";

type TokenKind = "access" | "refresh";

export interface TokenServiceOptions {
	accessSecret: string;
	refreshSecret: string;
	accessTtlMs: number;
	refreshTtlMs: number;
}

export function createTokenService(options: TokenServiceOptions): TokenService {
	function sign(
		userId: number,
		type: TokenKind,
		secret: string,
		ttlMs: number,
	): string {
		return jwt.sign({ type }, secret, {
			algorithm: "HS256",
			subject: String(userId),
			expiresIn: Math.floor(ttlMs / 1000),
			jwtid: randomUUID(),
		});
	}

	function verify(
		token: string,
		type: TokenKind,
		secret: string,
		errorCode: string,
	): number {
		try {
			const data = jwt.verify(token, secret, { algorithms: ["HS256"] });
			if (
				typeof data === "string" ||
				data.type !== type ||
				typeof data.sub !== "string"
			) {
				throw new Error();
			}
			const userId = Number(data.sub);
			if (!Number.isSafeInteger(userId) || userId <= 0) {
				throw new Error();
			}
			return userId;
		} catch {
			throw new Error(errorCode);
		}
	}

	return {
		signAccess: (userId) =>
			sign(userId, "access", options.accessSecret, options.accessTtlMs),
		signRefresh: (userId) =>
			sign(userId, "refresh", options.refreshSecret, options.refreshTtlMs),
		verifyAccess: (token) =>
			verify(token, "access", options.accessSecret, "INVALID_ACCESS_TOKEN"),
		verifyRefresh: (token) =>
			verify(token, "refresh", options.refreshSecret, "INVALID_REFRESH_TOKEN"),
		hash: (token) => createHash("sha256").update(token).digest("hex"),
	};
}
