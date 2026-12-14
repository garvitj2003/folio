"use client";

import { ArrowUpRight } from "@/components/shared/site-icons";
import { socialsConfig } from "@/config/socials";
import type { AlbumItem, AlbumTrack, SongAccent } from "@/config/types";
import { cn } from "@/lib/utils";
import { Disc3, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DoubleHearts } from "trazo-stickers";
import styles from "./songs.module.css";

const CONNECT_URL =
  socialsConfig.find((social) => social.id === "x")?.href ??
  "https://x.com/GarvitXalt";

const ACCENT_SURFACE: Record<SongAccent, string> = {
  primary: "bg-primary text-primary-foreground",
  "chart-1": "bg-chart-1 text-background",
  "chart-2": "bg-chart-2 text-background",
  "chart-3": "bg-chart-3 text-background",
  "chart-4": "bg-chart-4 text-background",
};

const SPINE_TILTS = [
  "-rotate-1",
  "rotate-[0.8deg]",
  "-rotate-[0.6deg]",
  "rotate-[1.2deg]",
  "-rotate-[0.9deg]",
];

function AlbumCoverArt({
  album,
  sizeClass,
}: {
  album: AlbumItem;
  sizeClass: string;
}) {
  const [failed, setFailed] = useState(false);
  const accent = ACCENT_SURFACE[album.accent ?? "primary"];

  if (failed) {
    return (
      <div
        className={cn(
          "flex flex-col justify-between p-3 select-none",
          accent,
          sizeClass,
        )}
      >
        <div className="flex items-center justify-between gap-1 opacity-80">
          <Disc3 aria-hidden="true" className="size-4 shrink-0" />
          <span className="font-mono text-[9px] uppercase tracking-widest">
            33 RPM
          </span>
        </div>
        <div>
          <p className="line-clamp-2 font-serif text-base italic leading-tight">
            {album.title}
          </p>
          <p className="mt-0.5 truncate text-[11px] opacity-80">
            {album.artist}
          </p>
        </div>
      </div>
    );
  }

  return (
    // Proxied from /api/song-media/[id] so strict CSP 'self' holds without external hosts.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/api/song-media/${encodeURIComponent(album.id)}?type=cover`}
      alt={`${album.title} by ${album.artist} album cover`}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("object-cover", sizeClass)}
    />
  );
}

function InteractiveHeadphones({
  isPlaying,
  onClick,
}: {
  isPlaying: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? "Pause daily listen preview" : "Play daily listen preview"}
      title={isPlaying ? "Pause" : "Play my fav part"}
      className={cn(
        styles.headphonesBtn,
        isPlaying && styles.headphonesPlaying,
        "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      )}
    >
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        focusable="false"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(styles.headphonesSvg, "size-7 overflow-visible")}
      >
        <g className={styles.headphonesWaves}>
          <path
            d="M14.3 20c-.8 1.2-.8 3.8 0 5"
            stroke="var(--primary)"
            strokeWidth="1.8"
          />
          <path
            d="M21.7 20c.8 1.2.8 3.8 0 5"
            stroke="var(--primary)"
            strokeWidth="1.8"
          />
          <path
            d="M17.2 24.4V18.8l3-.8v4.6"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <circle cx="15.9" cy="24.6" r="1.35" fill="currentColor" />
          <circle cx="18.9" cy="22.8" r="1.35" fill="currentColor" />
        </g>

        <path
          d="M7.5 19.5V16a10.5 10.5 0 0 1 21 0v3.5"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path
          d="M11.8 8.3a7.8 7.8 0 0 1 12.4 0"
          stroke="var(--primary)"
          strokeWidth="2.1"
        />

        <g className={styles.headphonesCupLeft}>
          <rect
            x="4.5"
            y="17"
            width="6.2"
            height="10.8"
            rx="3.1"
            fill="var(--chart-1)"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M8.3 19.6v5.6"
            stroke="currentColor"
            strokeWidth="1.35"
            opacity="0.45"
          />
        </g>

        <g className={styles.headphonesCupRight}>
          <rect
            x="25.3"
            y="17"
            width="6.2"
            height="10.8"
            rx="3.1"
            fill="var(--chart-1)"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M27.7 19.6v5.6"
            stroke="currentColor"
            strokeWidth="1.35"
            opacity="0.45"
          />
        </g>
      </svg>
    </button>
  );
}

function EqualizerBars() {
  return (
    <span aria-hidden="true" className="inline-flex h-3 items-end gap-0.5">
      <span className={cn(styles.eqBar, "h-2.5 w-0.5 rounded-full bg-current")} />
      <span className={cn(styles.eqBar, "h-2.5 w-0.5 rounded-full bg-current")} />
      <span className={cn(styles.eqBar, "h-2.5 w-0.5 rounded-full bg-current")} />
    </span>
  );
}

