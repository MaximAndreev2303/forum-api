import type { Request, Response } from "express";
import type { CreateCategoryDto } from "../../dto/category.js";
import { BadRequestError, InvalidDataError } from "../../shared/errors.js";

export interface CategoryService {
	getCategories(): Promise<{ id: number; name: string }[]>;
	getCategoryById(id: number): Promise<{ id: number; name: string }>;
	createCategory(
		category: CreateCategoryDto,
	): Promise<{ id: number; name: string }>;
}

export interface CategoryHandlers {
	getAllCategories(req: Request, res: Response): Promise<void>;
	getOneCategory(req: Request, res: Response): Promise<void>;
	createNewCategory(req: Request, res: Response): Promise<void>;
}

export const createCategoryHandlers = (
	service: CategoryService,
): CategoryHandlers => ({
	async getAllCategories(_req, res) {
		const categories = await service.getCategories();

		res.status(200).json(categories);
	},

	async getOneCategory(req, res) {
		const id = Number(req.params.id);

		if (!Number.isInteger(id) || id <= 0) {
			throw new BadRequestError("Invalid category id");
		}

		const category = await service.getCategoryById(id);

		res.status(200).json(category);
	},

	async createNewCategory(req, res) {
		const { name } = (req.body ?? {}) as CreateCategoryDto;

		if (typeof name !== "string" || !name.trim()) {
			throw new InvalidDataError("Invalid category data");
		}

		const category = await service.createCategory({ name: name.trim() });

		res.status(201).json(category);
	},
});
