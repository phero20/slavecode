/**
 * Domain types for YouTube playlists and videos fetched via YouTube Data API v3.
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