export function SongsShelf({
  albums,
  title,
  subtitle,
  defaultAlbumId,
  emptyMessage,
}: {
  albums: readonly AlbumItem[];
  title: string;
  subtitle: string;
  defaultAlbumId?: string;
  emptyMessage: string;
}) {
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(() =>
    albums.some((album) => album.id === defaultAlbumId)
      ? (defaultAlbumId ?? null)
      : (albums[0]?.id ?? null),
  );
  const [selectedTrackByAlbum, setSelectedTrackByAlbum] = useState<
    Record<string, string>
  >({});
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playingKeyRef = useRef<string | null>(null);

  const selectedAlbum =
    albums.find((album) => album.id === selectedAlbumId) ?? null;

  const activeTrack: AlbumTrack | null = selectedAlbum
    ? (selectedAlbum.tracks.find(
        (t) => t.id === selectedTrackByAlbum[selectedAlbum.id],
      ) ??
      selectedAlbum.tracks[0] ??
      null)
    : null;

  const activeTrackKey =
    selectedAlbum && activeTrack ? `${selectedAlbum.id}:${activeTrack.id}` : null;

  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    playingKeyRef.current = null;
    setPlayingKey(null);
    setProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && selectedAlbumId) {
        stopAudio();
        setSelectedAlbumId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedAlbumId, stopAudio]);

  const playTrack = (album: AlbumItem, track: AlbumTrack) => {
    const key = `${album.id}:${track.id}`;
    setSelectedTrackByAlbum((prev) => ({ ...prev, [album.id]: track.id }));

    if (playingKey === key) {
      audioRef.current?.pause();
      playingKeyRef.current = null;
      setPlayingKey(null);
      return;
    }

    const nextSrc = `/api/song-media/${encodeURIComponent(album.id)}?type=audio&track=${encodeURIComponent(track.id)}`;

    if (!audioRef.current) {
      const audio = new Audio();
      audio.addEventListener("timeupdate", () => {
        if (audio.duration > 0) {
          setProgress(audio.currentTime / audio.duration);
        }
      });
      audio.addEventListener("ended", () => {
        playingKeyRef.current = null;
        setPlayingKey(null);
        setProgress(0);
      });
      audio.addEventListener("error", () => {
        setFailedKey(playingKeyRef.current);
        playingKeyRef.current = null;
        setPlayingKey(null);
        setProgress(0);
      });
      audioRef.current = audio;
    }

    const audio = audioRef.current;
    if (!audio.src.endsWith(nextSrc)) {
      audio.src = nextSrc;
      setProgress(0);
    }

    setFailedKey(null);
    playingKeyRef.current = key;
    setPlayingKey(key);
    audio.play().catch(() => {
      setFailedKey(key);
      playingKeyRef.current = null;
      setPlayingKey(null);
    });
  };

  const handleSelectSleeve = (album: AlbumItem) => {
    if (selectedAlbumId === album.id) {
      stopAudio();
      setSelectedAlbumId(null);
      return;
    }
    if (playingKey && !playingKey.startsWith(`${album.id}:`)) {
      stopAudio();
    }
    setSelectedAlbumId(album.id);
  };

  const handleHeadphonesClick = () => {
    const album = selectedAlbum ?? albums[0];
    if (!album) return;
    if (!selectedAlbumId) {
      setSelectedAlbumId(album.id);
    }
    const track =
      album.tracks.find((t) => t.id === selectedTrackByAlbum[album.id]) ??
      album.tracks[0];
    if (track) playTrack(album, track);
  };

  const isSelectedAlbumPlaying =
    Boolean(selectedAlbum && playingKey?.startsWith(`${selectedAlbum.id}:`));

  if (albums.length === 0) {
    return (
      <>
        <div className="section-heading flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <InteractiveHeadphones isPlaying={false} onClick={() => {}} />
            <h2 id="songs-heading">{title}</h2>
          </div>
          <span className="font-serif text-sm font-normal italic text-muted-foreground">
            {subtitle}
          </span>
        </div>
        <p className="px-6 py-12 text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      </>
    );
  }

  return (
    <>
      <div className="section-heading flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <InteractiveHeadphones
            isPlaying={Boolean(playingKey)}
            onClick={handleHeadphonesClick}
          />
          <h2 id="songs-heading">{title}</h2>
        </div>
        <span className="font-serif text-sm font-normal italic text-muted-foreground">
          {subtitle}
        </span>
      </div>

      <div className="px-6 pt-5 pb-6">
        {/* Album record sleeves row */}
        <div
          role="listbox"
          aria-label="Album sleeves"
          className="flex items-end gap-2.5 overflow-x-auto pt-3 pb-2"
        >
          {albums.map((album, index) => {
            const isSelected = album.id === selectedAlbumId;
            const isAlbumPlaying = Boolean(
              playingKey?.startsWith(`${album.id}:`),
            );
            const tilt = SPINE_TILTS[index % SPINE_TILTS.length];
            const accent = ACCENT_SURFACE[album.accent ?? "primary"];

            return (
              <button
                key={album.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelectSleeve(album)}
                className={cn(
                  styles.sleeve,
                  !isSelected && styles.sleeveClosed,
                  "group relative flex shrink-0 cursor-pointer items-stretch overflow-hidden rounded-sm bg-card text-left ring-1 ring-inset ring-border/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isSelected
                    ? "h-36 w-36 ring-foreground/40 shadow-sm"
                    : cn("h-36 w-14 sm:w-16", tilt),
                )}
                title={`${album.title} by ${album.artist}`}
              >
                {isSelected ? (
                  <div className="relative size-full">
                    <AlbumCoverArt album={album} sizeClass="size-full" />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-foreground/15"
                    />
                    {isAlbumPlaying ? (
                      <span className="absolute right-2 bottom-2 flex items-center rounded-sm bg-background/85 px-1.5 py-1 text-foreground backdrop-blur-xs">
                        <EqualizerBars />
                      </span>
                    ) : null}
                  </div>
                ) : (
                  <div className="relative flex size-full">
                    <span
                      className={cn(
                        "flex w-5 shrink-0 items-center justify-center py-2",
                        accent,
                      )}
                    >
                      <span
                        className={cn(
                          styles.spineText,
                          "max-h-full truncate font-mono text-[9px] font-medium tracking-wider uppercase",
                        )}
                      >
                        {album.artist}
                      </span>
                    </span>
                    <div className="relative flex-1 overflow-hidden bg-muted/40">
                      <AlbumCoverArt
                        album={album}
                        sizeClass="size-full opacity-85"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/45 via-transparent to-transparent"
                      />
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Dashed shelf edge */}
        <div
          aria-hidden="true"
          className="h-px w-full border-b border-dashed border-border"
        />

        {/* Pulled-out album sleeve, vinyl turntable & tracklist */}
        {selectedAlbum && activeTrack ? (
          <div
            key={selectedAlbum.id}
            className={cn(
              styles.detailEnter,
              "mt-4 rounded-md bg-muted/20 p-4 ring-1 ring-inset ring-border/70 sm:p-5",
            )}
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              {/* Album sleeve + grooved LP vinyl + tonearm */}
              <div className="relative flex shrink-0 items-center self-start sm:self-center">
                <div className="relative z-10 size-28 overflow-hidden rounded-sm bg-card shadow-md ring-1 ring-inset ring-border sm:size-32">
                  <AlbumCoverArt album={selectedAlbum} sizeClass="size-full" />
                  {/* Cardboard sleeve wear + inner shadow edge */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-1.5 rounded-full ring-1 ring-inset ring-foreground/10"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-2 bg-gradient-to-l from-foreground/15 to-transparent"
                  />
                </div>

                {/* Sliding vinyl disc with conic sheen and center label */}
                <button
                  type="button"
                  onClick={() => playTrack(selectedAlbum, activeTrack)}
                  aria-label={
                    isSelectedAlbumPlaying
                      ? `Pause ${activeTrack.title}`
                      : `Play ${activeTrack.title}`
                  }
                  className={cn(
                    styles.vinylShell,
                    "group relative -ml-12 size-26 shrink-0 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:-ml-14 sm:size-30",
                    isSelectedAlbumPlaying && "translate-x-2",
                  )}
                >
                  <div
                    className={cn(
                      styles.vinylDisc,
                      styles.vinylSpin,
                      !isSelectedAlbumPlaying && styles.vinylPaused,
                      "relative size-full rounded-full shadow-md",
                    )}
                  >
                    <div
                      className={cn(
                        "absolute top-1/2 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full ring-2 ring-background/40",
                        ACCENT_SURFACE[selectedAlbum.accent ?? "primary"],
                      )}
                    >
                      <span className="font-mono text-[6px] font-semibold tracking-widest uppercase opacity-80">
                        SIDE A
                      </span>
                      <span className="my-0.5 size-2 rounded-full bg-background ring-1 ring-foreground/20" />
                      <span className="font-mono text-[6px] opacity-75">
                        33 RPM
                      </span>
                    </div>
                  </div>
                </button>

                {/* Minimal tonearm needle */}
                <svg
                  viewBox="0 0 28 56"
                  aria-hidden="true"
                  focusable="false"
                  fill="none"
                  className={cn(
                    styles.tonearm,
                    isSelectedAlbumPlaying && styles.tonearmPlaying,
                    "pointer-events-none relative z-20 -ml-5 -mt-12 h-14 w-7 shrink-0 text-muted-foreground",
                  )}
                >
                  <circle
                    cx="18"
                    cy="7"
                    r="4.5"
                    fill="var(--card)"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M18 11.5v22l-5 12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect
                    x="10.2"
                    y="43"
                    width="4.8"
                    height="7"
                    rx="1"
                    transform="rotate(20 12.6 46.5)"
                    fill="var(--foreground)"
                  />
                </svg>
              </div>

              {/* Album header & editorial liner-note tracklist */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-dashed border-border/70">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-medium tracking-tight text-foreground">
                      {selectedAlbum.title}
                    </h3>
                    <p className="truncate text-xs text-muted-foreground">
                      {selectedAlbum.artist}
                      {selectedAlbum.year ? ` · ${selectedAlbum.year}` : ""}
                    </p>
                  </div>
                  {selectedAlbum.note ? (
                    <span className="font-serif text-sm italic text-muted-foreground">
                      “{selectedAlbum.note}”
                    </span>
                  ) : null}
                </div>

                {/* Songs listed under the album */}
                <ul
                  aria-label={`Tracks on ${selectedAlbum.title}`}
                  className="divide-y divide-dashed divide-border/60"
                >
                  {selectedAlbum.tracks.map((track, idx) => {
                    const key = `${selectedAlbum.id}:${track.id}`;
                    const isTrackActive = activeTrack.id === track.id;
                    const isTrackPlaying = playingKey === key;

                    return (
                      <li key={track.id}>
                        <button
                          type="button"
                          onClick={() => playTrack(selectedAlbum, track)}
                          className={cn(
                            "micro-transition group/track flex w-full cursor-pointer items-center gap-3 rounded-sm px-2 py-2.5 text-left text-xs",
                            isTrackActive
                              ? "text-foreground"
                              : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                          )}
                        >
                          <span className="flex w-5 shrink-0 items-center justify-center font-mono text-[11px] tabular-nums text-muted-foreground">
                            {isTrackPlaying ? (
                              <span className="text-foreground">
                                <EqualizerBars />
                              </span>
                            ) : (
                              String(idx + 1).padStart(2, "0")
                            )}
                          </span>

                          <span
                            className={cn(
                              "min-w-0 flex-1 truncate text-[13px]",
                              isTrackActive ? "font-medium" : "font-normal",
                            )}
                          >
                            {track.title}
                          </span>

                          {track.note ? (
                            <span className="hidden truncate font-serif text-xs italic text-muted-foreground sm:inline">
                              {track.note}
                            </span>
                          ) : null}

                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px]",
                              isTrackPlaying
                                ? "bg-foreground text-background"
                                : isTrackActive
                                  ? "bg-muted text-foreground"
                                  : "text-muted-foreground opacity-60 group-hover/track:opacity-100",
                            )}
                          >
                            {isTrackPlaying ? (
                              <>
                                <Pause aria-hidden="true" className="size-2.5" />
                                Playing
                              </>
                            ) : (
                              <>
                                <Play aria-hidden="true" className="size-2.5" />
                                Play
                              </>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {/* Progress bar for current track */}
                <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full origin-left bg-foreground transition-transform duration-150 ease-out"
                    style={{
                      transform: `scaleX(${isSelectedAlbumPlaying ? progress : 0})`,
                    }}
                  />
                </div>

                {/* Actions */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => playTrack(selectedAlbum, activeTrack)}
                    disabled={failedKey === activeTrackKey}
                    className="micro-transition inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1 text-xs font-medium text-background hover:opacity-90 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {playingKey === activeTrackKey ? (
                      <>
                        <Pause aria-hidden="true" className="size-3.5" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play aria-hidden="true" className="size-3.5" />
                        {failedKey === activeTrackKey
                          ? "Preview unavailable"
                          : "Play my fav part"}
                      </>
                    )}
                  </button>

                  <a
                    href={CONNECT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="micro-transition inline-flex min-h-8 items-center gap-1.5 rounded-full bg-background px-3.5 py-1 text-xs font-medium text-muted-foreground ring-1 ring-inset ring-border hover:text-foreground active:scale-[0.97]"
                  >
                    <DoubleHearts
                      size={16}
                      aria-hidden="true"
                      className="shrink-0"
                    />
                    Do we match? Let&apos;s connect
                    <ArrowUpRight className="size-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
