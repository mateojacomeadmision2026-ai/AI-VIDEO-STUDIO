const P: Record<string, string> = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  atlas: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zm0 0v14m6-12v14',
  flask: 'M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7 15h10',
  cards: 'M4 7h12v13H4zM8 4h12v13',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4-4',
  star: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z',
  note: 'M5 4h10l4 4v12H5zM15 4v4h4M8 12h8M8 16h6',
  chevron: 'm9 6 6 6-6 6',
  back: 'm15 6-6 6 6 6',
  print: 'M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v6H7z',
  download: 'M12 4v11m0 0-4-4m4 4 4-4M5 20h14',
  upload: 'M12 20V9m0 0-4 4m4-4 4 4M5 4h14',
  cube: 'm12 3 8 4.5v9L12 21l-8-4.5v-9zm0 0v18m8-13.5-8 4.5-8-4.5',
  settings: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm8.5 3a8.5 8.5 0 0 0-.2-1.8l2-1.6-2-3.4-2.4.9a8.5 8.5 0 0 0-3.1-1.8L14.4 2h-4l-.4 2.3a8.5 8.5 0 0 0-3.1 1.8l-2.4-.9-2 3.4 2 1.6a8.5 8.5 0 0 0 0 3.6l-2 1.6 2 3.4 2.4-.9a8.5 8.5 0 0 0 3.1 1.8l.4 2.3h4l.4-2.3a8.5 8.5 0 0 0 3.1-1.8l2.4.9 2-3.4-2-1.6c.1-.6.2-1.2.2-1.8z',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zm0 0v16M8 7h7',
  chat: 'M4 5h16v11H9l-5 4z',
  info: 'M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  check: 'm5 12 5 5 9-10',
  x: 'm6 6 12 12M18 6 6 18',
  play: 'M7 4v16l13-8z',
  pause: 'M7 4h4v16H7zm6 0h4v16h-4z',
  layers: 'm12 3 9 5-9 5-9-5zm-9 9 9 5 9-5m-18 4 9 5 9-5',
  nerve: 'M12 3v6m0 0-5 5m5-5 5 5M7 14l-3 7m3-7 2 7m8-7 3 7m-3-7-2 7',
  glossary: 'M4 4h7v16H4zm9 0h7v16h-7zM6 8h3m6 0h3',
  lab: 'M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3',
  chart: 'M4 20V4m0 16h16M8 16v-5m4 5V8m4 8v-3',
  shield: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z',
  refresh: 'M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5',
  trash: 'M5 7h14M10 11v6m4-6v6M9 7l1-3h4l1 3M6 7l1 13h10l1-13',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
};

export function Icon({ name, size = 22, filled = false, label }: { name: keyof typeof P | string; size?: number; filled?: boolean; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden={label ? undefined : true} role={label ? 'img' : undefined} aria-label={label}>
      <path d={P[name] ?? P.info} />
    </svg>
  );
}
