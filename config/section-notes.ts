import type { SectionId, SectionNoteConfig } from "@/config/types";

export const sectionNotes: Partial<Record<SectionId, SectionNoteConfig>> = {
  insights: {
    text: "Visitors and views\nover the last 7 days",
    side: "right",
  },
  testimonials: {
    text: "Big thanks\nto these folks",
    side: "left",
  },
  bookshelf: {
    text: "Books I keep\ncoming back to",
    side: "right",
  },
};
