import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  YoutubePlaylist,
  YoutubePlaylistDetail,
} from "@/types/youtube";

/**
 * Fetch all public YouTube playlists for the configured channel (Redis-cached on backend).
 */
export async function getYoutubePlaylists(): Promise<YoutubePlaylist[]> {
  const response = await apiClient.get<ApiResponse<YoutubePlaylist[]>>(
    "/videos/playlists",
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(
      response.data.message || "Failed to fetch YouTube playlists",
    );
  }

  return response.data.data;
}

/**
 * Fetch all videos inside a specific YouTube playlist in order (Redis-cached on backend).
 */
export async function getYoutubePlaylistDetail(
  playlistId: string,
): Promise<YoutubePlaylistDetail> {
  const response = await apiClient.get<ApiResponse<YoutubePlaylistDetail>>(
    `/videos/playlists/${encodeURIComponent(playlistId)}`,
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(
      response.data.message || `Failed to fetch playlist '${playlistId}'`,
    );
  }

  return response.data.data;
}
