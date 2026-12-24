import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RootShell } from "@/components/root-shell";
import { LOCALIZED_LOCALES, isLocalizedLocale } from "@/i18n/config";
import { generateBaseMetadata } from "@/lib/metadata";
import "../../globals.css";

export function generateStaticParams() {
  return LOCALIZED_LOCALES.map((locale) => ({ locale }));
}

export const metadata: Metadata = generateBaseMetadata();

export default async function LocalizedLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocalizedLocale(locale)) notFound();
  return <RootShell locale={locale}>{children}</RootShell>;
}
