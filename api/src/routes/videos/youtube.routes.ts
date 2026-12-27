import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { type YoutubeController } from "../../controllers/videos/youtube.controller";
import { PlaylistIdParamSchema } from "../../validators/videos/youtube.validator";
import { type AppEnv } from "../../types/infrastructure/hono.types";

export interface YoutubeRoutesDeps {
  youtubeController: YoutubeController;
}

/**
 * Public routes for fetching cached YouTube playlists and videos.
 */
export const registerYoutubeRoutes = (
  app: Hono<AppEnv>,
  deps: YoutubeRoutesDeps,
) => {
  const { youtubeController } = deps;

  // GET /api/v1/videos/playlists
  app.get(
    "/videos/playlists",
    youtubeController.action(youtubeController.getPlaylists, {
      requireAuth: false,
    }),
  );

  // GET /api/v1/videos/playlists/:playlistId
  app.get(
    "/videos/playlists/:playlistId",
    zValidator("param", PlaylistIdParamSchema),
    youtubeController.action(youtubeController.getPlaylistDetail, {
      requireAuth: false,
    }),
  );
};
