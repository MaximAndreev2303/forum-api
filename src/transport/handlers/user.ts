import { Request, Response } from "express";
import { AuthTokens, UserService } from "../../services/types.js";
import { ConflictError, UnauthorizedError } from "../../domain/errors.js";
import { verifyAccessToken } from "../../lib/jwt.js";

export interface UserHandlers {
  register(req: Request, res: Response): Promise<void>;
  login(req: Request, res: Response): Promise<void>;
  refresh(req: Request, res: Response): Promise<void>;
  logout(req: Request, res: Response): Promise<void>;
  me(req: Request, res: Response): Promise<void>;
}

const secure = process.env["NODE_ENV"] === "production";

function setAuthCookies(res: Response, tokens: AuthTokens): void {
  res.cookie("accessToken", tokens.accessToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    maxAge: 15 * 60 * 1000,
    path: "/",
  });

  res.cookie("refreshToken", tokens.refreshToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/auth",
  });
}

export const createUserHandlers = (service: UserService): UserHandlers => {
  return {
    async register(req: Request, res: Response): Promise<void> {
      const { email, password } = req.body ?? {};

      if (
        typeof email !== "string" || !email.trim() ||
        typeof password !== "string" || !password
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

    async login(req: Request, res: Response): Promise<void> {
      const { email, password } = req.body ?? {};

      if (
        typeof email !== "string" || !email.trim() ||
        typeof password !== "string" || !password
      ) {
        res.status(422).json({ message: "Email and password are required" });
        return;
      }

      try {
        const { accessToken, refreshToken, user } = await service.login(
          email.trim(),
          password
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

    async refresh(req: Request, res: Response): Promise<void> {
      const token = req.cookies?.refreshToken;

      if (typeof token !== "string") {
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

    async logout(req: Request, res: Response): Promise<void> {
      try {
        const token = req.cookies?.refreshToken;

        await service.logout(typeof token === "string" ? token : undefined);

        res.clearCookie("accessToken", {
          httpOnly: true,
          secure,
          sameSite: "lax",
          path: "/",
        });

        res.clearCookie("refreshToken", {
          httpOnly: true,
          secure,
          sameSite: "lax",
          path: "/auth",
        });

        res.status(200).json({ message: "Logged out" });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to logout" });
      }
    },

    async me(req: Request, res: Response): Promise<void> {
      const token = req.cookies?.accessToken;

      if (typeof token !== "string") {
        res.status(401).json({ message: "Unauthorized" });
        return;
      }

      try {
        const user = verifyAccessToken(token);
        res.status(200).json(user);
      } catch {
        res.status(401).json({ message: "Unauthorized" });
      }
    },
  };
};