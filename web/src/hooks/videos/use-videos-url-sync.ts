"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useVideosStore } from "@/store/use-videos-store";

/**
 * Syncs `/videos` playlist and active video state with `?playlist=...&v=...`
 * using `window.history.replaceState` so scrolling and switching stay instant
 * without triggering Next.js RSC refetches or iframe flicker.
 *
 * Uses per-mount hydration state so navigating back to `/videos?playlist=...`
 * from another page (e.g. `/roadmap`) always reads the fresh URL instead of
 * restoring stale Zustand state from a previous visit.
 */
export function useVideosUrlSync(defaultPlaylistId: string) {
  const searchParams = useSearchParams();
  const didHydrateRef = useRef(false);
  const [hasHydratedUrl, setHasHydratedUrl] = useState(false);

  const selectedPlaylistId = useVideosStore((s) => s.selectedPlaylistId);
  const activeVideoId = useVideosStore((s) => s.activeVideoId);
  const hydrateFromUrl = useVideosStore((s) => s.hydrateFromUrl);

  // Hydrate store from the fresh URL once per mount
  useEffect(() => {
    if (didHydrateRef.current) return;
    didHydrateRef.current = true;

    const liveParams =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : searchParams;

    const urlPlaylist = liveParams.get("playlist") || defaultPlaylistId || "";
    const urlVideo = liveParams.get("v");
    hydrateFromUrl(urlPlaylist, urlVideo || null);
    setHasHydratedUrl(true);
  }, [searchParams, defaultPlaylistId, hydrateFromUrl]);

  const effectivePlaylistId = selectedPlaylistId || defaultPlaylistId || "";

  // Write current playlist & active video back to the URL bar without navigation flicker
  useEffect(() => {
    if (!hasHydratedUrl || typeof window === "undefined") return;

    const url = new URL(window.location.href);
    const currentPlaylist = url.searchParams.get("playlist") || "";
    const currentVideo = url.searchParams.get("v") || "";

    const nextPlaylist = effectivePlaylistId;
    const nextVideo = activeVideoId || "";

    if (currentPlaylist === nextPlaylist && currentVideo === nextVideo) return;

    if (nextPlaylist) {
      url.searchParams.set("playlist", nextPlaylist);
    } else {
      url.searchParams.delete("playlist");
    }

    if (nextVideo) {
      url.searchParams.set("v", nextVideo);
    } else {
      url.searchParams.delete("v");
    }

    const nextHref = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(window.history.state, "", nextHref);
  }, [hasHydratedUrl, effectivePlaylistId, activeVideoId]);

  return { effectivePlaylistId, hasHydratedUrl };
}
