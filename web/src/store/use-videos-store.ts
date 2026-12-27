import { create } from "zustand";

export interface VideosState {
  selectedPlaylistId: string;
  activeVideoId: string | null;
  isDescOpen: boolean;
  searchQuery: string;

  hydrateFromUrl: (playlistId: string, videoId: string | null) => void;
  selectPlaylist: (playlistId: string) => void;
  openVideo: (videoId: string) => void;
  setActiveVideoId: (videoId: string | null) => void;
  closeVideo: () => void;
  setDescOpen: (open: boolean) => void;
  toggleDesc: () => void;
  setSearchQuery: (query: string) => void;
}

export const useVideosStore = create<VideosState>((set) => ({
  selectedPlaylistId: "",
  activeVideoId: null,
  isDescOpen: false,
  searchQuery: "",

  hydrateFromUrl: (playlistId, videoId) =>
    set({
      selectedPlaylistId: playlistId,
      activeVideoId: videoId,
      isDescOpen: false,
    }),

  selectPlaylist: (playlistId) =>
    set({
      selectedPlaylistId: playlistId,
      activeVideoId: null,
      isDescOpen: false,
      searchQuery: "",
    }),

  openVideo: (videoId) =>
    set({
      activeVideoId: videoId,
      isDescOpen: false,
    }),

  setActiveVideoId: (videoId) =>
    set({
      activeVideoId: videoId,
    }),

  closeVideo: () =>
    set({
      activeVideoId: null,
      isDescOpen: false,
    }),

  setDescOpen: (open) => set({ isDescOpen: open }),
  toggleDesc: () => set((state) => ({ isDescOpen: !state.isDescOpen })),
  setSearchQuery: (query) => set({ searchQuery: query }),
}));
