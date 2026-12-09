"use client";

import { useState } from "react";
import { joinNewsletter } from "@/app/actions/submissions";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState<{ fallback?: boolean; mailto?: string } | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const trimmed = email.trim();
    setPending(true);
    const result = await joinNewsletter({ email: trimmed });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setEmail("");
    if (result.stored === "mailto-fallback") {
      const subject = "FrameStack Dispatch Waitlist Signup";
      const body = `Please add my email to the FrameStack Dispatch waitlist:\n${trimmed}`;
      setSaved({
        fallback: true,
        mailto: `mailto:${siteConfig.operator.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      });
      return;
    }
    setSaved({ fallback: false });
  }

  if (saved?.fallback && saved.mailto) {
    return (
      <div className="flex flex-col gap-2 text-sm text-muted-foreground" role="status">
        <p>Automated waitlist storage is offline — confirm via direct email so your address is recorded:</p>
        <a href={saved.mailto} className="w-fit font-mono text-xs text-primary underline underline-offset-4">
          Confirm via {siteConfig.operator.email} ↗
        </a>
      </div>
    );
  }

  if (saved) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        Address saved. Mail is coming soon, so nothing was sent.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2">
      {compact ? null : <Label htmlFor="newsletter-email">Email</Label>}
      <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
        <Input
          id={compact ? "footer-email" : "newsletter-email"}
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@studio.com"
          aria-label="Email address"
          autoComplete="email"
          spellCheck={false}
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Join the list"}
        </Button>
      </div>
      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <p className="text-xs text-muted-foreground">
        Coming soon. We store the address and do not send mail yet.
      </p>
    </form>
  );
}
