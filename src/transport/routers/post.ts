import { Router } from "express";
import type { PostHandlers } from "../handlers/post.js";

export const createPostRouter = (handlers: PostHandlers) => {
  const router = Router();

  router.get("/", handlers.getAllPosts);
  router.get("/:id", handlers.getOnePost);
  router.post("/", handlers.createNewPost);

  return router;
};