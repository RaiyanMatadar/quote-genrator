/**
 * Demo walkthrough video configuration for the home landing section.
 *
 * Re-generate light and dark 30-second recordings + posters with:
 *   npm run generate:video
 */
export interface DemoVideoConfig {
  /** Light-mode WebM recording path served from `public/`. */
  src: string;
  /** Dark-mode WebM recording path served from `public/`. */
  darkSrc: string;
  /** Optional light-mode MP4 recording path served from `public/`. */
  mp4Src?: string;
  /** Optional dark-mode MP4 recording path served from `public/`. */
  darkMp4Src?: string;
  /** Light-mode poster image path served from `public/`. */
  poster: string;
  /** Dark-mode poster image path served from `public/`. */
  darkPoster: string;
  /** Human duration badge displayed on the poster overlay (e.g. "0:30"). */
  durationLabel: string;
  /** Optional WebVTT captions track path served from `public/`. */
  captionsSrc?: string;
}

export const DEMO_VIDEO: DemoVideoConfig = {
  src: '/videos/demo.webm',
  darkSrc: '/videos/demo-dark.webm',
  mp4Src: '/videos/demo.mp4',
  darkMp4Src: '/videos/demo-dark.mp4',
  poster: '/videos/demo-poster.webp',
  darkPoster: '/videos/demo-poster-dark.webp',
  durationLabel: '0:30',
  captionsSrc: undefined,
};
