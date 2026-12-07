import type { Request, Response } from "express";
import type { PostService } from "../../services/post.js";
import { BadRequestError, InvalidDataError } from "../../shared/errors.js";

export interface PostHandlers {
	getAllPosts(req: Request, res: Response): Promise<void>;
	getOnePost(req: Request, res: Response): Promise<void>;
	createNewPost(req: Request, res: Response): Promise<void>;
}

export const createPostHandlers = (service: PostService): PostHandlers => {
	return {
		async getAllPosts(req, res) {
			const { category, take } = req.query;

			const posts = await service.getPosts(
				typeof category === "string" ? category : undefined,
				typeof take === "string" ? Number(take) : undefined,
			);

			res.status(200).json(posts);
		},

		async getOnePost(req, res) {
			const id = Number(req.params.id);

			if (!Number.isInteger(id) || id <= 0) {
				throw new BadRequestError("Invalid post id");
			}

			const post = await service.getPostById(id);

			res.status(200).json(post);
		},

		async createNewPost(req, res) {
			const { title, content, authorId, categoryId } = req.body ?? {};

			if (
				typeof title !== "string" ||
				!title.trim() ||
				typeof content !== "string" ||
				!content.trim()
			) {
				throw new InvalidDataError("Invalid post data");
			}

			if (!Number.isInteger(categoryId) || categoryId <= 0) {
				throw new BadRequestError("Invalid categoryId");
			}

			if (!Number.isInteger(authorId) || authorId <= 0) {
				throw new BadRequestError("Invalid authorId");
			}

			const post = await service.createPost({
				title: title.trim(),
				content: content.trim(),
				authorId,
				categoryId,
			});

			res.status(201).json(post);
		},
	};
};
