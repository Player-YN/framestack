"use client";

import { useState } from "react";
import { joinNewsletter } from "@/app/actions/submissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const result = await joinNewsletter({ email });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setEmail("");
    setSaved(true);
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
