const paths: Record<string, string> = {
  world:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v2",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  cal: "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M7 14h2m4 0h3M7 17h2",
  menu: "M3 6h18M3 12h18M3 18h18",
  x: "M5 5l14 14M5 19 19 5",
  reset: "M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7",
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  ok: "M4 12l5 5L20 6",
  bag: "M4 7h16l1 14H3zM8 10V6a4 4 0 1 1 8 0v4",
  lock: "M5 10h14v11H5zM8 10V6a4 4 0 1 1 8 0v4M12 14v3",
  video: "M4 5h16q2 0 2 3v8q0 3-2 3H4q-2 0-2-3V8q0-3 2-3M10 9l5 3-5 3z",
  chart: "M4 20V11m6 9V4m6 16V8m5 12H2",
  task: "M9 3h6v4H9zM8 5H4v16h16V5h-4M8 14l3 3 5-6",
  goal: "M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5L22 2m-5 1v4h4",
  case: "M3 7h18v14H3zM8 7V3h8v4M3 13h18M12 12v3",
  plus: "M12 4v16M4 12h16",
  doc: "M5 2h10l5 5v15H5zM14 2v6h6M9 12h7M9 16h7",
  bank: "M3 6h18v13H3zM3 10h18M6 15h4",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  home: "M3 11l9-8 9 8v10h-7v-7h-4v7H3z",
};
export default function Icon({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.7"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      <path d={paths[name]} />
    </svg>
  );
}
