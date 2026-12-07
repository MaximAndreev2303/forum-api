import type { RequestHandler } from "express";
import type { TokenService } from "../../services/auth/auth.types.js";
import { UnauthorizedError } from "../../shared/errors.js";
import { readAccessToken } from "../cookies/auth-cookie.js";

export function createRequireAuth(tokens: TokenService): RequestHandler {
	return (req, res, next) => {
		const token = readAccessToken(req);

		if (token === undefined) {
			next(new UnauthorizedError());
			return;
		}

		let userId: number;

		try {
			userId = tokens.verifyAccess(token);
		} catch {
			next(new UnauthorizedError());
			return;
		}

		res.locals.userId = userId;
		next();
	};
}
