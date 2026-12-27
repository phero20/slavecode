"use client";

import React, { useMemo } from "react";
import { ArrowLeft, FileText, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CategoryDesktopSidebar,
  CategoryMobileHeader,
  type CategoryItem,
} from "@/components/shared/CategorySidebar";
import {
  useYoutubePlaylistsQuery,
  useYoutubePlaylistDetailQuery,
} from "@/hooks/queries/use-youtube.queries";
import { useVideosUrlSync } from "@/hooks/videos/use-videos-url-sync";
import { useVideosStore } from "@/store/use-videos-store";
import { VideosGrid } from "./videos-grid";
import { ShortsPlayerFeed } from "./shorts-player-feed";
import { YoutubeLinkButton } from "@/components/shared/YoutubeLinkButton";
import { YOUTUBE_CHANNEL_URL } from "@/constants/youtube";
import type {
  YoutubePlaylist,
  YoutubePlaylistDetail,
} from "@/types/youtube";

export interface VideosClientProps {
  initialPlaylists?: YoutubePlaylist[];
  initialDetail?: YoutubePlaylistDetail | null;
}

export function VideosClient({
  initialPlaylists,
  initialDetail,
}: VideosClientProps) {
  // Store state & actions
  const activeVideoId = useVideosStore((s) => s.activeVideoId);
  const isDescOpen = useVideosStore((s) => s.isDescOpen);
  const searchQuery = useVideosStore((s) => s.searchQuery);
  const selectPlaylist = useVideosStore((s) => s.selectPlaylist);
  const openVideo = useVideosStore((s) => s.openVideo);
  const setActiveVideoId = useVideosStore((s) => s.setActiveVideoId);
  const closeVideo = useVideosStore((s) => s.closeVideo);
  const setDescOpen = useVideosStore((s) => s.setDescOpen);
  const toggleDesc = useVideosStore((s) => s.toggleDesc);
  const setSearchQuery = useVideosStore((s) => s.setSearchQuery);

  // Playlists for sidebar
  const {
    data: playlists = initialPlaylists ?? [],
    isLoading: isPlaylistsLoading,
    error: playlistsError,
    refetch: refetchPlaylists,
  } = useYoutubePlaylistsQuery(initialPlaylists);

  const defaultPlaylistId = playlists[0]?.id || initialPlaylists?.[0]?.id || "";
  const { effectivePlaylistId } = useVideosUrlSync(defaultPlaylistId);

  const sidebarCategories = useMemo<CategoryItem[]>(
    () =>
      playlists.map((p) => ({
        id: p.id,
        title: p.title,
        count: p.itemCount,
      })),
    [playlists],
  );

  const activePlaylist = useMemo(
    () => playlists.find((p) => p.id === effectivePlaylistId) || playlists[0],
    [playlists, effectivePlaylistId],
  );

  // Videos for the selected playlist
  const isInitialPlaylistSelected =
    !!initialDetail &&
    initialDetail.playlist?.id === effectivePlaylistId;

  const {
    data: playlistDetail,
    isLoading: isVideosLoading,
    error: videosError,
    refetch: refetchVideos,
  } = useYoutubePlaylistDetailQuery(
    effectivePlaylistId,
    isInitialPlaylistSelected ? initialDetail : null,
  );

  const videos = playlistDetail?.videos ?? [];
  const isSearching = searchQuery.trim().length > 0;

  const filteredVideos = useMemo(() => {
    if (!isSearching) return videos;
    const q = searchQuery.trim().toLowerCase();
    return videos.filter(
      (v) =>
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q),
    );
  }, [videos, searchQuery, isSearching]);

  const handleSelectPlaylist = (playlistId: string) => {
    selectPlaylist(playlistId);
  };

  return (
    <div className="flex w-full h-screen overflow-hidden">
      <div className="flex w-full h-full flex-col lg:flex-row overflow-hidden">
        {/* Mobile Slide-out Playlists Drawer */}
        <CategoryMobileHeader
          categories={sidebarCategories}
          selectedCategory={effectivePlaylistId}
          onSelectCategory={handleSelectPlaylist}
          isLoading={isPlaylistsLoading && playlists.length === 0}
          error={playlistsError && playlists.length === 0 ? playlistsError : null}
          onRetry={() => refetchPlaylists()}
          title="Playlists"
          searchPlaceholder="Search playlists..."
          idPrefix="video"
          leading={
            activeVideoId ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={closeVideo}
                aria-label="Back to videos"
                className="h-8 w-8 -ml-2 shrink-0 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            ) : undefined
          }
          trailing={
            activeVideoId ? (
              <Button
                type="button"
                variant={isDescOpen ? "secondary" : "ghost"}
                size="icon"
                onClick={toggleDesc}
                aria-label={isDescOpen ? "Close description" : "Open description"}
                className="h-8 w-8 shrink-0 cursor-pointer"
              >
                <FileText className="h-4 w-4" />
              </Button>
            ) : undefined
          }
          footer={
            <YoutubeLinkButton
              href={YOUTUBE_CHANNEL_URL}
              label="Watch Full Channel"
            />
          }
        />

        {/* Desktop Locked Playlists Sidebar */}
        <div className="hidden lg:block h-full pt-20 shrink-0 overflow-hidden">
          <CategoryDesktopSidebar
            categories={sidebarCategories}
            selectedCategory={effectivePlaylistId}
            onSelectCategory={handleSelectPlaylist}
            isLoading={isPlaylistsLoading && playlists.length === 0}
            error={playlistsError && playlists.length === 0 ? playlistsError : null}
            onRetry={() => refetchPlaylists()}
            title="Playlists"
            searchPlaceholder="Search playlists..."
            idPrefix="video"
            footer={
              <YoutubeLinkButton
                href={YOUTUBE_CHANNEL_URL}
                label="Watch Full Channel"
              />
            }
          />
        </div>

        {/* Main Videos Area */}
        <main className="flex-1 min-w-0 h-full overflow-hidden">
          {activeVideoId && videos.length > 0 ? (
            <ShortsPlayerFeed
              videos={videos}
              initialVideoId={activeVideoId}
              isDescOpen={isDescOpen}
              onDescOpenChange={setDescOpen}
              onActiveVideoChange={setActiveVideoId}
              onClose={closeVideo}
            />
          ) : (
            <div className="h-full overflow-y-auto">
              <div className="px-4 sm:px-8 lg:px-10 pt-40 lg:pt-20 pb-16 mx-auto max-w-6xl relative space-y-4">
              {/* Header matching /projects */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-border/40">
                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                    {activePlaylist?.title || "Videos"}
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    New videos uploaded daily across all topics.
                  </p>
                  {/* <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {isSearching
                      ? `Found ${filteredVideos.length} ${
                          filteredVideos.length === 1 ? "video" : "videos"
                        } matching "${searchQuery.trim()}"`
                      : activePlaylist
                        ? `${activePlaylist.itemCount} ${
                            activePlaylist.itemCount === 1 ? "video" : "videos"
                          }`
                        : "Browse structured DSA, System Design, and engineering video playlists."}
                  </p> */}
                  {activePlaylist?.description && (
                    <p className="sr-only">{activePlaylist.description}</p>
                  )}
                </div>

                {/* Search within current playlist */}
                <div className="relative w-full sm:w-64 md:w-72 shrink-0">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Search className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Input
                    id="videos-search-input"
                    type="text"
                    className="pl-9 pr-9 bg-card/50 border-border h-10 text-xs sm:text-sm w-full"
                    placeholder="Search videos in playlist..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      id="clear-videos-search-btn"
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      aria-label="Clear video search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Video Cards Grid */}
              <VideosGrid
                videos={filteredVideos}
                isLoading={
                  (isPlaylistsLoading && playlists.length === 0) ||
                  (isVideosLoading && videos.length === 0)
                }
                error={videosError && videos.length === 0 ? videosError : null}
                onRetry={() => refetchVideos()}
                playlistTitle={activePlaylist?.title || ""}
                isSearching={isSearching}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery("")}
                onSelectVideo={(video) => openVideo(video.id)}
              />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
