import type { Category } from "../domain/category/entity.js";
import type { CategoryRepository } from "../domain/category/repository.js";
import { ConflictError, NotFoundError } from "../shared/errors.js";
import type { CategoryService } from "../transport/handlers/category.js";

export const createCategoryService = (
	repository: CategoryRepository,
): CategoryService => {
	return {
		getCategories(): Promise<Category[]> {
			return repository.getAll();
		},

		async getCategoryById(id: number): Promise<Category> {
			const category = await repository.getById(id);

			if (!category) {
				throw new NotFoundError("Category");
			}

			return category;
		},

		async createCategory(category: Omit<Category, "id">): Promise<Category> {
			const categories = await repository.getAll();

			if (categories.some((item) => item.name === category.name)) {
				throw new ConflictError("Category name");
			}

			return repository.addCategory(category);
		},
	};
};
