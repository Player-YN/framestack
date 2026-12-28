"use client";

import {
  Activity,
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  CheckCircle2,
  Database,
  ExternalLink,
  LayoutGrid,
  Loader2,
  Lock,
  LogOut,
  Mail,
  PencilLine,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AttrBadge } from "@/components/attr-badge";
import { Crumbs } from "@/components/crumbs";
import { HotlinkImage, ToolLogoPad } from "@/components/hotlink-image";
import { StudioPoster } from "@/components/studio-poster";
import { TerminalCodeBlock } from "@/components/terminal-code-block";
import { localePrefix } from "@/i18n/config";
import {
  loadSearchEngine,
  type FrameStackSearchEngine,
  type SearchCard,
} from "@/lib/search-engine";
import type { SlotAvailabilityMatrix, SlotLiveStatus } from "@/lib/sponsors";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const DAYLIGHT_SCOPE =
  "min-w-0 bg-[#F5F3EE] text-[#0F1115] [--background:43_26%_95%] [--foreground:220_18%_7%] [--card:0_0%_100%] [--card-foreground:220_18%_7%] [--muted:40_19%_91%] [--muted-foreground:220_10%_38%] [--border:38_18%_87%] [--primary:8_100%_56%] [--primary-foreground:0_0%_100%]";

type DashboardTab = "overview" | "editor" | "health" | "slots";

interface OverviewResponse {
  founder: { email: string; name: string | null };
  windowDays: number;
  claimedTools: Array<{
    slug: string;
    name: string;
    url: string;
    verifiedCount: number;
    tagline: string;
    taglineZh: string | null;
    promoCode: string | null;
    paidTier: string | null;
    adFree: boolean;
    updatedAt: string | null;
  }>;
  totals: {
    impressions: number;
    views: number;
    outboundClicks: number;
    pricingClicks: number;
    promoCopies: number;
    mcpQueries: number;
    ctrPct: number;
  };
  series: Array<{
    day: string;
    impressions: number;
    views: number;
    outboundClicks: number;
    pricingClicks: number;
  }>;
  insights: string[];
}

interface HealthResponse {
  editorialFirewall: {
    editableFields: string[];
    protectedFields: string[];
  };
  tools: Array<{
    slug: string;
    name: string;
    paidTier: string;
    dofollow: boolean;
    adFree: boolean;
    verifiedAt: string;
    evidenceCount: number;
    evidenceKeys: string[];
    readOnlyCapabilities: {
      controlSurface: string[];
      exports: string[];
      autonomy: string | null;
      freeTier: boolean | null;
      openSource: boolean;
    };
    missingChecks: string[];
  }>;
}

interface BadgeCheckResponse {
  verified: boolean;
  reason?: string;
  matchedHref?: string;
  slug?: string | null;
  checkedUrl?: string;
  checkedAt?: string;
  code?: string;
}

function isZhLocale(locale: Locale): boolean {
  return locale === "zh" || locale === "zh-Hant";
}

function hostFromUrl(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return rawUrl;
  }
}

function statusDotClass(status: SlotLiveStatus): string {
  if (status === "open") return "bg-[#0F8B5F]";
  if (status === "held") return "bg-[#B97A00]";
  return "bg-[#C82C13]";
}

function statusBadgeClass(status: SlotLiveStatus): string {
  if (status === "open") return "border-[#0F8B5F]/25 bg-[#E9F6F0] text-[#0F8B5F]";
  if (status === "held") return "border-[#B97A00]/25 bg-[#FDF8EC] text-[#8F5E00]";
  return "border-[#C82C13]/20 bg-[#FFF1EE] text-[#C82C13]";
}

