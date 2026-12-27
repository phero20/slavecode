import { redis } from "../../libs/core/redis";
import { createLogger } from "../../libs/utils/logger";
import type {
  YoutubePlaylist,
  YoutubePlaylistDetail,
} from "../../types/videos/youtube.types";

const logger = createLogger("youtube-cache");

/**
 * YoutubeCache stores YouTube playlist lists and details in Redis
 * to protect the daily YouTube Data API quota and keep page loads instant.
 */
export class YoutubeCache {
  private readonly PREFIX = "yt:";
  private readonly PLAYLISTS_KEY = "yt:playlists";
  private readonly PLAYLIST_DETAIL_PREFIX = "yt:playlist:";
  private readonly DEFAULT_TTL_SECONDS = 60 * 60 * 12; // 12 hours

  async getPlaylists(): Promise<YoutubePlaylist[] | null> {
    try {
      const raw = await redis.get(this.PLAYLISTS_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as YoutubePlaylist[];
    } catch (err) {
      logger.error({ err }, "Failed to read YouTube playlists from Redis");
      return null;
    }
  }

  async setPlaylists(
    playlists: YoutubePlaylist[],
    ttlSeconds: number = this.DEFAULT_TTL_SECONDS,
  ): Promise<void> {
    try {
      await redis.setex(
        this.PLAYLISTS_KEY,
        ttlSeconds,
        JSON.stringify(playlists),
      );
    } catch (err) {
      logger.error({ err }, "Failed to write YouTube playlists to Redis");
    }
  }

  async getPlaylistDetail(
    playlistId: string,
  ): Promise<YoutubePlaylistDetail | null> {
    try {
      const raw = await redis.get(`${this.PLAYLIST_DETAIL_PREFIX}${playlistId}`);
      if (!raw) return null;
      return JSON.parse(raw) as YoutubePlaylistDetail;
    } catch (err) {
      logger.error(
        { err, playlistId },
        "Failed to read YouTube playlist detail from Redis",
      );
      return null;
    }
  }

  async setPlaylistDetail(
    playlistId: string,
    detail: YoutubePlaylistDetail,
    ttlSeconds: number = this.DEFAULT_TTL_SECONDS,
  ): Promise<void> {
    try {
      await redis.setex(
        `${this.PLAYLIST_DETAIL_PREFIX}${playlistId}`,
        ttlSeconds,
        JSON.stringify(detail),
      );
    } catch (err) {
      logger.error(
        { err, playlistId },
        "Failed to write YouTube playlist detail to Redis",
      );
    }
  }

  /**
   * Deletes all `yt:*` cache keys using SCAN (non-blocking).
   */
  async clear(): Promise<number> {
    let cursor = "0";
    let cleared = 0;

    try {
      do {
        const [nextCursor, keys] = await redis.scan(
          cursor,
          "MATCH",
          `${this.PREFIX}*`,
          "COUNT",
          100,
        );
        cursor = nextCursor;
        if (keys.length > 0) {
          cleared += await redis.del(...keys);
        }
      } while (cursor !== "0");

      logger.info({ cleared }, "YouTube cache cleared");
      return cleared;
    } catch (err) {
      logger.error({ err }, "Failed to clear YouTube cache");
      throw err;
    }
  }
}
