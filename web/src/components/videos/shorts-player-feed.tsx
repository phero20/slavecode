"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  FileText,
  Loader2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { YoutubeLinkButton } from "@/components/shared/YoutubeLinkButton";
import { cn } from "@/lib/utils";
import type { YoutubeVideo } from "@/types/youtube";

export interface ShortsPlayerFeedProps {
  videos: YoutubeVideo[];
  initialVideoId: string;
  isDescOpen: boolean;
  onDescOpenChange: (open: boolean) => void;
  onActiveVideoChange?: (videoId: string) => void;
  onClose: () => void;
}

function DescriptionText({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return (
    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">
      {parts.map((part, idx) =>
        /^https?:\/\/[^\s]+$/.test(part) ? (
          <a
            key={idx}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-2 hover:opacity-80"
          >
            {part}
          </a>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        ),
      )}
    </p>
  );
}

interface ShortSlideMediaProps {
  video: YoutubeVideo;
  isActive: boolean;
}

function ShortSlideMedia({ video, isActive }: ShortSlideMediaProps) {
  const isAlreadyShortCover = video.thumbnail?.includes("sardefault.jpg");
  const preferredSrc = isAlreadyShortCover
    ? video.thumbnail
    : `https://i.ytimg.com/vi/${video.id}/sardefault.jpg`;
  const [imgSrc, setImgSrc] = useState(preferredSrc);
  const [isLoaded, setIsLoaded] = useState(false);

  // Reset loaded state whenever slide becomes inactive or changes video
  useEffect(() => {
    if (!isActive) setIsLoaded(false);
  }, [isActive, video.id]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-background">
      {/* Mount the YouTube iframe ONLY for the active Short so scrolling stops previous audio & stays lightweight */}
      {isActive && (
        <iframe
          key={video.id}
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1&modestbranding=1`}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          onLoad={() => setIsLoaded(true)}
          className="h-full w-full border-0 bg-background"
        />
      )}

      {/* Keep crisp thumbnail visible on top until the iframe finishes loading */}
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-300",
          isActive && isLoaded
            ? "pointer-events-none opacity-0"
            : "opacity-100",
        )}
      >
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={video.title}
            loading="lazy"
            onError={() => {
              if (imgSrc !== video.thumbnail && video.thumbnail) {
                setImgSrc(video.thumbnail);
              }
            }}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div className="h-full w-full bg-muted/30" />
        )}

        {isActive && !isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/25">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-background/90 text-foreground">
              <Loader2 className="h-10 w-10 animate-spin" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ShortsPlayerFeed({
  videos,
  initialVideoId,
  isDescOpen,
  onDescOpenChange,
  onActiveVideoChange,
  onClose,
}: ShortsPlayerFeedProps) {
  const initialIndex = Math.max(
    0,
    videos.findIndex((v) => v.id === initialVideoId),
  );
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const hasScrolledInitialRef = useRef(false);

  // Position scroll container directly on the clicked video BEFORE first paint (zero flash / zero scroll animation)
  useLayoutEffect(() => {
    if (hasScrolledInitialRef.current) return;
    const root = containerRef.current;
    if (root) {
      root.scrollTop = root.clientHeight * initialIndex;
      hasScrolledInitialRef.current = true;
    }
  }, [initialIndex]);

  // Track which Short is currently snapped into view
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!hasScrolledInitialRef.current) return;
        let bestEntry: IntersectionObserverEntry | null = null;
        for (const entry of entries) {
          if (
            entry.isIntersecting &&
            (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio)
          ) {
            bestEntry = entry;
          }
        }
        if (bestEntry) {
          const idx = Number(
            (bestEntry.target as HTMLElement).dataset.slideIndex,
          );
          if (!Number.isNaN(idx)) {
            setActiveIndex(idx);
            const nextVideo = videos[idx];
            if (nextVideo) onActiveVideoChange?.(nextVideo.id);
          }
        }
      },
      {
        root,
        threshold: [0.55, 0.75, 0.9],
      },
    );

    slideRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [videos, onActiveVideoChange]);

  const scrollToIndex = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(videos.length - 1, index));
      const target = slideRefs.current[clamped];
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [videos.length],
  );

  // Close description panel whenever user scrolls to a different Short
  useEffect(() => {
    onDescOpenChange(false);
  }, [activeIndex, onDescOpenChange]);

  // Keyboard navigation: ArrowUp/ArrowDown + Escape (closes description first, then exits feed)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "ArrowDown" || e.key === "j") {
        if (isDescOpen) return;
        e.preventDefault();
        scrollToIndex(activeIndex + 1);
      } else if (e.key === "ArrowUp" || e.key === "k") {
        if (isDescOpen) return;
        e.preventDefault();
        scrollToIndex(activeIndex - 1);
      } else if (e.key === "Escape") {
        e.preventDefault();
        if (isDescOpen) {
          onDescOpenChange(false);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, isDescOpen, onDescOpenChange, scrollToIndex, onClose]);

  return (
    <div className="relative h-[calc(100vh-4rem)] mt-16 w-full overflow-hidden bg-background">
      {/* Desktop/laptop side Back & Description buttons (mobile uses header buttons) */}
      <div className="hidden lg:flex pointer-events-none absolute left-4 top-4 z-20 items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          className="pointer-events-auto gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </Button>

        <Button
          type="button"
          variant={isDescOpen ? "secondary" : "outline"}
          size="sm"
          onClick={() => onDescOpenChange(!isDescOpen)}
          className="pointer-events-auto gap-1.5 cursor-pointer"
        >
          <FileText className="h-4 w-4" />
          <span>Description</span>
        </Button>
      </div>

      {/* Desktop fixed right Prev/Next controls */}
      <div className="hidden sm:flex fixed right-5 top-1/2 -translate-y-1/2 z-20 flex-col gap-2.5">
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={activeIndex === 0 || isDescOpen}
          onClick={() => scrollToIndex(activeIndex - 1)}
          aria-label="Previous video"
          className="h-10 w-10 rounded-full bg-background/90 backdrop-blur-sm cursor-pointer"
        >
          <ChevronUp className="h-5 w-5" />
        </Button>

        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={activeIndex === videos.length - 1 || isDescOpen}
          onClick={() => scrollToIndex(activeIndex + 1)}
          aria-label="Next video"
          className="h-10 w-10 rounded-full bg-background/90 backdrop-blur-sm cursor-pointer"
        >
          <ChevronDown className="h-5 w-5" />
        </Button>
      </div>

      {/* Snap-scroll vertical Shorts feed — locked when description drawer is open */}
      <div
        ref={containerRef}
        className={cn(
          "h-full w-full snap-y snap-mandatory",
          isDescOpen ? "overflow-y-hidden" : "overflow-y-auto",
        )}
      >
        {videos.map((video, idx) => {
          const isActive = idx === activeIndex;

          return (
            <div
              key={`${video.id}-${video.position}`}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              data-slide-index={idx}
              className="flex h-full w-full snap-start snap-always items-center justify-center pt-20 lg:pt-0"
            >
              <div className="relative h-full max-w-full aspect-[9/16] overflow-hidden bg-background border border-border/50">
                <ShortSlideMedia video={video} isActive={isActive} />

                {/* 90% bottom-to-top Description drawer strictly inside the video frame (pure Shadcn default, no blur) */}
                {isActive && (
                  <div
                    className={cn(
                      "absolute inset-x-0 bottom-0 z-30 flex h-[90%] flex-col rounded-t-xl border-t border-border bg-card text-card-foreground transition-transform duration-300 ease-out",
                      isDescOpen
                        ? "translate-y-0"
                        : "pointer-events-none translate-y-full",
                    )}
                    aria-hidden={!isDescOpen}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-border px-4 py-3">
                      <span className="text-sm font-semibold text-foreground">
                        Description
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onDescOpenChange(false)}
                        aria-label="Close description"
                        className="h-8 w-8 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Title + Description */}
                    <ScrollArea className="flex-1 px-4 py-4">
                      <div className="space-y-3 pb-4">
                        <div className="space-y-2">
                          <h2 className="text-base font-semibold leading-snug text-foreground">
                            {video.title}
                          </h2>
                          {video.durationFormatted &&
                            video.durationFormatted !== "0:00" && (
                              <Badge
                                variant="secondary"
                                className="font-mono text-[11px]"
                              >
                                {video.durationFormatted}
                              </Badge>
                            )}
                        </div>

                        <div className="border-t border-border pt-3">
                          {video.description ? (
                            <DescriptionText text={video.description} />
                          ) : (
                            <p className="text-sm text-muted-foreground">
                              No description provided for this video.
                            </p>
                          )}
                        </div>
                      </div>
                    </ScrollArea>

                    {/* Footer */}
                    <div className="border-t border-border p-3">
                      <YoutubeLinkButton
                        href={`https://www.youtube.com/shorts/${video.id}`}
                        label="Watch on YouTube"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
