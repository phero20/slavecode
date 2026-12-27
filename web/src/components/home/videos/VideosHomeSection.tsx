"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VideoCard } from "@/components/videos/video-card";
import { YoutubeLinkButton } from "@/components/shared/YoutubeLinkButton";
import { YOUTUBE_CHANNEL_URL } from "@/constants/youtube";
import type { YoutubeVideo } from "@/types/youtube";

const FEATURED_VIDEO: YoutubeVideo = {
  id: "EjvFe9yhaFo",
  title: "LeetCode 41: First Missing Positive (Python) | DSA #12",
  description:
    "Full visual dry run of First Missing Positive in O(n) time and O(1) space.",
  thumbnail: "https://i.ytimg.com/vi/EjvFe9yhaFo/sardefault.jpg",
  position: 0,
  durationSec: 174,
  durationFormatted: "2:54",
  publishedAt: "",
};

export const VideosHomeSection = () => {
  return (
    <section className="relative w-full overflow-hidden bg-background py-20 sm:py-28 border-b">
      <div className="mx-auto max-w-7xl px-4 md:px-8 relative z-10">
        {/* Centered Videos Header (matching ProjectsHomeSection pattern) */}
        <div className="flex flex-col items-center justify-center text-center max-w-5xl mx-auto mb-14">
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground mb-4">
            Videos
          </h2>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed max-w-3xl mx-auto">
            Understand complex concepts visually. <br className="hidden sm:block" />
            Watch clear breakdowns and walkthroughs organized into playlists right inside SlaveCode.
          </p>
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-8 items-center">
          {/* Left Column: Heading, Copy & 2 CTAs */}
          <div className="flex flex-col items-start text-left max-w-2xl lg:pr-10 relative z-30 order-2 lg:order-1">
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground mb-6 leading-[1.1]">
              Learn Visually <br className="hidden md:block" />
              <span className="text-primary">with Guided Videos</span>
            </h2>

            <div className="flex flex-col gap-6 text-lg text-muted-foreground leading-relaxed mb-6">
              <p>
                Stuck on a tricky concept or engineering topic? Watch clear
                visual breakdowns and step-by-step walkthroughs built to make
                things click.
              </p>
              <p>
                New videos are uploaded daily across all topics — every playlist
                stays organized and playable right inside SlaveCode so you can
                watch, switch topics, and jump straight into practice.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 relative z-30">
              <Button
                id="home-videos-cta-btn"
                variant="link"
                className="text-lg font-bold text-primary hover:text-primary/80 gap-2 h-auto p-0"
                asChild
              >
                <Link href="/videos">
                  Explore videos <ArrowRight className="ml-2 size-5" />
                </Link>
              </Button>

              <YoutubeLinkButton
                href={YOUTUBE_CHANNEL_URL}
                label="Watch Full Channel"
                className="w-auto h-9 px-4 text-sm"
              />
            </div>
          </div>

          {/* Right Column: Single Featured Video Preview (non-clickable, no hover) */}
          <div className="relative flex justify-center pointer-events-none select-none order-1 lg:order-2">
            <div className="w-full max-w-[300px] sm:max-w-[360px]">
              <VideoCard
                video={FEATURED_VIDEO}
                className="cursor-default pointer-events-none hover:border-border"
              />
            </div>

            {/* Bottom Fade Overlay matching ProjectsHomeSection */}
            <div className="absolute -inset-x-4 -bottom-12 sm:-bottom-16 h-48 sm:h-64 bg-linear-to-t from-background via-background/85 to-transparent z-20 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Section-level Bottom Fade Overlay blending the bottom into background */}
      <div className="hidden lg:block absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-background via-background/80 to-transparent z-20 pointer-events-none" />
    </section>
  );
};

export default VideosHomeSection;
