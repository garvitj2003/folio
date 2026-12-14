import type { AlbumItem } from "@/config/types";

export const songsSectionConfig = {
  title: "My daily listen",
  subtitle: "Albums on repeat",
  href: "/#songs",
  defaultAlbumId: "blonde",
  empty: "More albums will find their way here.",
} as const;

export const albumsConfig: AlbumItem[] = [
  {
    id: "blonde",
    title: "Blonde",
    artist: "Frank Ocean",
    year: 2016,
    note: "Beat switches that never age",
    accent: "primary",
    tracks: [
      { id: "nights", title: "Nights", note: "Wait for 3:30" },
      { id: "pink-white", title: "Pink + White" },
      { id: "self-control", title: "Self Control" },
    ],
    order: 1,
    enabled: true,
  },
  {
    id: "currents",
    title: "Currents",
    artist: "Tame Impala",
    year: 2015,
    note: "Late-night synth reset",
    accent: "chart-2",
    tracks: [
      { id: "less-i-know", title: "The Less I Know The Better" },
      { id: "let-it-happen", title: "Let It Happen" },
      { id: "new-person", title: "New Person, Same Old Mistakes" },
    ],
    order: 2,
    enabled: true,
  },
  {
    id: "hurry-up-were-dreaming",
    title: "Hurry Up, We're Dreaming",
    artist: "M83",
    year: 2011,
    note: "Shipping fuel",
    accent: "chart-1",
    tracks: [
      { id: "midnight-city", title: "Midnight City" },
      { id: "wait", title: "Wait" },
    ],
    order: 3,
    enabled: true,
  },
  {
    id: "favourite-worst-nightmare",
    title: "Favourite Worst Nightmare",
    artist: "Arctic Monkeys",
    year: 2007,
    note: "Always hits at volume",
    accent: "chart-3",
    tracks: [
      { id: "505", title: "505" },
      { id: "brianstorm", title: "Brianstorm" },
      { id: "fluorescent-adolescent", title: "Fluorescent Adolescent" },
    ],
    order: 4,
    enabled: true,
  },
  {
    id: "kid-a",
    title: "Kid A",
    artist: "Radiohead",
    year: 2000,
    note: "Deep focus loop",
    accent: "chart-4",
    tracks: [
      { id: "everything-in-its-right-place", title: "Everything In Its Right Place" },
      { id: "how-to-disappear", title: "How to Disappear Completely" },
    ],
    order: 5,
    enabled: true,
  },
];

export function getEnabledAlbums(): AlbumItem[] {
  return [...albumsConfig]
    .filter((album) => album.enabled !== false && album.tracks.length > 0)
    .sort((a, b) => a.order - b.order);
}
