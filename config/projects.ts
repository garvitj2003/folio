import type { Project } from "@/config/types";

export const projectsSectionConfig = {
  title: "Projects",
  liveButtonLabel: "Live site",
  sourceButtonLabel: "Source code",
};

export const projectsConfig: Project[] = [
  {
    id: "simpcn",
    title: "Simpcn",
    tagline: "End-to-end CDN asset management library",
    description:
      "Open-source TypeScript library for SHA-256 asset identification, incremental migration, and S3-compatible delivery without changing source references.",
    content:
      "Built for Vite, Next.js, and Expo apps to handle asset identification, storage, deployment, and delivery with safeguards against unintended remote deletion.",
    image: "/opengraph-image?v=3",
    imageAlt: "Simpcn project preview",
    imageTone: "dark",
    liveUrl: "https://simpcn.vercel.app",
    githubUrl: "https://github.com/garvitj2003/simpcn",
    tags: ["TypeScript", "Next.js", "Vite", "Expo", "S3"],
    year: 2026,
    status: "new",
    category: "Open source",
    order: 1,
    enabled: true,
  },
  {
    id: "mount-abu",
    title: "Mount Abu Portal",
    tagline: "Municipal construction permission platform",
    description:
      "Full-stack municipal workflow platform with RBAC, time-bound token validation, vehicle scheduling, and toll-gate integration.",
    content:
      "Architected end to end at Vysion Technology for Mount Abu, serving 1,000+ users and passing a Rajasthan Government DoIT&C audit.",
    image: "/opengraph-image?v=3",
    imageAlt: "Mount Abu Portal preview",
    imageTone: "dark",
    liveUrl: "https://mount-abu-bice.vercel.app",
    githubUrl: "https://github.com/garvitj2003/mount-abu",
    tags: ["TypeScript", "Next.js", "RBAC", "Workflows"],
    year: 2026,
    status: "shipped",
    category: "GovTech",
    order: 2,
    enabled: true,
  },
  {
    id: "rekor",
    title: "Rekor",
    tagline: "Peer-to-peer video & local recording",
    description:
      "Video communication platform with WebRTC calls and independent local recording on both participants' devices.",
    content:
      "Implements Socket.IO signaling, chunked cloud uploads, FFmpeg-based recording processing and merging, PostgreSQL with Prisma, and NextAuth.",
    image: "/opengraph-image?v=3",
    imageAlt: "Rekor project preview",
    imageTone: "dark",
    githubUrl: "https://github.com/garvitj2003/signalling-server",
    tags: ["Next.js", "WebRTC", "Socket.IO", "PostgreSQL", "FFmpeg"],
    year: 2025,
    status: "shipped",
    category: "Media",
    order: 3,
    enabled: true,
  },
  {
    id: "know-your-friends",
    title: "Know Your Friends",
    tagline: "No-login AI quiz platform",
    description:
      "Serverless AI quiz generator built with Gemini Flash, Hono.js on Cloudflare Workers, PostgreSQL, and dynamic Open Graph cards.",
    content:
      "Uses structured prompts with Gemini Flash to generate personalized quizzes and reached 50+ quiz generations within days of launch.",
    image: "/opengraph-image?v=3",
    imageAlt: "Know Your Friends project preview",
    imageTone: "dark",
    githubUrl: "https://github.com/garvitj2003/backend-revealme",
    tags: ["Next.js", "Hono.js", "Cloudflare Workers", "PostgreSQL", "Gemini"],
    year: 2025,
    status: "shipped",
    category: "AI",
    order: 4,
    enabled: true,
  },
  {
    id: "vlode",
    title: "Vlode",
    tagline: "Long-form writing and reading platform",
    description:
      "Platform for writers and readers to create, share, and discover long-form content.",
    content:
      "Built with TypeScript and Next.js for distraction-free publishing and reading.",
    image: "/opengraph-image?v=3",
    imageAlt: "Vlode homepage",
    imageTone: "dark",
    liveUrl: "https://vlode.vercel.app",
    githubUrl: "https://github.com/garvitj2003/vlode",
    tags: ["Next.js", "TypeScript", "Publishing"],
    year: 2025,
    status: "shipped",
    category: "Web app",
    order: 5,
    enabled: true,
  },
  {
    id: "data-alchemist",
    title: "Data Alchemist",
    tagline: "Data transformation & workflow tool",
    description:
      "Web application for inspecting, transforming, and working with structured datasets.",
    content:
      "Built with TypeScript and deployed on Vercel for fast client-side data workflows.",
    image: "/opengraph-image?v=3",
    imageAlt: "Data Alchemist preview",
    imageTone: "dark",
    liveUrl: "https://data-alchemist.vercel.app",
    githubUrl: "https://github.com/garvitj2003/data-alchemist",
    tags: ["TypeScript", "Next.js", "Data"],
    year: 2025,
    status: "shipped",
    category: "Developer tools",
    order: 6,
    enabled: true,
  },
];
