import "dotenv/config";
import jwt from "jsonwebtoken";
import { createHash, randomUUID } from "node:crypto";

const accessSecret = process.env["JWT_SECRET"];
const refreshSecret = process.env["JWT_REFRESH_SECRET"];

if (!accessSecret) throw new Error("JWT_SECRET is not set");
if (!refreshSecret) throw new Error("JWT_REFRESH_SECRET is not set");

export function signAccessToken(userId: number, email: string): string {
  return jwt.sign({ email }, accessSecret!, {
    subject: String(userId),
    expiresIn: "15m",
  });
}

export function verifyAccessToken(token: string): { id: number; email: string } {
  const payload = jwt.verify(token, accessSecret!);

  if (
    typeof payload === "string" ||
    typeof payload.sub !== "string" ||
    typeof payload["email"] !== "string"
  ) {
    throw new Error("INVALID_ACCESS_TOKEN");
  }

  const id = Number(payload.sub);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("INVALID_ACCESS_TOKEN");
  }

  return { id, email: payload["email"] };
}

// jwtid: randomUUID() робить кожен refresh-токен унікальним
export function signRefreshToken(userId: number): string {
  return jwt.sign({ type: "refresh" }, refreshSecret!, {
    subject: String(userId),
    jwtid: randomUUID(),
    expiresIn: "7d",
  });
}

export function verifyRefreshToken(token: string): number {
  const payload = jwt.verify(token, refreshSecret!);

  if (
    typeof payload === "string" ||
    payload["type"] !== "refresh" ||
    typeof payload.sub !== "string"
  ) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }

  const userId = Number(payload.sub);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }

  return userId;
}


export function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}