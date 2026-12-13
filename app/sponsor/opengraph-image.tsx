import { openGraphConfig } from "@/config/opengraph";
import { siteConfig } from "@/config/site";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og/card";

export const runtime = "nodejs";
export const alt = `Support ${siteConfig.meta.shortTitle}'s independent work`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard(openGraphConfig.routes.sponsor.title);
}