function SparklineChart({
  series,
  zh,
}: {
  series: OverviewResponse["series"];
  zh: boolean;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (series.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-2xl border border-dashed border-[#0F1115]/12 bg-[#F8F6F1] text-xs font-mono text-[#6B717E]">
        {zh ? "当前时间窗口暂无遥测样本数据" : "No telemetry samples recorded in this window yet."}
      </div>
    );
  }

  const width = 760;
  const height = 180;
  const padX = 20;
  const padY = 20;
  const maxVal = Math.max(
    1,
    ...series.map((d) => Math.max(d.views, d.outboundClicks + d.pricingClicks)),
  );
  const stepX = series.length > 1 ? (width - padX * 2) / (series.length - 1) : 0;

  const viewsPts = series.map((d, i) => ({
    x: padX + i * stepX,
    y: height - padY - (d.views / maxVal) * (height - padY * 2),
  }));
  const clicksPts = series.map((d, i) => ({
    x: padX + i * stepX,
    y: height - padY - ((d.outboundClicks + d.pricingClicks) / maxVal) * (height - padY * 2),
  }));

  const toPath = (pts: Array<{ x: number; y: number }>) =>
    pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  const viewsLine = toPath(viewsPts);
  const clicksLine = toPath(clicksPts);
  const viewsArea = `${viewsLine} L${viewsPts[viewsPts.length - 1].x.toFixed(1)},${height - padY} L${viewsPts[0].x.toFixed(1)},${height - padY} Z`;
  const activePoint = hoveredIdx !== null ? series[hoveredIdx] : series[series.length - 1];

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4 font-mono text-[11px] text-[#4A4F5A]">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#1E4DFF]" />
            {zh ? "档案浏览 (Views)" : "Profile Views"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#FF3D1F]" />
            {zh ? "外跳与定价点击" : "Outbound + Pricing Clicks"}
          </span>
        </div>
        <span className="font-mono text-[11px] font-semibold tabular-nums text-[#0F1115]">
          {activePoint.day}: {activePoint.views} {zh ? "浏览" : "views"} ·{" "}
          {activePoint.outboundClicks + activePoint.pricingClicks} {zh ? "点击" : "clicks"}
        </span>
      </div>

      <div className="relative w-full overflow-hidden rounded-2xl border border-[#0F1115]/[0.08] bg-[#F8F6F1] p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-44 w-full"
          role="img"
          aria-label={zh ? "30 天浏览与点击趋势图" : "Views and outbound clicks trend chart"}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="fs-views-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E4DFF" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#1E4DFF" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((t) => {
            const y = padY + t * (height - padY * 2);
            return (
              <line
                key={t}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#0F1115"
                strokeOpacity={0.07}
                strokeDasharray="4 4"
              />
            );
          })}

          <path d={viewsArea} fill="url(#fs-views-fill)" />
          <path d={viewsLine} fill="none" stroke="#1E4DFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d={clicksLine} fill="none" stroke="#FF3D1F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

          {series.map((d, i) => {
            const x = viewsPts[i].x;
            return (
              <g key={d.day}>
                <circle cx={x} cy={viewsPts[i].y} r={hoveredIdx === i ? 4.5 : 2.2} fill="#1E4DFF" />
                <circle cx={x} cy={clicksPts[i].y} r={hoveredIdx === i ? 4.5 : 2.2} fill="#FF3D1F" />
                <rect
                  x={x - Math.max(8, stepX / 2)}
                  y={0}
                  width={Math.max(16, stepX)}
                  height={height}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIdx(i)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function DashboardView({ locale }: { locale: Locale }) {
  const zh = isZhLocale(locale);
  const prefix = localePrefix(locale);

  const [authState, setAuthState] = useState<"loading" | "unauthenticated" | "db_required" | "authenticated">("loading");
  const [setupHint, setSetupHint] = useState<string | null>(null);
  const [windowDays, setWindowDays] = useState<7 | 30 | 90>(30);
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");

  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [slots, setSlots] = useState<SlotAvailabilityMatrix | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string>("");

  // Magic-Link Auth Gate state (powered by static MiniSearch)
  const [searchEngine, setSearchEngine] = useState<FrameStackSearchEngine | null>(null);
  const [toolSearchQuery, setToolSearchQuery] = useState("");
  const [toolPickerOpen, setToolPickerOpen] = useState(false);
  const [chosenTool, setChosenTool] = useState<SearchCard | null>(null);
  const [emailInput, setEmailInput] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authNotice, setAuthNotice] = useState<{
    tone: "success" | "warn" | "error";
    title: string;
    detail?: string;
    fallbackOptions?: string[];
  } | null>(null);

  // Studio Editor form state
  const [tagline, setTagline] = useState("");
  const [taglineZh, setTaglineZh] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [demoType, setDemoType] = useState("youtube");
  const [pricingUrl, setPricingUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoText, setPromoText] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  // Badge verifier state
  const [checkingBadge, setCheckingBadge] = useState(false);
  const [badgeResult, setBadgeResult] = useState<BadgeCheckResponse | null>(null);

  const loadOverview = useCallback(async (days: 7 | 30 | 90) => {
    try {
      const res = await fetch(`/api/dashboard/overview?days=${days}`, { cache: "no-store" });
      if (res.status === 503) {
        const data = (await res.json()) as { code?: string; setupHint?: string };
        setAuthState("db_required");
        setSetupHint(data.setupHint ?? null);
        return;
      }
      if (res.status === 401) {
        setAuthState("unauthenticated");
        return;
      }
      if (!res.ok) {
        setAuthState("unauthenticated");
        return;
      }
      const data = (await res.json()) as OverviewResponse;
      setOverview(data);
      setAuthState("authenticated");
      setSelectedSlug((prev) =>
        prev && data.claimedTools.some((t) => t.slug === prev)
          ? prev
          : (data.claimedTools[0]?.slug ?? ""),
      );
    } catch {
      setAuthState("unauthenticated");
    }
  }, []);

  useEffect(() => {
    void loadOverview(windowDays);
  }, [loadOverview, windowDays]);

  // Preload static MiniSearch index for instant founder tool picker on Auth Gate
  useEffect(() => {
    if (authState === "authenticated") return;
    let cancelled = false;
    loadSearchEngine(locale)
      .then((loaded) => {
        if (!cancelled) setSearchEngine(loaded);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authState, locale]);

  // Fetch health + live slots when authenticated and tab demands it
  useEffect(() => {
    if (authState !== "authenticated") return;
    if (!health && (activeTab === "editor" || activeTab === "health")) {
      fetch("/api/dashboard/health", { cache: "no-store" })
        .then((r) => (r.ok ? (r.json() as Promise<HealthResponse>) : null))
        .then((d) => {
          if (d) setHealth(d);
        })
        .catch(() => {});
    }
    if (!slots && activeTab === "slots") {
      fetch("/api/dashboard/slots", { cache: "no-store" })
        .then((r) => (r.ok ? (r.json() as Promise<SlotAvailabilityMatrix>) : null))
        .then((d) => {
          if (d) setSlots(d);
        })
        .catch(() => {});
    }
  }, [authState, activeTab, health, slots]);

  const activeClaimedTool = useMemo(
    () => overview?.claimedTools.find((t) => t.slug === selectedSlug) ?? overview?.claimedTools[0] ?? null,
    [overview, selectedSlug],
  );

  const activeHealthTool = useMemo(
    () => health?.tools.find((t) => t.slug === activeClaimedTool?.slug) ?? null,
    [health, activeClaimedTool],
  );

  // Sync editor inputs when active claimed tool switches
  useEffect(() => {
    if (!activeClaimedTool) return;
    setTagline(activeClaimedTool.tagline || "");
    setTaglineZh(activeClaimedTool.taglineZh || "");
    setPromoCode(activeClaimedTool.promoCode || "");
    setSaveFeedback(null);
    setBadgeResult(null);
  }, [activeClaimedTool]);

  const pickerHits = useMemo(() => {
    if (!searchEngine) return [];
    const res = searchEngine.search(toolSearchQuery, { limit: 8 });
    return res.tools.map((m) => m.card);
  }, [searchEngine, toolSearchQuery]);

  const handleMagicLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthNotice(null);
    window.__fsTrack?.({ type: "ux", event: "dashboard_claim_start", locale });

    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailInput.trim(),
          toolSlug: chosenTool?.slug ?? "",
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
        code?: string;
        setupHint?: string;
        fallbackOptions?: string[];
      };

      if (res.ok && data.ok) {
        setAuthNotice({
          tone: "success",
          title: zh ? "登录验证邮件已发送" : "Magic sign-in link sent",
          detail: data.message || (zh ? "请查收工作邮箱，链接 15 分钟内有效。" : "Check your inbox — link expires in 15 minutes."),
        });
        return;
      }

      if (data.code === "DB_REQUIRED" || data.code === "EMAIL_NOT_CONFIGURED") {
        setAuthState("db_required");
        setSetupHint(data.setupHint ?? null);
        setAuthNotice({
          tone: "warn",
          title:
            data.code === "DB_REQUIRED"
              ? zh
                ? "创始人控制台数据库尚未接入"
                : "Founder portal database not connected yet"
              : zh
                ? "邮件发信服务尚未配置"
                : "Magic-link email provider not configured yet",
          detail: data.setupHint || data.error,
        });
        return;
      }

      setAuthNotice({
        tone: "error",
        title: data.error || (zh ? "无法发送登录链接，请检查输入。" : "Could not send magic link."),
        fallbackOptions: data.fallbackOptions,
      });
    } catch {
      setAuthNotice({
        tone: "error",
        title: zh ? "网络错误，请稍后重试。" : "Network error while requesting magic link.",
      });
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClaimedTool) return;
    setSavingEdit(true);
    setSaveFeedback(null);
    try {
      const payload: Record<string, string | null> = {
        tagline: tagline.trim() || null,
        taglineZh: taglineZh.trim() || null,
        promoCode: promoCode.trim() || null,
        promoText: promoText.trim() || null,
      };
      if (demoUrl.trim()) {
        payload.demoUrl = demoUrl.trim();
        payload.demoType = demoType;
      }
      if (pricingUrl.trim()) payload.pricingUrl = pricingUrl.trim();
      if (logoUrl.trim()) payload.logoUrl = logoUrl.trim();

      const res = await fetch(`/api/dashboard/tools/${encodeURIComponent(activeClaimedTool.slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; code?: string };
      if (!res.ok || !data.ok) {
        setSaveFeedback({
          tone: "error",
          text: data.error || (zh ? "保存失败，请检查 URL 与字段格式。" : "Failed to publish changes."),
        });
        return;
      }
      setSaveFeedback({
        tone: "success",
        text: zh
          ? "已实时发布并触发 Edge CDN 刷新（<5s 生效）。"
          : "Published live — Edge CDN cache revalidated (<5s).",
      });
      void loadOverview(windowDays);
    } catch {
      setSaveFeedback({
        tone: "error",
        text: zh ? "网络异常，未能保存修改。" : "Network error while saving profile edits.",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleRunBadgeCheck = async () => {
    if (!activeClaimedTool) return;
    setCheckingBadge(true);
    setBadgeResult(null);
    try {
      const res = await fetch("/api/dashboard/badge-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: activeClaimedTool.slug }),
      });
      const data = (await res.json()) as BadgeCheckResponse;
      setBadgeResult(data);
    } catch {
      setBadgeResult({
        verified: false,
        reason: zh ? "探测请求失败，请稍后重试。" : "Failed to probe official website.",
      });
    } finally {
      setCheckingBadge(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear local view regardless
    }
    setOverview(null);
    setHealth(null);
    setAuthState("unauthenticated");
  };

  // --- LOADING STATE ---
  if (authState === "loading") {
    return (
      <div className={cn(DAYLIGHT_SCOPE, "flex min-h-[65vh] items-center justify-center px-6")}>
        <div className="inline-flex items-center gap-2.5 rounded-full border border-[#0F1115]/10 bg-white px-5 py-2.5 font-mono text-xs font-semibold text-[#4A4F5A] shadow-sm">
          <Loader2 className="size-4 animate-spin text-[#FF3D1F]" aria-hidden />
          <span>{zh ? "正在验证创始人会话…" : "Checking Founder Portal session…"}</span>
        </div>
      </div>
    );
  }

  // --- AUTH GATE (UNAUTHENTICATED OR DB_REQUIRED) ---
  if (authState !== "authenticated" || !overview) {
    return (
      <div className={cn(DAYLIGHT_SCOPE, "pb-20 pt-8 sm:pt-12")}>
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8">
          <Crumbs
            items={[
              { name: zh ? "首页" : "Home", href: prefix || "/" },
              { name: zh ? "创始人控制台" : "Founder Portal" },
            ]}
          />

          <header className="mt-5 max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F8B5F]/25 bg-[#E9F6F0] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0F8B5F]">
              <ShieldCheck className="size-3.5" aria-hidden />
              {zh ? "免密码域名核验 · 独立编辑防火墙" : "Domain-Verified Auth · Editorial Firewall"}
            </span>
            <h1 className="font-display text-[32px] font-bold leading-[1.08] tracking-[-0.03em] text-[#0F1115] sm:text-[42px]">
              {zh ? "FrameStack 创始人自助控制台" : "Founder Self-Serve Portal"}
            </h1>
            <p className="text-[15px] leading-relaxed text-[#4A4F5A]">
              {zh
                ? "使用与你工具官网同域的工作邮箱免密登录，实时查看 30 天转化数据、更新简介/优惠码、检测外链徽章并预订独占赞助席位。"
                : "Sign in passwordlessly with a root-domain work email matching your listed tool. Track 30-day traffic, update promos live, verify badges, and reserve open sponsor slots."}
            </p>
          </header>

          {/* Honest Infrastructure Notice when Neon DB isn't attached yet (`503 DB_REQUIRED`) */}
          {authState === "db_required" ? (
            <div className="mt-6 rounded-3xl border border-[#B97A00]/30 bg-[#FDF8EC] p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-[#B97A00]/25 bg-white text-[#B97A00]">
                    <Database className="size-5" aria-hidden />
                  </span>
                  <div className="space-y-1">
                    <h2 className="text-[15px] font-bold text-[#0F1115]">
                      {zh
                        ? "诚实提示：创始人控制台数据库尚未接入"
                        : "Honest notice: Founder Portal database is not connected yet"}
                    </h2>
                    <p className="max-w-2xl text-[13px] leading-relaxed text-[#4A4F5A]">
                      {setupHint
                        ? setupHint.split(/(`[^`]+`)/g).map((part, i) =>
                            part.startsWith("`") && part.endsWith("`") ? (
                              <code
                                key={i}
                                className="rounded-md border border-[#0F1115]/12 bg-white px-1.5 py-0.5 font-mono text-[12px] text-[#0F1115]"
                              >
                                {part.slice(1, -1)}
                              </code>
                            ) : (
                              <span key={i}>{part}</span>
                            ),
                          )
                        : zh
                          ? "当前环境尚未配置 DATABASE_URL（Neon Postgres）与 RESEND_API_KEY，因此免密 Magic-Link 登录暂时不可用。你仍可立即自助提交收录、预订赞助席位或购买 Launch & GEO 包。"
                          : "Neon Postgres (DATABASE_URL) and RESEND_API_KEY are not attached in this environment yet, so magic-link sign-in returns 503 DB_REQUIRED. You can still submit tools, book open sponsor slots, or purchase Launch & GEO packs directly right now."}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`${prefix}/sponsor`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#0F1115]/14 bg-white px-4 text-xs font-semibold text-[#0F1115] hover:border-[#0F1115]"
                  >
                    <span>{zh ? "赞助席位" : "Sponsor Slots"}</span>
                  </Link>
                  <Link
                    href={`${prefix}/checkout?plan=launch-geo-pack`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#FF3D1F] px-4 text-xs font-semibold text-white hover:bg-[#DF2B10]"
                  >
                    <span>{zh ? "Checkout · $49" : "Checkout · $49"}</span>
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                  <Link
                    href={`${prefix}/submit`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0F1115] px-4 text-xs font-semibold text-white hover:bg-[#333]"
                  >
                    <span>{zh ? "免费提交" : "Submit Tool"}</span>
                  </Link>
                </div>
              </div>
            </div>
          ) : null}

          <div className="mt-8 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            {/* Magic-Link Auth Form */}
            <section className="rounded-3xl border border-[#0F1115]/10 bg-white p-6 shadow-[0_12px_36px_-22px_rgba(15,17,21,0.18)] sm:p-7">
              <div className="space-y-1">
                <h2 className="font-display text-[20px] font-bold text-[#0F1115]">
                  {zh ? "认领并登录你的工具档案" : "Claim & Sign In to Your Tool"}
                </h2>
                <p className="text-[13px] text-[#4A4F5A]">
                  {zh
                    ? "通过本地静态 MiniSearch 选择已收录工具，并输入匹配主域名（eTLD+1）的工作邮箱。"
                    : "Select your listed tool via instant client search, then enter a matching root-domain work email."}
                </p>
              </div>

              <form onSubmit={handleMagicLinkSubmit} className="mt-5 space-y-4">
                {/* Tool Picker using Static MiniSearch */}
                <div className="relative">
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6B717E]">
                    {zh ? "01 · 选择已收录工具" : "01 · Select your listed tool"}
                  </label>
                  {chosenTool ? (
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#0F8B5F]/30 bg-[#E9F6F0]/60 p-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <ToolLogoPad host={chosenTool.host} name={chosenTool.name} size={36} />
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-semibold text-[#0F1115]">{chosenTool.name}</p>
                          <p dir="ltr" className="truncate font-mono text-[11px] text-[#0F8B5F]">
                            {zh ? "需匹配邮箱域名：" : "Match email domain: "}@{chosenTool.host}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setChosenTool(null);
                          setToolPickerOpen(true);
                        }}
                        className="shrink-0 cursor-pointer rounded-full border border-[#0F1115]/12 bg-white px-3 py-1 text-xs font-semibold text-[#0F1115] hover:border-[#0F1115]"
                      >
                        {zh ? "更换" : "Change"}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex h-11 items-center gap-2 rounded-2xl border border-[#0F1115]/14 bg-[#F8F6F1] px-3.5 focus-within:border-[#FF3D1F] focus-within:bg-white">
                        <Search className="size-4 shrink-0 text-[#6B717E]" aria-hidden />
                        <input
                          type="text"
                          value={toolSearchQuery}
                          onFocus={() => setToolPickerOpen(true)}
                          onChange={(e) => {
                            setToolSearchQuery(e.target.value);
                            setToolPickerOpen(true);
                          }}
                          placeholder={
                            zh
                              ? "输入工具名搜索，如 OpusClip、Remotion、Auto-Editor..."
                              : "Search listed tools (e.g. OpusClip, Remotion, Auto-Editor)..."
                          }
                          className="h-full min-w-0 flex-1 bg-transparent text-[13.5px] text-[#0F1115] placeholder:text-[#6B717E] focus:outline-hidden"
                        />
                      </div>

                      {toolPickerOpen && pickerHits.length > 0 ? (
                        <div className="absolute start-0 end-0 top-[76px] z-20 max-h-64 overflow-y-auto rounded-2xl border border-[#0F1115]/12 bg-white p-1.5 shadow-[0_20px_50px_-14px_rgba(15,17,21,0.22)]">
                          {pickerHits.map((card) => (
                            <button
                              key={card.slug}
                              type="button"
                              onClick={() => {
                                setChosenTool(card);
                                setToolSearchQuery("");
                                setToolPickerOpen(false);
                              }}
                              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-start hover:bg-[#F8F6F1]"
                            >
                              <ToolLogoPad host={card.host} name={card.name} size={32} />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[13px] font-semibold text-[#0F1115]">
                                  {card.name}
                                </span>
                                <span dir="ltr" className="block truncate font-mono text-[11px] text-[#6B717E]">
                                  {card.host}
                                </span>
                              </span>
                              <span className="font-mono text-[10px] font-semibold text-[#0F8B5F]">
                                ✓{card.verifiedCount}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </>
                  )}
                </div>

                {/* Work Email */}
                <div>
                  <label
                    htmlFor="founder-email"
                    className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6B717E]"
                  >
                    {zh ? "02 · 工作邮箱（一次性 Magic Link）" : "02 · Work email (single-use magic link)"}
                  </label>
                  <div className="flex h-11 items-center gap-2 rounded-2xl border border-[#0F1115]/14 bg-[#F8F6F1] px-3.5 focus-within:border-[#FF3D1F] focus-within:bg-white">
                    <Mail className="size-4 shrink-0 text-[#6B717E]" aria-hidden />
                    <input
                      id="founder-email"
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder={chosenTool ? `you@${chosenTool.host}` : "founder@yourtool.com"}
                      className="h-full min-w-0 flex-1 bg-transparent text-[13.5px] text-[#0F1115] placeholder:text-[#6B717E] focus:outline-hidden"
                    />
                  </div>
                  <p className="mt-1.5 text-[11.5px] text-[#6B717E]">
                    {zh
                      ? "仅发送一次性加密令牌（15 分钟有效），拒绝 gmail.com / github.com 等公共域名自动认领。"
                      : "Single-use SHA-256 token (15 min TTL). Free webmail & shared hosts cannot auto-verify."}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FF3D1F] px-5 text-[13.5px] font-semibold text-white shadow-[0_8px_20px_-10px_rgba(255,61,31,0.5)] transition-colors hover:bg-[#DF2B10] disabled:opacity-60"
                >
                  {authSubmitting ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <Mail className="size-4" aria-hidden />
                  )}
                  <span>
                    {authSubmitting
                      ? zh
                        ? "正在发送…"
                        : "Sending link…"
                      : zh
                        ? "发送免密登录链接 →"
                        : "Send Magic Sign-In Link →"}
                  </span>
                </button>
              </form>

              {authNotice ? (
                <div
                  className={cn(
                    "mt-4 rounded-2xl border p-4 text-[13px]",
                    authNotice.tone === "success"
                      ? "border-[#0F8B5F]/25 bg-[#E9F6F0] text-[#0F8B5F]"
                      : authNotice.tone === "warn"
                        ? "border-[#B97A00]/28 bg-[#FDF8EC] text-[#8F5E00]"
                        : "border-[#C82C13]/25 bg-[#FFF1EE] text-[#C82C13]",
                  )}
                >
                  <p className="font-semibold">{authNotice.title}</p>
                  {authNotice.detail ? <p className="mt-1 text-[12.5px] opacity-90">{authNotice.detail}</p> : null}
                  {authNotice.fallbackOptions?.length ? (
                    <ul className="mt-2 list-disc space-y-1 ps-5 text-[12px] text-[#4A4F5A]">
                      {authNotice.fallbackOptions.map((opt) => (
                        <li key={opt}>{opt}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : null}
            </section>

            {/* Right: Portal Capabilities Preview + Direct Shortcuts */}
            <aside className="flex flex-col gap-4">
              {[
                {
                  icon: BarChart3,
                  color: "text-[#1E4DFF] bg-[#EEF2FF]",
                  titleEn: "Real 30-Day Telemetry & Sparkline",
                  titleZh: "真实 30 天浏览、外跳与 MCP 引用",
                  descEn: "Crawler-proof daily rollups for views, outbound clicks, pricing clicks, CTR, and MCP queries.",
                  descZh: "防爬虫批处理统计每日浏览、外跳点击、定价点击、CTR 与 MCP 调用。",
                },
                {
                  icon: PencilLine,
                  color: "text-[#FF3D1F] bg-[#FFF1EE]",
                  titleEn: "Studio Editor (<5s CDN Publish)",
                  titleZh: "实时档案编辑器（<5s 刷新）",
                  descEn: "Update bilingual taglines, demo URLs, pricing links, and promo codes while Editorial Firewall protects verified specs.",
                  descZh: "自助更新双语简介、演示链接、优惠码；编辑防火墙保护核验参数不可篡改。",
                },
                {
                  icon: ShieldCheck,
                  color: "text-[#0F8B5F] bg-[#E9F6F0]",
                  titleEn: "Live Badge & Dofollow Verifier",
                  titleZh: "外链徽章在线检测与 SVG 生成",
                  descEn: "One-click SSRF-safe backlink verification plus dynamic light/dark shields.io SVG embed builder.",
                  descZh: "一键安全探测官网 dofollow 徽章，生成实时动态深/浅色 SVG 嵌入代码。",
                },
                {
                  icon: LayoutGrid,
                  color: "text-[#8F5E00] bg-[#FDF8EC]",
                  titleEn: "Live Slot Matrix (2 Featured + 11 Hubs)",
                  titleZh: "实时赞助席位矩阵（2 全站 + 11 分类）",
                  descEn: "Inspect live open, held, and booked slots and jump straight into Stripe checkout.",
                  descZh: "实时查看空余/锁定/已预订席位，直达 Stripe 结账上线。",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.titleEn}
                    className="flex items-start gap-3.5 rounded-2xl border border-[#0F1115]/10 bg-white p-4"
                  >
                    <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", item.color)}>
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <div className="space-y-0.5">
                      <h3 className="text-[14px] font-bold text-[#0F1115]">
                        {zh ? item.titleZh : item.titleEn}
                      </h3>
                      <p className="text-[12.5px] leading-snug text-[#4A4F5A]">
                        {zh ? item.descZh : item.descEn}
                      </p>
                    </div>
                  </div>
                );
              })}

              <div className="mt-auto flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#0F1115]/10 bg-[#F8F6F1] p-4 text-xs">
                <span className="font-mono font-semibold text-[#4A4F5A]">
                  {zh ? "无需登录即可操作：" : "No login required:"}
                </span>
                <Link href={`${prefix}/submit`} className="font-semibold text-[#0F1115] underline underline-offset-2 hover:text-[#FF3D1F]">
                  /submit
                </Link>
                <Link href={`${prefix}/sponsor`} className="font-semibold text-[#0F1115] underline underline-offset-2 hover:text-[#FF3D1F]">
                  /sponsor
                </Link>
                <Link href={`${prefix}/badge`} className="font-semibold text-[#0F1115] underline underline-offset-2 hover:text-[#FF3D1F]">
                  /badge
                </Link>
                <Link href={`${prefix}/checkout?plan=launch-geo-pack`} className="font-semibold text-[#C82C13] underline underline-offset-2">
                  Launch & GEO ($49)
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED 4-TAB FOUNDER PORTAL ---
  const toolSlug = activeClaimedTool?.slug ?? "";
  const toolHost = activeClaimedTool ? hostFromUrl(activeClaimedTool.url) : "";
  const liveLightBadge = toolSlug ? `/api/badge/${encodeURIComponent(toolSlug)}?theme=light` : "/api/badge/directory?theme=light";
  const liveDarkBadge = toolSlug ? `/api/badge/${encodeURIComponent(toolSlug)}?theme=dark` : "/api/badge/directory?theme=dark";
  const targetBadgeUrl = toolSlug ? `https://framestack.tools/tools/${toolSlug}?ref=badge` : "https://framestack.tools/?ref=badge";
  const mdBadge = `[![Verified on FrameStack](https://framestack.tools${liveLightBadge})](${targetBadgeUrl})`;
  const htmlBadge = `<a href="${targetBadgeUrl}" target="_blank" rel="noopener"><img src="https://framestack.tools${liveLightBadge}" alt="Verified on FrameStack" height="24" /></a>`;

  return (
    <div className={cn(DAYLIGHT_SCOPE, "pb-20 pt-8 sm:pt-12")}>
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8">
        <Crumbs
          items={[
            { name: zh ? "首页" : "Home", href: prefix || "/" },
            { name: zh ? "创始人控制台" : "Founder Portal" },
          ]}
        />

        {/* Portal Header */}
        <header className="mt-5 flex flex-col justify-between gap-4 rounded-3xl border border-[#0F1115]/10 bg-white p-5 shadow-[0_10px_30px_-20px_rgba(15,17,21,0.16)] sm:flex-row sm:items-center sm:p-6">
          <div className="flex min-w-0 items-center gap-3.5">
            {activeClaimedTool ? (
              <ToolLogoPad host={toolHost} name={activeClaimedTool.name} size={48} />
            ) : (
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#E9F6F0] text-[#0F8B5F]">
                <ShieldCheck className="size-6" aria-hidden />
              </span>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-display text-[22px] font-bold text-[#0F1115]">
                  {activeClaimedTool?.name || (zh ? "创始人控制台" : "Founder Portal")}
                </h1>
                <span className="rounded-full border border-[#0F8B5F]/25 bg-[#E9F6F0] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0F8B5F]">
                  {zh ? "已核验所有者" : "Verified Owner"}
                </span>
              </div>
              <p className="truncate font-mono text-[11.5px] text-[#6B717E]">{overview.founder.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {overview.claimedTools.length > 1 ? (
              <select
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                aria-label={zh ? "切换已认领工具" : "Switch claimed tool"}
                className="h-9 rounded-full border border-[#0F1115]/14 bg-[#F8F6F1] px-3 text-xs font-semibold text-[#0F1115]"
              >
                {overview.claimedTools.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </select>
            ) : null}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#0F1115]/12 bg-white px-3.5 text-xs font-semibold text-[#4A4F5A] hover:border-[#0F1115] hover:text-[#0F1115]"
            >
              <LogOut className="size-3.5" aria-hidden />
              <span>{zh ? "退出" : "Sign Out"}</span>
            </button>
          </div>
        </header>

        {/* 4 Tabs */}
        <div
          role="tablist"
          aria-label={zh ? "控制台功能页签" : "Dashboard sections"}
          className="fs-no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1"
        >
          {(
            [
              { id: "overview", labelEn: "Overview", labelZh: "数据概览", icon: BarChart3 },
              { id: "editor", labelEn: "Studio Editor", labelZh: "档案编辑", icon: PencilLine },
              { id: "health", labelEn: "Health & Badges", labelZh: "健康与徽章", icon: ShieldCheck },
              { id: "slots", labelEn: "Upgrade & Slots", labelZh: "升级与席位", icon: LayoutGrid },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors",
                  selected
                    ? "border-[#0F1115] bg-[#0F1115] text-white"
                    : "border-[#0F1115]/10 bg-white text-[#4A4F5A] hover:border-[#0F1115]/30 hover:text-[#0F1115]",
                )}
              >
                <Icon className="size-3.5" aria-hidden />
                <span>{zh ? tab.labelZh : tab.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" ? (
          <section className="mt-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-[20px] font-bold text-[#0F1115]">
                {zh ? `近 ${windowDays} 天转化表现` : `Last ${windowDays} days`}
              </h2>
              <div className="inline-flex rounded-full border border-[#0F1115]/10 bg-white p-1">
                {([7, 30, 90] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setWindowDays(d)}
                    className={cn(
                      "cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition-colors",
                      windowDays === d ? "bg-[#0F1115] text-white" : "text-[#4A4F5A] hover:text-[#0F1115]",
                    )}
                  >
                    {d}d
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {[
                { label: zh ? "档案浏览" : "Views", value: overview.totals.views.toLocaleString() },
                { label: zh ? "外跳点击" : "Outbound Clicks", value: overview.totals.outboundClicks.toLocaleString() },
                { label: zh ? "定价点击" : "Pricing Clicks", value: overview.totals.pricingClicks.toLocaleString() },
                { label: "CTR", value: `${overview.totals.ctrPct}%` },
                { label: zh ? "MCP 查询" : "MCP Queries", value: overview.totals.mcpQueries.toLocaleString() },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-[#0F1115]/10 bg-white p-4 shadow-[0_2px_10px_-6px_rgba(15,17,21,0.1)]"
                >
                  <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                    {kpi.label}
                  </p>
                  <p className="mt-1.5 font-display text-[26px] font-bold tabular-nums text-[#0F1115]">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-3xl border border-[#0F1115]/10 bg-white p-5 sm:p-6">
              <SparklineChart series={overview.series} zh={zh} />
            </div>

            {overview.insights.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-2">
                {overview.insights.map((insight, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 rounded-2xl border border-[#B97A00]/25 bg-[#FDF8EC] p-4 text-[13px] text-[#4A4F5A]"
                  >
                    <Sparkles className="mt-0.5 size-4 shrink-0 text-[#B97A00]" aria-hidden />
                    <span>{insight}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        {/* TAB 2: STUDIO EDITOR */}
        {activeTab === "editor" ? (
          <section className="mt-5 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <form
              onSubmit={handleSaveEditor}
              className="space-y-4 rounded-3xl border border-[#0F1115]/10 bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0F1115]/[0.08] pb-3.5">
                <div>
                  <h2 className="font-display text-[19px] font-bold text-[#0F1115]">
                    {zh ? "实时档案编辑器" : "Studio Live Editor"}
                  </h2>
                  <p className="text-[12.5px] text-[#4A4F5A]">
                    {zh ? "保存后立即写入 tool_overrides 并刷新 Edge CDN。" : "Saves directly to tool_overrides & revalidates Edge CDN (<5s)."}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#0F8B5F]/20 bg-[#E9F6F0] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#0F8B5F]">
                  PATCH /api/dashboard/tools/{toolSlug}
                </span>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                    Tagline (EN)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={220}
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full resize-none rounded-xl border border-[#0F1115]/12 bg-[#F8F6F1] px-3 py-2 text-[13.5px] text-[#0F1115] focus:border-[#FF3D1F] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                    Tagline (ZH)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={220}
                    value={taglineZh}
                    onChange={(e) => setTaglineZh(e.target.value)}
                    className="w-full resize-none rounded-xl border border-[#0F1115]/12 bg-[#F8F6F1] px-3 py-2 text-[13.5px] text-[#0F1115] focus:border-[#FF3D1F] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                    Promo Code
                  </label>
                  <input
                    type="text"
                    maxLength={48}
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="FRAMESTACK20"
                    className="h-10 w-full rounded-xl border border-[#0F1115]/12 bg-[#F8F6F1] px-3 font-mono text-[13px] text-[#0F1115] focus:border-[#FF3D1F] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                    Promo Text
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={promoText}
                    onChange={(e) => setPromoText(e.target.value)}
                    placeholder="20% off annual plan"
                    className="h-10 w-full rounded-xl border border-[#0F1115]/12 bg-[#F8F6F1] px-3 text-[13px] text-[#0F1115] focus:border-[#FF3D1F] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                    Demo URL
                  </label>
                  <input
                    type="url"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    placeholder="https://youtube.com/watch?v=..."
                    className="h-10 w-full rounded-xl border border-[#0F1115]/12 bg-[#F8F6F1] px-3 text-[13px] text-[#0F1115] focus:border-[#FF3D1F] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                    Demo Type
                  </label>
                  <select
                    value={demoType}
                    onChange={(e) => setDemoType(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#0F1115]/12 bg-[#F8F6F1] px-3 text-[13px] text-[#0F1115]"
                  >
                    <option value="youtube">YouTube</option>
                    <option value="vimeo">Vimeo</option>
                    <option value="mp4">Direct MP4</option>
                    <option value="og-image">Product Image</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                    Pricing URL
                  </label>
                  <input
                    type="url"
                    value={pricingUrl}
                    onChange={(e) => setPricingUrl(e.target.value)}
                    placeholder={`https://${toolHost}/pricing`}
                    className="h-10 w-full rounded-xl border border-[#0F1115]/12 bg-[#F8F6F1] px-3 text-[13px] text-[#0F1115] focus:border-[#FF3D1F] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6B717E]">
                    Logo URL (HTTPS)
                  </label>
                  <input
                    type="url"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder={`https://${toolHost}/logo.png`}
                    className="h-10 w-full rounded-xl border border-[#0F1115]/12 bg-[#F8F6F1] px-3 text-[13px] text-[#0F1115] focus:border-[#FF3D1F] focus:bg-white focus:outline-hidden"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingEdit || !activeClaimedTool}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#FF3D1F] px-5 text-[13px] font-semibold text-white hover:bg-[#DF2B10] disabled:opacity-60"
              >
                {savingEdit ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />}
                <span>{savingEdit ? (zh ? "正在发布…" : "Publishing…") : zh ? "保存并实时发布" : "Save & Publish Live"}</span>
              </button>

              {saveFeedback ? (
                <p
                  className={cn(
                    "rounded-xl border px-3.5 py-2.5 text-[12.5px] font-medium",
                    saveFeedback.tone === "success"
                      ? "border-[#0F8B5F]/25 bg-[#E9F6F0] text-[#0F8B5F]"
                      : "border-[#C82C13]/25 bg-[#FFF1EE] text-[#C82C13]",
                  )}
                >
                  {saveFeedback.text}
                </p>
              ) : null}
            </form>

            {/* Right: Live Waterfall Preview + Editorial Firewall Notice */}
            <div className="space-y-4">
              <div className="rounded-3xl border border-[#0F1115]/10 bg-white p-5">
                <p className="mb-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#6B717E]">
                  {zh ? "实时瀑布流卡片预览" : "Live Waterfall Card Preview"}
                </p>
                <div className="overflow-hidden rounded-2xl border border-[#0F1115]/10 bg-white shadow-sm">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#ECE8DF]">
                    <HotlinkImage
                      src={logoUrl || undefined}
                      alt={activeClaimedTool?.name || ""}
                      width={480}
                      height={300}
                      className="size-full object-cover"
                      fallback={
                        <StudioPoster
                          slug={toolSlug}
                          name={activeClaimedTool?.name || "Tool"}
                          host={toolHost}
                          controlSurface={activeHealthTool?.readOnlyCapabilities.controlSurface}
                        />
                      }
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2.5">
                      <ToolLogoPad host={toolHost} name={activeClaimedTool?.name || "Tool"} size={36} src={logoUrl || undefined} />
                      <div className="min-w-0">
                        <p className="truncate font-display text-[15px] font-bold text-[#0F1115]">
                          {activeClaimedTool?.name}
                        </p>
                        <p className="truncate font-mono text-[11px] text-[#6B717E]">{toolHost}</p>
                      </div>
                    </div>
                    <p className="mt-2.5 line-clamp-2 text-[12.5px] text-[#4A4F5A]">
                      {zh ? taglineZh || tagline : tagline}
                    </p>
                    {promoCode ? (
                      <span className="mt-2.5 inline-flex items-center rounded-md border border-[#B97A00]/25 bg-[#FDF8EC] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#8F5E00]">
                        {promoCode} {promoText ? `· ${promoText}` : ""}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#0F1115]/10 bg-[#F8F6F1] p-4">
                <div className="flex items-center gap-2 text-[13px] font-bold text-[#0F1115]">
                  <Lock className="size-4 text-[#0F8B5F]" aria-hidden />
                  <span>{zh ? "独立编辑防火墙（只读字段）" : "Editorial Firewall (Read-Only)"}</span>
                </div>
                <p className="mt-1.5 text-[12px] leading-relaxed text-[#4A4F5A]">
                  {zh
                    ? "官网核验能力字段（controlSurface、exports、autonomy、evidence、categories）不可直接修改；如需更新，请提交官方验证文档链接由编辑核验。"
                    : "Verified capability attributes (controlSurface, exports, autonomy, evidence, categories) are locked against direct edits. Submit vendor doc URLs for editorial verification."}
                </p>
                {activeHealthTool ? (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {activeHealthTool.readOnlyCapabilities.controlSurface.map((c) => (
                      <AttrBadge key={c} value={c} locale={locale} kind="control" />
                    ))}
                    {activeHealthTool.readOnlyCapabilities.exports.slice(0, 3).map((e) => (
                      <AttrBadge key={e} value={e} locale={locale} kind="export" />
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        {/* TAB 3: HEALTH & BADGES */}
        {activeTab === "health" ? (
          <section className="mt-5 space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl border border-[#0F1115]/10 bg-white p-5 sm:p-6">
                <h2 className="font-display text-[19px] font-bold text-[#0F1115]">
                  {zh ? "档案健康状态" : "Listing Health"}
                </h2>
                {activeHealthTool ? (
                  <div className="mt-4 space-y-2.5 text-[13px]">
                    <div className="flex items-center justify-between rounded-xl bg-[#F8F6F1] px-3.5 py-2.5">
                      <span className="text-[#4A4F5A]">{zh ? "外链权重" : "Backlink Rel"}</span>
                      <span className="font-mono font-semibold text-[#0F8B5F]">
                        {activeHealthTool.dofollow ? "Dofollow" : "Nofollow"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-[#F8F6F1] px-3.5 py-2.5">
                      <span className="text-[#4A4F5A]">{zh ? "零广告状态" : "Ad-Free Profile"}</span>
                      <span className="font-mono font-semibold text-[#0F1115]">
                        {activeHealthTool.adFree ? (zh ? "已开启" : "Active") : (zh ? "未开启" : "Standard")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-[#F8F6F1] px-3.5 py-2.5">
                      <span className="text-[#4A4F5A]">{zh ? "官网核验证据" : "Verified Receipts"}</span>
                      <span className="font-mono font-semibold tabular-nums text-[#0F8B5F]">
                        {activeHealthTool.evidenceCount}
                      </span>
                    </div>
                    {activeHealthTool.missingChecks.length > 0 ? (
                      <div className="rounded-xl border border-[#B97A00]/22 bg-[#FDF8EC] px-3.5 py-2.5 text-[12px] text-[#8F5E00]">
                        {zh ? "建议补全：" : "Recommended: "}
                        {activeHealthTool.missingChecks.join(", ")}
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <p className="mt-4 font-mono text-xs text-[#6B717E]">
                    {zh ? "正在加载健康状态…" : "Loading health checklist…"}
                  </p>
                )}
              </div>

              <div className="rounded-3xl border border-[#0F1115]/10 bg-white p-5 sm:p-6">
                <h2 className="font-display text-[19px] font-bold text-[#0F1115]">
                  {zh ? "实时外链徽章检测" : "Live Badge Backlink Check"}
                </h2>
                <p className="mt-1 text-[12.5px] text-[#4A4F5A]">
                  {zh
                    ? `探测 https://${toolHost} 是否包含指向 FrameStack 的有效 dofollow 徽章链接。`
                    : `Probes https://${toolHost} (SSRF-hardened) for a live dofollow FrameStack link.`}
                </p>
                <button
                  type="button"
                  onClick={handleRunBadgeCheck}
                  disabled={checkingBadge || !toolSlug}
                  className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#0F1115] px-5 text-xs font-semibold text-white hover:bg-[#FF3D1F] disabled:opacity-60"
                >
                  {checkingBadge ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden />
                  ) : (
                    <Activity className="size-3.5" aria-hidden />
                  )}
                  <span>{checkingBadge ? (zh ? "正在探测…" : "Checking…") : zh ? "立即检测徽章" : "Run Live Badge Check"}</span>
                </button>

                {badgeResult ? (
                  <div
                    className={cn(
                      "mt-4 flex items-start gap-2.5 rounded-2xl border p-3.5 text-[12.5px]",
                      badgeResult.verified
                        ? "border-[#0F8B5F]/25 bg-[#E9F6F0] text-[#0F8B5F]"
                        : "border-[#C82C13]/20 bg-[#FFF1EE] text-[#C82C13]",
                    )}
                  >
                    {badgeResult.verified ? (
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
                    ) : (
                      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                    )}
                    <div>
                      <p className="font-semibold">
                        {badgeResult.verified
                          ? zh
                            ? "已检测到有效 dofollow 徽章！"
                            : "Verified dofollow backlink detected!"
                          : zh
                            ? "未检测到有效 dofollow 徽章"
                            : "No active dofollow FrameStack badge found"}
                      </p>
                      <p className="mt-0.5 text-[12px] opacity-90">
                        {badgeResult.matchedHref || badgeResult.reason || ""}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            {/* SVG Embed Builder */}
            <div className="space-y-4 rounded-3xl border border-[#0F1115]/10 bg-white p-5 sm:p-6">
              <h2 className="font-display text-[19px] font-bold text-[#0F1115]">
                {zh ? "实时动态 SVG 徽章生成器" : "Dynamic SVG Badge Embed Builder"}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#0F1115]/10 bg-[#F8F6F1] p-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={liveLightBadge} alt="FrameStack light badge" height={24} className="h-6 w-auto" />
                  <span className="font-mono text-[10.5px] text-[#6B717E]">Light theme</span>
                </div>
                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#0F1115]/10 bg-[#ECE8DF] p-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={liveDarkBadge} alt="FrameStack dark badge" height={24} className="h-6 w-auto" />
                  <span className="font-mono text-[10.5px] text-[#4A4F5A]">Dark theme</span>
                </div>
              </div>
              <TerminalCodeBlock
                title={zh ? "徽章嵌入代码" : "Badge Embed Snippets"}
                tabs={[
                  { id: "md", label: "Markdown", code: mdBadge, language: "text" },
                  { id: "html", label: "HTML", code: htmlBadge, language: "text" },
                ]}
              />
            </div>
          </section>
        ) : null}

        {/* TAB 4: UPGRADE & LIVE SLOTS */}
        {activeTab === "slots" ? (
          <section className="mt-5 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[20px] font-bold text-[#0F1115]">
                  {zh ? "实时赞助席位矩阵" : "Live Sponsorship Slot Matrix"}
                </h2>
                <p className="text-[13px] text-[#4A4F5A]">
                  {zh
                    ? "严格限额：2 个全站精选 + 1 个顶部公告栏 + 11 个垂直分类独占位。"
                    : "Strictly capped inventory: 2 sitewide Featured + 1 Global Ribbon + 11 Category Hub exclusives."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSlots(null);
                  fetch("/api/dashboard/slots", { cache: "no-store" })
                    .then((r) => (r.ok ? (r.json() as Promise<SlotAvailabilityMatrix>) : null))
                    .then((d) => {
                      if (d) setSlots(d);
                    })
                    .catch(() => {});
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#0F1115]/12 bg-white px-3.5 text-xs font-semibold text-[#0F1115]"
              >
                <RefreshCw className="size-3.5" aria-hidden />
                <span>{zh ? "刷新席位" : "Refresh"}</span>
              </button>
            </div>

            {slots ? (
              <div className="space-y-5">
                {/* Featured (2 slots) + Ribbon (1 slot) */}
                <div className="grid gap-3 md:grid-cols-3">
                  {[...slots.featured.slots, slots.ribbon.slot].map((slot) => {
                    const isRibbon = slot.slot === "ribbon";
                    const planId = isRibbon ? "featured-sponsor-30d" : "featured-sponsor-30d";
                    return (
                      <div
                        key={slot.slot}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-[#0F1115]/10 bg-white p-5"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B717E]">
                              {slot.slot}
                            </span>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase",
                                statusBadgeClass(slot.status),
                              )}
                            >
                              <span className={cn("size-1.5 rounded-full", statusDotClass(slot.status))} />
                              {slot.status}
                            </span>
                          </div>
                          <h3 className="font-display text-[16px] font-bold text-[#0F1115]">
                            {zh ? slot.labelZh : slot.label}
                          </h3>
                          {slot.endDate ? (
                            <p className="font-mono text-[11px] text-[#6B717E]">
                              {zh ? `下次开放：${slot.endDate}` : `Next open: ${slot.endDate}`}
                            </p>
                          ) : null}
                        </div>
                        {slot.available ? (
                          <Link
                            href={`${prefix}/checkout?plan=${planId}&tool=${encodeURIComponent(toolSlug)}`}
                            onClick={() => window.__fsTrack?.({ type: "ux", event: "dashboard_upgrade_click", locale })}
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#FF3D1F] px-4 text-xs font-semibold text-white hover:bg-[#DF2B10]"
                          >
                            <span>{zh ? "立即预订" : "Reserve Slot"}</span>
                            <ArrowUpRight className="size-3.5" aria-hidden />
                          </Link>
                        ) : (
                          <Link
                            href={`${prefix}/sponsor`}
                            className="inline-flex h-9 items-center justify-center rounded-full border border-[#0F1115]/12 bg-[#F8F6F1] px-4 text-xs font-semibold text-[#4A4F5A]"
                          >
                            {zh ? "查看排队与方案" : "View Options"}
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* All 11 Category Hub Dots */}
                <div className="rounded-3xl border border-[#0F1115]/10 bg-white p-5 sm:p-6">
                  <h3 className="mb-3 font-display text-[16px] font-bold text-[#0F1115]">
                    {zh ? "11 个垂直分类独占席位 ($89 / 30 天)" : "11 Category Hub Exclusive Slots ($89 / 30d)"}
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {slots.categories.map((cat) => (
                      <Link
                        key={cat.hubSlug}
                        href={`${prefix}/checkout?plan=category-sponsor-30d&tool=${encodeURIComponent(toolSlug)}&hub=${encodeURIComponent(cat.hubSlug)}`}
                        onClick={() => window.__fsTrack?.({ type: "ux", event: "dashboard_upgrade_click", locale })}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-[#0F1115]/10 bg-[#F8F6F1] px-3.5 py-3 transition-colors hover:border-[#FF3D1F]/40 hover:bg-white"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className={cn("size-2.5 shrink-0 rounded-full", statusDotClass(cat.status))} />
                          <span className="truncate text-[13px] font-semibold text-[#0F1115]">
                            {zh ? cat.labelZh : cat.label}
                          </span>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-semibold uppercase text-[#4A4F5A]">
                          {cat.status}
                          <ExternalLink className="size-3" aria-hidden />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* One-Time Listing Upgrades */}
                <div className="grid gap-3 md:grid-cols-2">
                  {[
                    {
                      plan: "express-dofollow",
                      titleEn: "Express Dofollow & Ad-Free",
                      titleZh: "极速永久 Dofollow + 零广告主页",
                      price: "$29",
                      descEn: "Permanent dofollow backlink + zero competitor ads on your tool page forever.",
                      descZh: "永久 dofollow 外链 + 永久屏蔽竞品赞助与展示广告。",
                    },
                    {
                      plan: "launch-geo-pack",
                      titleEn: "Launch & GEO Pack",
                      titleZh: "Launch & GEO 全球增长包",
                      price: "$49",
                      descEn: "Bilingual EN+ZH rich card, permanent dofollow, Ad-Free, and priority MCP / llms.txt citation.",
                      descZh: "中英双语富媒体详情、永久 dofollow、零广告与 MCP / llms.txt 优先引用。",
                    },
                  ].map((up) => (
                    <div
                      key={up.plan}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-[#B97A00]/25 bg-[#FDF8EC] p-5 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <p className="font-display text-[16px] font-bold text-[#0F1115]">
                          {zh ? up.titleZh : up.titleEn}{" "}
                          <span className="font-mono text-sm text-[#8F5E00]">{up.price}</span>
                        </p>
                        <p className="text-[12.5px] text-[#4A4F5A]">{zh ? up.descZh : up.descEn}</p>
                      </div>
                      <Link
                        href={`${prefix}/checkout?plan=${up.plan}&tool=${encodeURIComponent(toolSlug)}`}
                        onClick={() => window.__fsTrack?.({ type: "ux", event: "dashboard_upgrade_click", locale })}
                        className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-full bg-[#0F1115] px-4 text-xs font-semibold text-white hover:bg-[#FF3D1F]"
                      >
                        <span>{zh ? "升级" : "Upgrade"}</span>
                        <ArrowRight className="size-3.5" aria-hidden />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-[#0F1115]/10 bg-white p-10 text-center font-mono text-xs text-[#6B717E]">
                {zh ? "正在拉取实时席位状态…" : "Loading live slot availability…"}
              </div>
            )}
          </section>
        ) : null}
      </div>
    </div>
  );
}
