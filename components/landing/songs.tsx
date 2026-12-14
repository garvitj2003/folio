import { SongsShelf } from "@/components/landing/songs-shelf";
import { songsSectionConfig } from "@/config/songs";
import type { AlbumItem } from "@/config/types";

export function Songs({ albums }: { albums: AlbumItem[] }) {
  return (
    <section
      id="songs"
      aria-labelledby="songs-heading"
      className="cv-auto border-t border-dashed pt-6"
    >
      <SongsShelf
        albums={albums}
        title={songsSectionConfig.title}
        subtitle={songsSectionConfig.subtitle}
        defaultAlbumId={songsSectionConfig.defaultAlbumId}
        emptyMessage={songsSectionConfig.empty}
      />
    </section>
  );
}
