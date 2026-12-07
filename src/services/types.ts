import type { Post } from "../domain/post/entity.js";
import type { Repository } from "../domain/post/repository.js";
import type { RefreshSessionRepository } from "../domain/refresh-session/repository.js";
import type { PublicUser } from "../domain/user/entity.js";
import type { UserRepository } from "../domain/user/repository.js";

export interface PostService {
	getPosts(category?: string, take?: number): Promise<Post[]>;
	getPostById(id: number): Promise<Post | undefined>;
	createPost(
		post: Omit<Post, "id" | "categoryId"> & { categoryId: number },
	): Promise<Post>;
}

export type CreatePostService = (repository: Repository) => PostService;

export interface AuthTokens {
	accessToken: string;
	refreshToken: string;
}

export interface UserService {
	register(email: string, password: string): Promise<PublicUser>;
	login(
		email: string,
		password: string,
	): Promise<AuthTokens & { user: PublicUser }>;
	refresh(refreshToken: string): Promise<AuthTokens>;
	logout(refreshToken?: string): Promise<void>;
}

export type CreateUserService = (
	repository: UserRepository,
	sessions: RefreshSessionRepository,
) => UserService;
