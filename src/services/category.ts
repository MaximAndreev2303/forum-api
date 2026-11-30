import type { Category } from "../domain/category/entity.js";
import type { CategoryRepository } from "../domain/category/repository.js";
import type { CategoryService } from "../transport/handlers/category.js";

export const createCategoryService = (
	repository: CategoryRepository,
): CategoryService => {
	return {
		getCategories(): Promise<Category[]> {
			return repository.getAll();
		},

		getCategoryById(id: number): Promise<Category | undefined> {
			return repository.getById(id);
		},

		createCategory(category: Omit<Category, "id">): Promise<Category> {
			return repository.addCategory(category);
		},
	};
};