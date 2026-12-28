import type { Metadata } from "next";
import { DashboardVerifyClient } from "./verify-client";

export const metadata: Metadata = {
  title: "Verify Sign-In · Founder Portal",
  description: "Single-use anti-scanner magic-link verification for the FrameStack Founder Portal.",
  robots: { index: false, follow: false },
};

export default function DashboardVerifyPage() {
  return <DashboardVerifyClient />;
}
