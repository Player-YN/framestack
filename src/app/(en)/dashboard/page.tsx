import type { Metadata } from "next";
import { DashboardView } from "@/components/views/dashboard-view";

export const metadata: Metadata = {
  title: "Founder Portal · FrameStack",
  description: "Claim your listed AI video tool, inspect 30-day traffic, update promos live, verify badges, and reserve open sponsorship slots.",
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return <DashboardView locale="en" />;
}
