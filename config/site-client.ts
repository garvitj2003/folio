import type {
  FooterConfig,
  PersonalInfo,
  PortfolioConfig,
  TrazoColophonConfig,
} from "@/config/types";

export const siteUrl = "https://folio-garvit.vercel.app";

export const personalClientConfig: PersonalInfo = {
  fullName: "Garvit Jain",
  firstName: "Garvit",
  avatar: {
    src: "/images/profile-mascot-sticker.webp",
    alt: "Paper-cut sticker of Garvit's avatar",
    fallback: "GJ",
  },
  location: {
    label: "India",
    timeZone: "Asia/Kolkata",
  },
  githubUsername: "garvitj2003",
};

export const bannerClientConfig: PortfolioConfig["banner"] = {
  imageSrc: "/images/profile-banner-cutout.webp",
  imageAlt: "Paper cutouts of a keyboard, notebook, paper plane, and coffee cup",
  openSourceUrl: "https://github.com/garvitj2003/folio",
  openSourceTooltip: "This project is open source!",
  themeToggleLabel: "Toggle theme",
  themeShortcut: "D",
  themeTooltip: "Toggle theme",
  switchAudioSrc: "/switch.mp3",
};

export const footerClientConfig: FooterConfig = {
  quote: "The soul becomes dyed with the color of its thoughts.",
  attribution: "Marcus Aurelius",
  credit: "Made with <3 and lots of coffee.",
  artwork: {
    src: "/images/footer-garden-strip.webp",
    width: 1264,
    height: 600,
  },
};

export const trazoColophonConfig: TrazoColophonConfig = {
  label: "Explore the Trazo sticker library",
  ctaLabel: "Explore Trazo",
  href: "https://trazo.akoder.xyz/library?utm_source=akoder.xyz&utm_medium=referral&utm_campaign=portfolio_stickers&utm_content=site_colophon",
};
