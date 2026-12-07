import type { Request, Response } from "express";
import type { AuthService } from "../../services/auth/auth.types.js";
import { InvalidDataError, UnauthorizedError } from "../../shared/errors.js";
import {
	clearAuthCookies,
	readRefreshToken,
	setAuthCookies,
} from "../cookies/auth-cookie.js";

export interface AuthHandlers {
	register(req: Request, res: Response): Promise<void>;
	login(req: Request, res: Response): Promise<void>;
	refresh(req: Request, res: Response): Promise<void>;
	logout(req: Request, res: Response): Promise<void>;
	me(req: Request, res: Response): Promise<void>;
}

function readCredentials(req: Request): { email: string; password: string } {
	const { email, password } = req.body ?? {};

	if (
		typeof email !== "string" ||
		!email.trim() ||
		typeof password !== "string" ||
		!password
	) {
		throw new InvalidDataError("Email and password are required");
	}

	return { email: email.trim(), password };
}

export const createAuthHandlers = (service: AuthService): AuthHandlers => {
	return {
		async register(req, res) {
			const { email, password } = readCredentials(req);

			const user = await service.register(email, password);

			res.status(201).json(user);
		},

		async login(req, res) {
			const { email, password } = readCredentials(req);

			const { accessToken, refreshToken, user } = await service.login(
				email,
				password,
			);

			setAuthCookies(res, { accessToken, refreshToken });

			res.status(200).json(user);
		},

		async refresh(req, res) {
			const token = readRefreshToken(req);

			if (token === undefined) {
				throw new UnauthorizedError();
			}

			const tokens = await service.refresh(token);

			setAuthCookies(res, tokens);

			res.status(200).json({ message: "Tokens updated" });
		},

		async logout(req, res) {
			await service.logout(readRefreshToken(req));

			clearAuthCookies(res);

			res.status(200).json({ message: "Logged out" });
		},

		async me(_req, res) {
			const user = await service.me(res.locals.userId);

			res.status(200).json(user);
		},
	};
};
