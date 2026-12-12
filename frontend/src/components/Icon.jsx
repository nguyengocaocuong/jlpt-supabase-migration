// Bộ icon SVG nét tròn thống nhất như mockup (không dùng emoji/glyph).
const PATHS = {
  home: 'M4 11.5 12 4l8 7.5M6.5 9.5V20h11V9.5',
  book: 'M5 4h13a1 1 0 0 1 1 1v15H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1Zm0 13a2 2 0 0 1 2-2h12',
  refresh: 'M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5',
  pen: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
  bookmark: 'M6 3h12v18l-6-4.5L6 21Z',
  grid: 'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z',
  star: 'm12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.8Z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4 3a7.9 7.9 0 0 0 .1-1.5l2-1.5-2-3.4-2.3 1a8 8 0 0 0-2.6-1.5L14.2 3h-4l-.4 3.1a8 8 0 0 0-2.6 1.5l-2.3-1-2 3.4 2 1.5a7.9 7.9 0 0 0 0 3l-2 1.5 2 3.4 2.3-1a8 8 0 0 0 2.6 1.5l.4 3.1h4l.4-3.1a8 8 0 0 0 2.6-1.5l2.3 1 2-3.4Z',
  search: 'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm4.5 10.5L21 21',
  flame: 'M12 3c1 3-2 4.5-2 7a2.5 2.5 0 0 0 5 0c0-1-.5-1.8-1-2.5 2 1.2 3.5 3.3 3.5 5.7A5.5 5.5 0 0 1 12 18.5a5.5 5.5 0 0 1-5.5-5.5C6.5 8 10 6 12 3Z',
  medal: 'M9 3h6l-1.5 6h-3ZM12 21a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11Zm0-8 .9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3Z',
  briefcase: 'M3 8h18v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Zm6 0V6a3 3 0 0 1 3-3 3 3 0 0 1 3 3v2M3 13h18',
  bow: 'M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-6 9c0-3.3 2.7-6 6-6s6 2.7 6 6',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 1 3.5 10.9c-.7.5-1 1.2-1 2.1h-5c0-.9-.3-1.6-1-2.1A6 6 0 0 1 12 3Z',
  chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Zm9.5 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  panel: 'M4 5h16v14H4ZM9.5 5v14',
  play: 'M7 4.5v15l13-7.5Z',
  check: 'm4.5 12.5 5 5 10-11',
};

export default function Icon({ name, size = 21, strokeWidth = 1.9 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name] || PATHS.grid} />
    </svg>
  );
}
