import cookieParser from "cookie-parser";
import express from "express";
import type { Config } from "./config.js";
import { createContainer } from "./container.js";
import { ROUTES } from "./shared/constants/routes.js";
import { errorHandler } from "./transport/middlewares/error-handler.js";

export function createApp(config: Config) {
	const { routers } = createContainer(config);
	const app = express();

	app.use(express.json());
	app.use(cookieParser());

	app.use(ROUTES.POSTS, routers.post);
	app.use(ROUTES.CATEGORIES, routers.category);
	app.use(ROUTES.AUTH, routers.auth);

	app.use(errorHandler);

	return app;
}
