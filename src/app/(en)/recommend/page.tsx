import { RecommendView } from "@/components/views/recommend-view";
import { LOCALE_META, SUPPORTED_LOCALES, localizePath } from "@/i18n/config";
import { canonicalFor, pageMetadata } from "@/lib/metadata";

export const revalidate = false;

const languages: Record<string, string> = {};
for (const loc of SUPPORTED_LOCALES) {
  languages[LOCALE_META[loc].hreflang] = canonicalFor(localizePath("/recommend", loc));
}
languages["x-default"] = canonicalFor("/recommend");

export const metadata = pageMetadata({
  title: "Workflow Stack Builder — 3-Step AI Video Pipeline",
  description:
    "Compose a verified 3-step AI video editing stack by goal, control surface, and budget. Swap runner-ups live, copy real MCP/CLI config, and share a permanent permalink.",
  path: "/recommend",
  locale: "en",
  languages,
});

export default function RecommendPage() {
  return <RecommendView locale="en" />;
}
