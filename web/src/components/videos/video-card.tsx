"use client";

import React, { useState } from "react";
import { Play } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { YoutubeVideo } from "@/types/youtube";

export interface VideoCardProps {
  video: YoutubeVideo;
  onSelect?: (video: YoutubeVideo) => void;
  className?: string;
}

export function VideoCard({ video, onSelect, className }: VideoCardProps) {
  // Prefer YouTube's official Shorts cover (`sardefault.jpg`, 1080x1920 — no blurred 16:9 sidebars)
  // and fall back cleanly to the API thumbnail if a video doesn't have one.
  const isAlreadyShortCover = video.thumbnail?.includes("sardefault.jpg");
  const preferredSrc = isAlreadyShortCover
    ? video.thumbnail
    : `https://i.ytimg.com/vi/${video.id}/sardefault.jpg`;
  const [imgSrc, setImgSrc] = useState(preferredSrc);

  return (
    <Card
      role="button"
      tabIndex={0}
      aria-label={video.title}
      onClick={() => onSelect?.(video)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.(video);
        }
      }}
      className={cn(
        "group relative flex flex-col overflow-hidden cursor-pointer h-full bg-card border-2 transition-colors duration-200 hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {/* Inset thumbnail container matching ProjectCard */}
      <div className="p-1 relative z-0">
        <div className="relative aspect-2.5/4 w-full overflow-hidden rounded-lg border border-border bg-muted/20">
          {imgSrc && (
            <img
              src={imgSrc}
              alt={video.title}
              loading="lazy"
              onError={() => {
                if (imgSrc !== video.thumbnail && video.thumbnail) {
                  setImgSrc(video.thumbnail);
                }
              }}
              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
            />
          )}

          {/* Hover play button using theme tokens */}
          <div className="absolute inset-0 flex items-center justify-center bg-background/0 transition-colors duration-200 group-hover:bg-background/30">
            <div className="flex h-11 w-11 scale-90 items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-md transition-all duration-200 group-hover:scale-100 group-hover:opacity-100">
              <Play className="h-5 w-5 translate-x-[1px] fill-current" />
            </div>
          </div>

          {/* Duration badge using Shadcn Badge */}
          {video.durationFormatted && video.durationFormatted !== "0:00" && (
            <Badge
              variant="secondary"
              className="absolute bottom-2 right-2 border border-border/60 bg-background px-1.5 py-0 font-mono text-xs font-medium text-foreground "
            >
              {video.durationFormatted}
            </Badge>
          )}
        </div>
      </div>

      {/* Keep title & description for SEO / screen readers only */}
      <span className="sr-only">{video.title}</span>
      {video.description && (
        <span className="sr-only">{video.description}</span>
      )}
    </Card>
  );
}
