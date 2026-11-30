import type { Config } from "./config.js";
import { createPasswordHasher } from "./lib/password.js";
import { createTokenService } from "./lib/token.js";
import { createDb } from "./prisma/db.js";
import { createCategoryRepository } from "./repositories/category.js";
import { createPostRepository } from "./repositories/post.js";
import { createRefreshSessionRepository } from "./repositories/refresh-session.js";
import { createUserRepository } from "./repositories/user.js";
import { createAuthService } from "./services/auth/auth.js";
import { createCategoryService } from "./services/category.js";
import { createPostService } from "./services/post.js";
import { createAuthHandlers } from "./transport/handlers/auth.js";
import { createCategoryHandlers } from "./transport/handlers/category.js";
import { createPostHandlers } from "./transport/handlers/post.js";
import { createRequireAuth } from "./transport/middlewares/require-auth.js";
import { createAuthRouter } from "./transport/routers/auth.js";
import { createCategoryRouter } from "./transport/routers/category.js";
import { createPostRouter } from "./transport/routers/post.js";

export function createContainer(config: Config) {
	const db = createDb(config.databaseUrl);
	const users = createUserRepository(db);
	const sessions = createRefreshSessionRepository(db);
	const passwords = createPasswordHasher();
	const tokens = createTokenService(config.jwt);
	const auth = createAuthService({
		users,
		sessions,
		passwords,
		tokens,
		refreshTtlMs: config.jwt.refreshTtlMs,
	});
	const requireAuth = createRequireAuth(tokens);

	const postRouter = createPostRouter(
		createPostHandlers(createPostService(createPostRepository(db))),
	);
	const categoryRouter = createCategoryRouter(
		createCategoryHandlers(
			createCategoryService(createCategoryRepository(db)),
		),
	);
	const authRouter = createAuthRouter(createAuthHandlers(auth), requireAuth);

	return {
		routers: {
			post: postRouter,
			category: categoryRouter,
			auth: authRouter,
		},
	};
}