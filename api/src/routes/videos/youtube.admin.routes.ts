import { Hono } from "hono";
import { type YoutubeController } from "../../controllers/videos/youtube.controller";
import { type AuthMiddleware } from "../../middlewares/security/auth.middleware";
import { type AuthorizationMiddleware } from "../../middlewares/security/authorization.middleware";
import { type AppEnv } from "../../types/infrastructure/hono.types";

export interface YoutubeAdminRoutesDeps {
  youtubeController: YoutubeController;
  authMiddleware: AuthMiddleware;
  authorizationMiddleware: AuthorizationMiddleware;
}

/**
 * Admin routes for managing YouTube Redis cache.
 */
export const registerYoutubeAdminRoutes = (
  app: Hono<AppEnv>,
  deps: YoutubeAdminRoutesDeps,
) => {
  const { youtubeController, authMiddleware, authorizationMiddleware } = deps;
  const adminApp = new Hono<AppEnv>();

  adminApp.use("*", authMiddleware.handle.bind(authMiddleware));
  adminApp.use("*", authorizationMiddleware.requireRoles("admin"));

  // POST /api/v1/admin/videos/cache/clear
  adminApp.post(
    "/cache/clear",
    youtubeController.action(youtubeController.clearCache.bind(youtubeController)),
  );

  app.route("/admin/videos", adminApp);
};
