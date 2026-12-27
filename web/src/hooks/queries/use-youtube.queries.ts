"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getYoutubePlaylists,
  getYoutubePlaylistDetail,
} from "@/services/queries/youtube.queries";
import type {
  YoutubePlaylist,
  YoutubePlaylistDetail,
} from "@/types/youtube";

export const youtubeQueryKeys = {
  all: ["youtube"] as const,
  playlists: () => [...youtubeQueryKeys.all, "playlists"] as const,
  playlistDetail: (playlistId: string) =>
    [...youtubeQueryKeys.all, "playlist", playlistId] as const,
};

/**
 * Hook to fetch all public YouTube playlists.
 * Only hydrates initialData when non-empty so a failed SSR fetch never blocks live refetching.
 */
export function useYoutubePlaylistsQuery(initialData?: YoutubePlaylist[]) {
  return useQuery({
    queryKey: youtubeQueryKeys.playlists(),
    queryFn: getYoutubePlaylists,
    staleTime: 1000 * 60 * 30, // 30 minutes (backend caches 12h in Redis)
    initialData:
      Array.isArray(initialData) && initialData.length > 0
        ? initialData
        : undefined,
  });
}

/**
 * Hook to fetch videos inside a specific YouTube playlist.
 */
export function useYoutubePlaylistDetailQuery(
  playlistId: string | null | undefined,
  initialData?: YoutubePlaylistDetail | null,
) {
  return useQuery({
    queryKey: youtubeQueryKeys.playlistDetail(playlistId ?? ""),
    queryFn: () => getYoutubePlaylistDetail(playlistId!),
    enabled: !!playlistId,
    staleTime: 1000 * 60 * 30, // 30 minutes (backend caches 12h in Redis)
    initialData:
      initialData && initialData.videos.length > 0 ? initialData : undefined,
  });
}
