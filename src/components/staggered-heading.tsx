"use client";

/**
 * Below-the-fold heading that upgrades to React Bits Pro `staggered-text` only when it
 * nears the viewport. The SSR/no-JS output is a plain, fully visible heading; the motion
 * chunk (staggered-text + motion) is code-split and fetched on demand, so it never
 * competes with LCP. prefers-reduced-motion keeps the plain heading.
 */
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const StaggeredText = dynamic(() => import("@/components/react-bits/staggered-text"), { ssr: false });

export function StaggeredHeading({ text, className, as = "h2" }: { text: string; className?: string; as?: "h2" | "h3" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [upgrade, setUpgrade] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = ref.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        // Swap in while still off-screen; staggered-text then animates on its own in-view trigger.
        if (entries[0]?.isIntersecting) {
          setUpgrade(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px 480px 0px" },
    );
    // Skip the effect entirely when the heading is already on screen at load.
    if (node.getBoundingClientRect().top < window.innerHeight) return;
    io.observe(node);
    return () => io.disconnect();
  }, []);
  const Tag = as;
  return (
    <div ref={ref}>
      {upgrade ? (
        <StaggeredText text={text} as={as} className={className} segmentBy="words" delay={45} duration={0.5} blur direction="bottom" respectReducedMotion />
      ) : (
        <Tag className={className}>{text}</Tag>
      )}
    </div>
  );
}
