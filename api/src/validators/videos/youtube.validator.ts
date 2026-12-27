import { z } from "zod";

export const PlaylistIdParamSchema = z.object({
  playlistId: z
    .string()
    .min(1, "Playlist ID is required")
    .max(128, "Playlist ID is too long")
    .regex(/^[a-zA-Z0-9_-]+$/, "Invalid YouTube playlist ID"),
});

export type PlaylistIdParam = z.infer<typeof PlaylistIdParamSchema>;
