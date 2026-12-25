// Единый словарь пиктограмм 24x24. Один знак рисуется одинаково у обоих игроков.
const P: Record<string, string> = {
  moon: "M16 3a9.5 9.5 0 1 0 5 13A8 8 0 0 1 16 3z", fish: "M2 12c4-6 11-6 15 0-4 6-11 6-15 0zM17 12l5-4v8zM6.5 11v.2", key: "M8 8a4 4 0 1 0 0 .1M11 10l9 9M17 16l-2.500 2.500M20 19l-2.500 2.500",
  umbrella: "M2 12a10 9 0 0 1 20 0zM12 12v7a2 2 0 0 1-4 0M12 3V1.500", shoe: "M3 8h6l3 4 7 2c2 .6 2 4 2 4H3zM3 18v2h18v-2", boot: "M7 2h7v11l6 3c1.500 1 1 5 1 5H7zM7 18h14",
  gull: "M1 9c4-4 8-3 11 3 3-6 7-7 11-3M12 12l0 3", anchor: "M12 6a2 2 0 1 0 0-.1M12 8v13M7 11h10M4 14c0 5 4 7 8 7s8-2 8-7l-2.500 2M4 14l2.500 2", wave: "M1 9c3-4 5-4 7.300 0s4.500 4 7.300 0 4.500-4 7.300 0M1 16c3-4 5-4 7.300 0s4.500 4 7.300 0 4.500-4 7.300 0",
  pine: "M12 2v20M12 5l-5 4M12 5l5 4M12 9l-7 5M12 9l7 5M12 14l-8 5M12 14l8 5", fir: "M12 2l5 7h-3l5 6h-4l4 5H5l4-5H5l5-6H7zM12 20v3",
  whale: "M2 13c0-5 5-7 9-7 6 0 8 4 8 7 2 0 3-2 3-4M19 13c0 4-4 6-9 6-5 0-8-2-8-6zM11 6c0-3-2-4-4-4M11 6c0-3 2-4 4-4M6 12v.2", apple: "M12 7c-3-3-9-1-8 6 1 5 4 9 8 7 4 2 7-2 8-7 1-7-5-9-8-6zM12 7c0-3 1-4 3-5",
  house: "M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6", cat: "M5 4l3 4h8l3-4v9a7 7 0 0 1-14 0zM9 12v.5M15 12v.5M12 15v1M2 14l4 .5M22 14l-4 .5", sun: "M12 7a5 5 0 1 0 .1 0M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2",
  river: "M9 2c-6 6 6 9 0 20M16 2c-6 6 6 9 0 20M2 12h3M19 12h3", bird: "M3 12c4-1 5-6 9-6 3 0 4 2 4 4l5 1-5 2c-1 4-4 6-8 6l-5 3 3-5M14 9v.2", eye: "M1 12c5-8 17-8 22 0-5 8-17 8-22 0zM12 8.500a3.500 3.500 0 1 0 .1 0",
  duckfly: "M2 15c4 1 8 1 12-1l4-4 4 0-3 2c-1 5-6 7-11 6zM9 15C7 9 8 4 10 1c3 4 4 8 3 12M13 13c2-5 5-8 8-9-1 3-2 5-4 7", duckswim: "M3 13c2 1 5 1 8 0V8a3 3 0 0 1 6 0l3 1-3 1v3c0 3-3 4-7 4s-7-1-7-4zM2 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0M14 7.500v.2", goose: "M2 16c3 1 6 0 9-1 3-1 4-6 4-10a2.500 2.500 0 0 1 5 0l2.500 1-2.500.500c0 8-2 14-9 14-5 0-8-2-9-4.500zM9 20v3M13 20v3",
  letter: "M2 10l10-7 10 7v12H2zM2 10l10 7 10-7M2 22l8-7M22 22l-8-7", bell: "M6 17V10a6 6 0 0 1 12 0v7l2 2H4zM10 21a2 2 0 0 0 4 0M12 4V2", cup: "M4 7h12v7a6 6 0 0 1-12 0zM16 9h2a2.500 2.500 0 0 1 0 5h-2M3 22h14M8 4V2M12 4V2",
  steps: "M6 3c3 0 3 4 2 8H5C3 7 4 3 6 3zM5 13h3v2a1.500 1.500 0 0 1-3 0zM17 8c3 0 3 4 2 8h-3c-2-4-1-8 1-8zM16 18h3v2a1.500 1.500 0 0 1-3 0z", door: "M5 22V2h14v20M2 22h20M15 12v1", keys: "M9 6a4 4 0 1 0 0 .1M7 10v11M7 17h3M7 21h3M12 8l7 9M16 13l2.500-2M19 17l2.500-2",
  horn: "M3 9h5l9-6v18l-9-6H3zM20 8c2 2 2 6 0 8", drop: "M12 2c5 7 7 10 7 13a7 7 0 0 1-14 0c0-3 2-6 7-13z", light: "M9 8h6l2 14H7zM9 8V5h6v3M12 5V2M2 4l5 2M22 4l-5 2M8 13h8M8 17h8", grate: "M3 3h18v18H3zM8 3v18M12 3v18M16 3v18M3 12h18",
  sliders: "M3 7h10M17 7h4M15 5v4M3 17h4M11 17h10M9 15v4", bar: "M3 12h18", cross: "M5 5l14 14M19 5L5 19", dots: "M7 10a2 2 0 1 0 .1 0M17 10a2 2 0 1 0 .1 0",
};
export const Icon = ({ n, size = 24, x, y, fill }: { n: string; size?: number; x?: number; y?: number; fill?: string }) => (
  <svg x={x} y={y} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={fill ?? "currentColor"} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n] ?? "M4 4h16v16H4z"} /></svg>
);
export const ICONS = Object.keys(P);
