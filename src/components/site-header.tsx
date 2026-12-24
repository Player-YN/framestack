import { Navigation15, type NavLinkItem } from "@/components/blocks/navigation-15";
import { SiteRibbon } from "@/components/site-ribbon";
import { localePrefix } from "@/i18n/config";
import { formatTemplate, getDictionary } from "@/i18n/get-dictionary";
import { tools } from "@/lib/catalog";
import { activeRibbonSponsor } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";

export function SiteHeader({ locale = "en" }: { locale?: Locale }) {
  const dict = getDictionary(locale);
  const p = localePrefix(locale);
  const ribbonSponsor = activeRibbonSponsor() ?? null;
  const links: NavLinkItem[] = [
    { href: `${p}/tools`, match: `${p}/tools`, label: dict.nav.tools },
    { href: `${p}/#hubs`, match: `${p}/category`, label: dict.nav.hubs },
    { href: `${p}/compare`, match: `${p}/compare`, label: dict.nav.compare },
    { href: `${p}/sponsor`, match: `${p}/sponsor`, label: dict.nav.promote },
  ];
  return (
    <Navigation15
      locale={locale}
      ribbon={<SiteRibbon locale={locale} sponsor={ribbonSponsor} />}
      links={links}
      searchPlaceholder={formatTemplate(dict.nav.searchPlaceholder, { count: tools.length })}
      submit={{ href: `${p}/submit`, label: dict.nav.submit }}
    />
  );
}
