/**
 * Frontend types for YouTube playlists and videos returned by `/api/v1/videos/*`.
 */

export interface YoutubePlaylist {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  itemCount: number;
  publishedAt: string;
}

export interface YoutubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  position: number;
  durationSec: number;
  durationFormatted: string;
  publishedAt: string;
}

export interface YoutubePlaylistDetail {
  playlist: YoutubePlaylist | null;
  videos: YoutubeVideo[];
}
