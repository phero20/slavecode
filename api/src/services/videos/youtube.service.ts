import { config } from "../../configs/env";
import { createLogger } from "../../libs/utils/logger";
import { AppError } from "../../utils/app-error";
import { type ICradle } from "../../libs/awilix-container";
import { type YoutubeCache } from "../../cache/videos/youtube.cache";
import type {
  YoutubePlaylist,
  YoutubePlaylistDetail,
  YoutubeVideo,
} from "../../types/videos/youtube.types";

const logger = createLogger("youtube-service");

export interface IYoutubeService {
  getPlaylists(): Promise<YoutubePlaylist[]>;
  getPlaylistDetail(playlistId: string): Promise<YoutubePlaylistDetail>;
  clearCache(): Promise<{ clearedKeys: number }>;
}

/**
 * Parses an ISO 8601 YouTube duration (e.g. "PT1H4M9S") into seconds and a display string.
 */
function parseIsoDuration(iso?: string): { seconds: number; formatted: string } {
  if (!iso) return { seconds: 0, formatted: "0:00" };
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return { seconds: 0, formatted: "0:00" };

  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;

  const pad = (n: number) => n.toString().padStart(2, "0");
  const formatted =
    hours > 0
      ? `${hours}:${pad(minutes)}:${pad(seconds)}`
      : `${minutes}:${pad(seconds)}`;

  return { seconds: totalSeconds, formatted };
}

function pickThumbnail(thumbnails: any, fallbackVideoId?: string): string {
  return (
    thumbnails?.shortsAspectRatio?.url ||
    thumbnails?.maxres?.url ||
    thumbnails?.standard?.url ||
    thumbnails?.high?.url ||
    thumbnails?.medium?.url ||
    thumbnails?.default?.url ||
    (fallbackVideoId
      ? `https://i.ytimg.com/vi/${fallbackVideoId}/hqdefault.jpg`
      : "")
  );
}

/**
 * YoutubeService fetches public channel playlists and videos from YouTube Data API v3
 * and caches responses in Redis via YoutubeCache.
 */
export class YoutubeService implements IYoutubeService {
  private readonly baseUrl = "https://www.googleapis.com/youtube/v3";
  private readonly youtubeCache: YoutubeCache;

  constructor(cradle: ICradle) {
    this.youtubeCache = cradle.youtubeCache;
  }

  private getCredentials(): { apiKey: string; channelId: string } {
    const apiKey = config.youtubeApiKey;
    const channelId = config.youtubeChannelId;
    if (!apiKey || !channelId) {
      throw AppError.internal(
        "YouTube API credentials (YOUTUBE_API_KEY, YOUTUBE_CHANNEL_ID) are not configured",
      );
    }
    return { apiKey, channelId };
  }

  private async fetchJson<T>(url: URL): Promise<T> {
    const response = await fetch(url.toString());
    if (!response.ok) {
      const errorText = await response.text();
      logger.error(
        { status: response.status, path: url.pathname, errorText },
        "YouTube API request failed",
      );
      if (response.status === 404) {
        throw AppError.notFound("YouTube resource not found");
      }
      throw AppError.internal(`YouTube API failed: ${response.statusText}`);
    }
    return (await response.json()) as T;
  }

  /**
   * Lists all public playlists for the configured YouTube channel (cached in Redis).
   */
  async getPlaylists(): Promise<YoutubePlaylist[]> {
    const cached = await this.youtubeCache.getPlaylists();
    if (cached) return cached;

    const { apiKey, channelId } = this.getCredentials();
    const playlists: YoutubePlaylist[] = [];
    let pageToken: string | undefined;

    do {
      const url = new URL(`${this.baseUrl}/playlists`);
      url.searchParams.set("part", "snippet,contentDetails");
      url.searchParams.set("channelId", channelId);
      url.searchParams.set("maxResults", "50");
      url.searchParams.set("key", apiKey);
      if (pageToken) url.searchParams.set("pageToken", pageToken);

      const data = await this.fetchJson<any>(url);
      for (const item of data.items || []) {
        const itemCount = Number(item.contentDetails?.itemCount || 0);
        if (itemCount === 0) continue;

        playlists.push({
          id: item.id,
          title: item.snippet?.title || "",
          description: item.snippet?.description || "",
          thumbnail: pickThumbnail(item.snippet?.thumbnails),
          itemCount,
          publishedAt: item.snippet?.publishedAt || "",
        });
      }

      pageToken = data.nextPageToken;
    } while (pageToken);

    await this.youtubeCache.setPlaylists(playlists);
    return playlists;
  }

