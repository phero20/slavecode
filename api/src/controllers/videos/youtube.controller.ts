import { BaseController } from "../base.controller";
import { type ICradle } from "../../libs/awilix-container";
import { type IYoutubeService } from "../../services/videos/youtube.service";
import { type ControllerRequest } from "../../types/infrastructure/hono.types";
import { type PlaylistIdParam } from "../../validators/videos/youtube.validator";

/**
 * YoutubeController serves cached YouTube playlists/videos and admin cache invalidation.
 */
export class YoutubeController extends BaseController {
  private readonly youtubeService: IYoutubeService;

  constructor(cradle: ICradle) {
    super(cradle);
    this.youtubeService = cradle.youtubeService;
  }

  async getPlaylists() {
    return await this.youtubeService.getPlaylists();
  }

  async getPlaylistDetail(
    req: ControllerRequest<unknown, Record<string, never>, PlaylistIdParam>,
  ) {
    return await this.youtubeService.getPlaylistDetail(req.params.playlistId);
  }

  async clearCache() {
    return await this.youtubeService.clearCache();
  }
}
