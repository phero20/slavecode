export const revalidate = 300; // Revalidate playlists every 5 minutes

import { Suspense } from "react";
import {
  getYoutubePlaylists,
  getYoutubePlaylistDetail,
} from "@/services/queries/youtube.queries";
import { VideosClient } from "@/components/videos/VideosClient";
import type {
  YoutubePlaylist,
  YoutubePlaylistDetail,
} from "@/types/youtube";

export { videosHubMeta as metadata } from "@/meta/videos/static";

export default async function VideosPage() {
  let initialPlaylists: YoutubePlaylist[] = [];
  let initialDetail: YoutubePlaylistDetail | null = null;

  try {
    initialPlaylists = await getYoutubePlaylists();
    if (initialPlaylists.length > 0) {
      initialDetail = await getYoutubePlaylistDetail(initialPlaylists[0].id);
    }
  } catch (error) {
    console.error("Failed to fetch YouTube playlists during SSR:", error);
  }

  return (
    <Suspense fallback={<div className="h-screen w-full bg-background" />}>
      <VideosClient
        initialPlaylists={initialPlaylists}
        initialDetail={initialDetail}
      />
    </Suspense>
  );
}
