import { getTool, hostOf, tools } from "@/lib/catalog";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "FrameStack tool";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  return ogImage(
    "FRAMESTACK · AGENT VIDEO EDITING",
    tool?.name ?? "Tool",
    tool ? `${hostOf(tool.url)} · ${tool.controlSurface.join(" · ") || "control surface not verified"}` : "Not found"
  );
}
