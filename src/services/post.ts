import type { Post } from "../domain/post/entity.js";
import type { Repository } from "../domain/post/repository.js";
import { NotFoundError } from "../shared/errors.js";

export interface PostService {
	getPosts(category?: string, take?: number): Promise<Post[]>;
	getPostById(id: number): Promise<Post>;
	createPost(
		post: Omit<Post, "id" | "categoryId"> & { categoryId: number },
	): Promise<Post>;
}

export type CreatePostService = (repository: Repository) => PostService;

export const createPostService: CreatePostService = (repository) => {
	return {
		getPosts(category?: string, take?: number): Promise<Post[]> {
			return repository.getAll(category, take);
		},

		async getPostById(id: number): Promise<Post> {
			const post = await repository.getById(id);

			if (!post) {
				throw new NotFoundError("Post");
			}

			return post;
		},

		createPost(
			post: Omit<Post, "id" | "categoryId"> & { categoryId: number },
		): Promise<Post> {
			return repository.addPost(post);
		},
	};
};
