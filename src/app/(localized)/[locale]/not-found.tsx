import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: { absolute: "FrameStack 404" }, robots: { index: false } };

export default function LocalizedNotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="panel flex max-w-md flex-col items-center gap-4 p-8 text-center">
        <p className="meta text-primary">404</p>
        <h1 className="h2">Page not in the directory</h1>
        <p className="text-muted-foreground">That tool, comparison, or hub is not listed on FrameStack.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/" className="btn-primary rounded-full text-sm">Back to directory</Link>
          <Link href="/tools" className="btn-secondary rounded-full text-sm">Browse all tools</Link>
        </div>
      </div>
    </div>
  );
}
