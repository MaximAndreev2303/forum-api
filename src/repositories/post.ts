import type { Post } from "../domain/post/entity.js";
import type { Repository } from "../domain/post/repository.js";
import type { Database } from "../prisma/db.js";

// biome-ignore lint/suspicious/noExplicitAny: тип рядка приходить з Prisma-контракту
const hidePassword = (row: any): Post => ({
	...row,
	author: row.author ? { id: row.author.id, email: row.author.email } : null,
});

export const createPostRepository = (db: Database): Repository => {
	return {
		async getAll(category?: string, take?: number): Promise<Post[]> {
			const posts = await db.orm.public.Post.include("category")
				.include("author")
				.all();

			let result = posts.map(hidePassword);

			if (category) {
				result = result.filter(
					// biome-ignore lint/suspicious/noExplicitAny: category приходить через include
					(post) => (post as any).category?.name === category,
				);
			}

			if (take) {
				result = result.slice(0, take);
			}

			return result;
		},

		async getById(id: number): Promise<Post | undefined> {
			const posts = await db.orm.public.Post.where({ id })
				.include("category")
				.include("author")
				.all();

			return posts[0] ? hidePassword(posts[0]) : undefined;
		},

		async addPost(
			post: Omit<Post, "id" | "categoryId"> & { categoryId: number },
		): Promise<Post> {
			const createdPost = await db.orm.public.Post.create({
				title: post.title,
				content: post.content,
				category: (relation) => relation.connect({ id: post.categoryId }),
				author: (relation) => relation.connect({ id: post.authorId as number }),
			});

			const posts = await db.orm.public.Post.where({ id: createdPost.id })
				.include("category")
				.include("author")
				.all();

			return hidePassword(posts[0]);
		},
	};
};
