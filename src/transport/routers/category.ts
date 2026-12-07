import { Router } from "express";
import { ITEM_ROUTE } from "../../shared/constants/routes.js";
import type { CategoryHandlers } from "../handlers/category.js";

export const createCategoryRouter = (handlers: CategoryHandlers): Router => {
	const router = Router();

	router.get("/", handlers.getAllCategories);
	router.get(ITEM_ROUTE, handlers.getOneCategory);
	router.post("/", handlers.createNewCategory);

	return router;
};
