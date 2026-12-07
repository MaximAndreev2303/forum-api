import type { User } from "../domain/user/entity.js";
import type { UserRepository } from "../domain/user/repository.js";
import type { Database } from "../prisma/db.js";

export const createUserRepository = (db: Database): UserRepository => {
	return {
		async findByEmail(email: string): Promise<User | undefined> {
			const user = await db.orm.public.User.where({ email }).first();

			return (user ?? undefined) as unknown as User | undefined;
		},

		async findById(id: number): Promise<User | undefined> {
			const user = await db.orm.public.User.where({ id }).first();

			return (user ?? undefined) as unknown as User | undefined;
		},

		async create(email: string, passwordHash: string): Promise<User> {
			const user = await db.orm.public.User.create({
				email,
				password: passwordHash,
			});

			return user as unknown as User;
		},
	};
};
