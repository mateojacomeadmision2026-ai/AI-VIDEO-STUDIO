import type { SVGProps } from 'react';

const PATHS = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  atlas: 'M12 3c-2 0-3 1.4-3 3s1 3 3 3 3-1.4 3-3-1-3-3-3Zm-4.5 7.5C6 11 5 12.5 5 14.5V21m14 0v-6.5c0-2-1-3.5-2.5-4M9 21v-6m6 6v-6m-6 0h6',
  or: 'M4 18h16M6 18v3m12-3v3M5 14h14l-1.5 4h-11zM12 3v4m-5 0h10a2 2 0 0 1 0 0l-1 3H8L7 7Z',
  suture: 'M4 20c5-1 9-5 10-10M14 10a4 4 0 1 1 4 4M18 14c-1 3-3 5-6 6m-8 0 2-2',
  instruments: 'M6 4a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm0 11a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM8 8l12 10M8 16 20 6',
  challenge: 'M5 21V4m0 0h11l-2 4 2 4H5',
  library: 'M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zm0 0v15m15-2v3H6',
  progress: 'M4 20V10m6 10V4m6 16v-7m4 7H3',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  eyeOff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  reset: 'M4 4v6h6M20 20v-6h-6M5 15a7 7 0 0 0 12.9 2M19 9A7 7 0 0 0 6.1 7',
  focus: 'M4 8V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4m8-1a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  play: 'M7 4v16l13-8z',
  pause: 'M7 4h4v16H7zm6 0h4v16h-4z',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'm4 12 5 5L20 6',
  chevronRight: 'm9 5 7 7-7 7',
  chevronLeft: 'm15 5-7 7 7 7',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-11v6m0-9.5v.5',
  download: 'M12 3v12m0 0-5-5m5 5 5-5M4 21h16',
  upload: 'M12 21V9m0 0-5 5m5-5 5 5M4 3h16',
  tag: 'M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9zM7.5 7.5h.01',
  transparency: 'M12 3a9 9 0 1 0 0 18V3Z M12 3a9 9 0 0 1 0 18',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  replay: 'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z',
  sparkle: 'M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5m7 7L18 18M6 18l2.5-2.5m7-7L18 6',
  compare: 'M8 3v18M16 3v18M3 8h5m8 0h5M3 16h5m8 0h5',
  quiz: 'M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V15m0 3.5v.5',
  light: 'M9 18h6m-5 3h4M12 3a6 6 0 0 0-3.6 10.8c.4.3.6.8.6 1.2V16h6v-1c0-.4.2-.9.6-1.2A6 6 0 0 0 12 3Z',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      <path d={PATHS[name]} />
    </svg>
  );
}
