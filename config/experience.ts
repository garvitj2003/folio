import type { ExperienceItem } from "@/config/types";

export const experienceSectionConfig = {
  title: "Experience",
};

export const experienceConfig: ExperienceItem[] = [
  {
    id: "vysion-technology",
    role: "Full-Stack Developer",
    company: "Vysion Technology · Full-Time",
    period: "Feb 2026 - Nov 2026",
    summary:
      "Architected and owned frontend, backend, and end-to-end workflows for municipal and state government platforms in Rajasthan.",
    highlights: [
      "Built the Mount Abu municipal construction permission platform serving 1,000+ users, passing a Rajasthan Government DoIT&C audit.",
      "Designed multi-stage approval workflows with RBAC, state transitions, time-bound token validation, material balance enforcement, and toll-gate integration.",
      "Maintained and enhanced the Swachh Bharat Mission Grameen (SBMG), Rajasthan platform across legacy modules and changing requirements.",
    ],
    order: 1,
    enabled: true,
  },
  {
    id: "freelance",
    role: "Freelance Full-Stack Developer",
    company: "Independent · Self-Employed",
    period: "Aug 2025 - Present",
    summary:
      "Independently acquired clients and delivered production websites, booking systems, and campaign integrations.",
    highlights: [
      "Palamu Tiger Resort: Acquired the client and built a hotel website with a booking management system and admin dashboard.",
      "Taxtap.in: Delivered a corporate website from client designs with interactive animations and Telegram enquiry forwarding.",
      "Currys Christmas Campaign: Built the reward coupon system and integrated a separate campaign game via iframe.",
    ],
    order: 2,
    enabled: true,
  },
];
