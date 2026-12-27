"use client";

import React from "react";
import { Film, SearchX, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { QueryGuard } from "@/components/shared/QueryGuard";
import { VideoCard } from "./video-card";
import type { YoutubeVideo } from "@/types/youtube";

export interface VideosGridProps {
  videos: YoutubeVideo[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  playlistTitle: string;
  isSearching: boolean;
  searchQuery: string;
  onClearSearch: () => void;
  onSelectVideo?: (video: YoutubeVideo) => void;
}

function VideosGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, idx) => (
        <Card key={idx} className="overflow-hidden border-2 bg-card p-2">
          <Skeleton className="aspect-[3/4] w-full rounded-lg" />
        </Card>
      ))}
    </div>
  );
}

export function VideosGrid({
  videos,
  isLoading,
  error,
  onRetry,
  playlistTitle,
  isSearching,
  searchQuery,
  onClearSearch,
  onSelectVideo,
}: VideosGridProps) {
  const emptyTitle = isSearching
    ? "No matching videos"
    : `No videos in ${playlistTitle || "this playlist"}`;

  const emptyMessage = isSearching
    ? `No videos matched "${searchQuery.trim()}". Try a different keyword.`
    : "Check back soon as new lectures are uploaded to this playlist.";

  const emptyAction = isSearching ? (
    <Button
      variant="outline"
      size="sm"
      onClick={onClearSearch}
      className="text-xs h-8 cursor-pointer gap-1.5"
    >
      <RotateCcw className="h-3.5 w-3.5" />
      <span>Clear Search</span>
    </Button>
  ) : undefined;

  return (
    <QueryGuard
      loading={isLoading}
      error={error}
      data={videos}
      isEmpty={!isLoading && videos.length === 0}
      skeleton={<VideosGridSkeleton />}
      errorTitle="Failed to Load Videos"
      errorMessage="We couldn't fetch the videos for this playlist. Please try again."
      onRetry={onRetry}
      emptyIcon={isSearching ? SearchX : Film}
      emptyTitle={emptyTitle}
      emptyMessage={emptyMessage}
      emptyAction={emptyAction}
    >
      {(items) => (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((video) => (
            <VideoCard
              key={`${video.id}-${video.position}`}
              video={video}
              onSelect={onSelectVideo}
            />
          ))}
        </div>
      )}
    </QueryGuard>
  );
}
