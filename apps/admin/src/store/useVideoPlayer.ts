import { create } from 'zustand';

export type PlayingVideo = {
  videoId: string;
  title: string;
};

type VideoPlayerState = {
  video: PlayingVideo | null;
  play: (video: PlayingVideo) => void;
  close: () => void;
};

export const useVideoPlayer = create<VideoPlayerState>((set) => ({
  video: null,
  play: (video) => set({ video }),
  close: () => set({ video: null }),
}));
