import { RefreshSession } from "./entity.js";

export interface NewRefreshSession {
  userId: number;
  tokenHash: string;
  expiresAt: Date;
}

export interface RefreshSessionRepository {
  create(data: NewRefreshSession): Promise<void>;
  findByHash(hash: string): Promise<RefreshSession | undefined>;
  rotate(oldHash: string, newHash: string, expiresAt: Date): Promise<boolean>;
  deleteByHash(hash: string): Promise<void>;
}