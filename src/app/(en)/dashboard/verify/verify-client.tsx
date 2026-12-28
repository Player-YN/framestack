"use client";

import { AlertCircle, ArrowRight, CheckCircle2, Database, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

function VerifyMagicTokenInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token")?.trim() ?? "";

  const [status, setStatus] = useState<"verifying" | "success" | "missing" | "db_required" | "error">(
    token ? "verifying" : "missing",
  );
  const [message, setMessage] = useState<string>("");
  const firedRef = useRef(false);

  useEffect(() => {
    if (!token || firedRef.current) return;
    firedRef.current = true;

    // Anti-scanner POST-only consumption: corporate email GET prefetchers never trigger sign-in.
    fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = (await res.json()) as {
          ok?: boolean;
          email?: string;
          error?: string;
          code?: string;
          setupHint?: string;
        };
        if (res.ok && data.ok) {
          setStatus("success");
          setMessage(data.email ? `Signed in as ${data.email}.` : "Verified successfully.");
          window.setTimeout(() => router.replace("/dashboard"), 1200);
          return;
        }
        if (res.status === 503 && data.code === "DB_REQUIRED") {
          setStatus("db_required");
          setMessage(data.setupHint || data.error || "Founder database is not yet connected.");
          return;
        }
        setStatus("error");
        setMessage(data.error || "This magic link has expired or was already used.");
      })
      .catch(() => {
        setStatus("error");
        setMessage("Network error while verifying sign-in token.");
      });
  }, [token, router]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#F5F3EE] px-4 py-16 text-[#0F1115]">
      <div className="w-full max-w-md rounded-3xl border border-[#0F1115]/10 bg-white p-8 text-center shadow-[0_14px_40px_-20px_rgba(15,17,21,0.18)]">
        {status === "verifying" ? (
          <>
            <Loader2 className="mx-auto size-9 animate-spin text-[#FF3D1F]" aria-hidden />
            <h1 className="mt-4 font-display text-[22px] font-bold">Verifying sign-in link…</h1>
            <p className="mt-2 text-[13.5px] text-[#4A4F5A]">
              Completing anti-scanner POST token verification for your Founder Portal session.
            </p>
          </>
        ) : status === "success" ? (
          <>
            <CheckCircle2 className="mx-auto size-10 text-[#0F8B5F]" aria-hidden />
            <h1 className="mt-4 font-display text-[22px] font-bold text-[#0F1115]">You&apos;re signed in</h1>
            <p className="mt-2 text-[13.5px] text-[#4A4F5A]">{message}</p>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex h-10 items-center gap-1.5 rounded-full bg-[#0F1115] px-5 text-xs font-semibold text-white hover:bg-[#FF3D1F]"
            >
              <span>Open Founder Portal</span>
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </>
        ) : status === "db_required" ? (
          <>
            <Database className="mx-auto size-9 text-[#B97A00]" aria-hidden />
            <h1 className="mt-4 font-display text-[21px] font-bold">Database not connected yet</h1>
            <p className="mt-2 text-[13px] leading-relaxed text-[#4A4F5A]">{message}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link
                href="/sponsor"
                className="inline-flex h-9 items-center rounded-full border border-[#0F1115]/14 bg-[#F8F6F1] px-4 text-xs font-semibold text-[#0F1115]"
              >
                Sponsor Slots
              </Link>
              <Link
                href="/checkout?plan=launch-geo-pack"
                className="inline-flex h-9 items-center rounded-full bg-[#FF3D1F] px-4 text-xs font-semibold text-white"
              >
                Launch &amp; GEO ($49)
              </Link>
            </div>
          </>
        ) : (
          <>
            <AlertCircle className="mx-auto size-9 text-[#C82C13]" aria-hidden />
            <h1 className="mt-4 font-display text-[21px] font-bold">
              {status === "missing" ? "Missing magic-link token" : "Verification failed"}
            </h1>
            <p className="mt-2 text-[13px] text-[#4A4F5A]">
              {status === "missing"
                ? "Please open the complete link from your email inbox."
                : message}
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex h-10 items-center gap-1.5 rounded-full bg-[#0F1115] px-5 text-xs font-semibold text-white hover:bg-[#FF3D1F]"
            >
              <span>Back to Founder Portal</span>
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export function DashboardVerifyClient() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center bg-[#F5F3EE] font-mono text-xs text-[#6B717E]">
          Verifying…
        </div>
      }
    >
      <VerifyMagicTokenInner />
    </Suspense>
  );
}
