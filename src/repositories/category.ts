import type { Category } from "../domain/category/entity.js";
import type { CategoryRepository } from "../domain/category/repository.js";
import type { Database } from "../prisma/db.js";

export const createCategoryRepository = (db: Database): CategoryRepository => {
	return {
		async getAll(): Promise<Category[]> {
			return db.orm.public.Category.all();
		},

		async getById(id: number): Promise<Category | undefined> {
			const categories = await db.orm.public.Category.where({ id }).all();
			return categories[0];
		},

		async addCategory(category: Omit<Category, "id">): Promise<Category> {
			return db.orm.public.Category.create(category);
		},
	};
};