  /**
   * Fetches all videos in a playlist with durations in exact playlist order (cached in Redis).
   */
  async getPlaylistDetail(playlistId: string): Promise<YoutubePlaylistDetail> {
    const cached = await this.youtubeCache.getPlaylistDetail(playlistId);
    if (cached) return cached;

    const { apiKey } = this.getCredentials();

    // Reuse cached playlist metadata when available to save quota
    const allPlaylists = await this.getPlaylists().catch(() => []);
    const playlist = allPlaylists.find((p) => p.id === playlistId) || null;

    const rawItems: Array<{
      videoId: string;
      title: string;
      description: string;
      thumbnail: string;
      position: number;
      publishedAt: string;
    }> = [];

    let pageToken: string | undefined;
    do {
      const url = new URL(`${this.baseUrl}/playlistItems`);
      url.searchParams.set("part", "snippet,contentDetails");
      url.searchParams.set("playlistId", playlistId);
      url.searchParams.set("maxResults", "50");
      url.searchParams.set("key", apiKey);
      if (pageToken) url.searchParams.set("pageToken", pageToken);

      const data = await this.fetchJson<any>(url);
      for (const item of data.items || []) {
        const videoId = item.contentDetails?.videoId;
        const title = item.snippet?.title || "";

        // Skip deleted/private placeholders returned by YouTube
        if (
          !videoId ||
          title === "Deleted video" ||
          title === "Private video"
        ) {
          continue;
        }

        rawItems.push({
          videoId,
          title,
          description: item.snippet?.description || "",
          thumbnail: pickThumbnail(item.snippet?.thumbnails, videoId),
          position: Number(item.snippet?.position ?? rawItems.length),
          publishedAt:
            item.contentDetails?.videoPublishedAt ||
            item.snippet?.publishedAt ||
            "",
        });
      }

      pageToken = data.nextPageToken;
    } while (pageToken);

    // Batch fetch video durations (max 50 IDs per request)
    const durationMap = new Map<string, { seconds: number; formatted: string }>();
    for (let i = 0; i < rawItems.length; i += 50) {
      const batchIds = rawItems
        .slice(i, i + 50)
        .map((v) => v.videoId)
        .join(",");

      const url = new URL(`${this.baseUrl}/videos`);
      url.searchParams.set("part", "contentDetails");
      url.searchParams.set("id", batchIds);
      url.searchParams.set("key", apiKey);

      const data = await this.fetchJson<any>(url);
      for (const item of data.items || []) {
        durationMap.set(
          item.id,
          parseIsoDuration(item.contentDetails?.duration),
        );
      }
    }

    const videos: YoutubeVideo[] = rawItems
      .sort((a, b) => a.position - b.position)
      .map((item) => {
        const dur = durationMap.get(item.videoId) || {
          seconds: 0,
          formatted: "0:00",
        };
        return {
          id: item.videoId,
          title: item.title,
          description: item.description,
          thumbnail: item.thumbnail,
          position: item.position,
          durationSec: dur.seconds,
          durationFormatted: dur.formatted,
          publishedAt: item.publishedAt,
        };
      });

    const detail: YoutubePlaylistDetail = { playlist, videos };
    await this.youtubeCache.setPlaylistDetail(playlistId, detail);
    return detail;
  }

  /**
   * Clears all cached YouTube playlists and videos from Redis.
   */
  async clearCache(): Promise<{ clearedKeys: number }> {
    const clearedKeys = await this.youtubeCache.clear();
    return { clearedKeys };
  }
}
