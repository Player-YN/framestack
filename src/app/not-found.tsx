import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: { absolute: "FrameStack 404" }, robots: { index: false } };

/** Root fallback when a route-group not-found is not selected (e.g. unknown static param). */
export default function RootNotFound() {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#0b0b10", color: "#f4f4f5", fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
        <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ maxWidth: 448, textAlign: "center", border: "1px solid #27272a", borderRadius: 12, padding: 32, background: "#12121a" }}>
            <p style={{ fontFamily: "ui-monospace, monospace", fontSize: 12, letterSpacing: "0.16em", textTransform: "uppercase", color: "#a78bfa" }}>404</p>
            <h1 style={{ fontSize: 32, margin: "8px 0" }}>Page not in the directory</h1>
            <p style={{ color: "#a1a1aa" }}>That tool or hub is not listed on FrameStack.</p>
            <p style={{ marginTop: 24, display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/" style={{ background: "#a78bfa", color: "#0b0b10", padding: "10px 16px", borderRadius: 8, textDecoration: "none", fontWeight: 600 }}>Back to tools</Link>
              <Link href="/#hubs" style={{ border: "1px solid #3f3f46", color: "#f4f4f5", padding: "10px 16px", borderRadius: 8, textDecoration: "none" }}>Browse hubs</Link>
            </p>
          </div>
        </div>
      </body>
    </html>
  );
}
