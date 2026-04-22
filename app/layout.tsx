import type { Metadata } from "next";
import "./globals.css";
import TopNav from "@/components/TopNav";
import MobileNav from "@/components/MobileNav";
import OnboardingGate from "@/components/OnboardingGate";
import ToastHost from "@/components/ToastHost";

export const metadata: Metadata = {
  title: "ADHD App · Local Demo",
  description:
    "Local interactive demo of Brain Dump, Task Breakdown, and Smart Reminders.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink-50 text-ink-900">
        <TopNav />
        <main className="pb-24 md:pb-8">{children}</main>
        <MobileNav />
        <OnboardingGate />
        <ToastHost />
      </body>
    </html>
  );
}
