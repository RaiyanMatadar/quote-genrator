/**
 * Demo walkthrough video configuration for the home landing section.
 *
 * To swap in a new recording:
 * 1. Replace `public/videos/demo.mp4` (and optional `public/videos/demo-poster.png` / `.vtt` captions), OR
 * 2. Update the fields below.
 */
export interface DemoVideoConfig {
  /** Local video asset path served from `public/` (must not be a third-party hotlink). */
  src: string;
  /** Optional local poster image path served from `public/` (falls back to the HTML editor mockup when empty). */
  poster: string;
  /** Human duration badge displayed on the poster overlay (e.g. "0:30"). */
  durationLabel: string;
  /** Optional WebVTT captions track path served from `public/`. */
  captionsSrc?: string;
}

export const DEMO_VIDEO: DemoVideoConfig = {
  src: '/videos/demo.mp4',
  poster: '',
  durationLabel: '0:30',
  captionsSrc: undefined,
};
