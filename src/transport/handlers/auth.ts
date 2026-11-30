import type { Request, Response } from "express";
import { ConflictError, UnauthorizedError } from "../../domain/errors.js";
import type { AuthService } from "../../services/auth/auth.types.js";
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

export const createAuthHandlers = (service: AuthService): AuthHandlers => {
	return {
		async register(req, res) {
			const { email, password } = req.body ?? {};

			if (
				typeof email !== "string" ||
				!email.trim() ||
				typeof password !== "string" ||
				!password
			) {
				res.status(422).json({ message: "Email and password are required" });
				return;
			}

			try {
				const user = await service.register(email.trim(), password);
				res.status(201).json(user);
			} catch (error) {
				if (error instanceof ConflictError) {
					res.status(409).json({ message: error.message });
					return;
				}

				console.error(error);
				res.status(500).json({ message: "Failed to register user" });
			}
		},

		async login(req, res) {
			const { email, password } = req.body ?? {};

			if (
				typeof email !== "string" ||
				!email.trim() ||
				typeof password !== "string" ||
				!password
			) {
				res.status(422).json({ message: "Email and password are required" });
				return;
			}

			try {
				const { accessToken, refreshToken, user } = await service.login(
					email.trim(),
					password,
				);

				setAuthCookies(res, { accessToken, refreshToken });

				res.status(200).json(user);
			} catch (error) {
				if (error instanceof UnauthorizedError) {
					res.status(401).json({ message: error.message });
					return;
				}

				console.error(error);
				res.status(500).json({ message: "Failed to login" });
			}
		},

		async refresh(req, res) {
			const token = readRefreshToken(req);

			if (token === undefined) {
				res.status(401).json({ message: "Unauthorized" });
				return;
			}

			try {
				const tokens = await service.refresh(token);

				setAuthCookies(res, tokens);

				res.status(200).json({ message: "Tokens updated" });
			} catch (error) {
				if (error instanceof UnauthorizedError) {
					res.status(401).json({ message: "Unauthorized" });
					return;
				}

				console.error(error);
				res.status(500).json({ message: "Failed to refresh tokens" });
			}
		},

		async logout(req, res) {
			try {
				await service.logout(readRefreshToken(req));

				clearAuthCookies(res);

				res.status(200).json({ message: "Logged out" });
			} catch (error) {
				console.error(error);
				res.status(500).json({ message: "Failed to logout" });
			}
		},

		async me(_req, res) {
			try {
				const user = await service.me(res.locals.userId);
				res.status(200).json(user);
			} catch (error) {
				if (error instanceof UnauthorizedError) {
					res.status(401).json({ message: error.message });
					return;
				}

				console.error(error);
				res.status(500).json({ message: "Failed to fetch current user" });
			}
		},
	};
};