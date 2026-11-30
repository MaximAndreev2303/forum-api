import type { Post } from "../domain/post/entity.js";
import type { Repository } from "../domain/post/repository.js";

export interface PostService {
	getPosts(category?: string, take?: number): Promise<Post[]>;
	getPostById(id: number): Promise<Post | undefined>;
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

		getPostById(id: number): Promise<Post | undefined> {
			return repository.getById(id);
		},

		createPost(
			post: Omit<Post, "id" | "categoryId"> & { categoryId: number },
		): Promise<Post> {
			return repository.addPost(post);
		},
	};
};