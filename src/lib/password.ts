import bcrypt from "bcryptjs";
import type { PasswordHasher } from "../services/auth/auth.types.js";

const SALT_ROUNDS = 10;

export function createPasswordHasher(): PasswordHasher {
	return {
		hash(password) {
			return bcrypt.hash(password, SALT_ROUNDS);
		},
		verify(hash, password) {
			return bcrypt.compare(password, hash);
		},
	};
}
