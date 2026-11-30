import { Router } from "express";
import { UserHandlers } from "../handlers/user.js";

export const createUserRouter = (handlers: UserHandlers) => {
  const router = Router();

  router.post("/auth/register", handlers.register);
  router.post("/auth/login", handlers.login);
  router.post("/auth/refresh", handlers.refresh);
  router.post("/auth/logout", handlers.logout);
  router.get("/auth/me", handlers.me);

  return router;
};