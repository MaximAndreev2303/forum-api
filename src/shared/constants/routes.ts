export const ROUTES = {
	POSTS: "/posts",
	CATEGORIES: "/categories",
	AUTH: "/auth",
} as const;

export const ITEM_ROUTE = "/:id";

export const AUTH_ROUTES = {
	REGISTER: "/register",
	LOGIN: "/login",
	REFRESH: "/refresh",
	LOGOUT: "/logout",
	ME: "/me",
} as const;
