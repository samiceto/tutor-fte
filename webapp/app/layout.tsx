import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/context/SessionContext";
import { SessionSetup } from "@/components/shared/SessionSetup";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import { DashboardSidebar } from "@/components/shared/DashboardSidebar";
import { UsageSidebar } from "@/components/shared/UsageSidebar";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cloud-Native Python Course",
  description: "Learn Cloud-Native Python with AI-powered tutoring.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background font-sans">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <SessionProvider>
            <SiteHeader />
            {/* Persistent 3-column shell: dashboard | content | usage */}
            <div className="mx-auto flex w-full max-w-[1440px] flex-1 items-start gap-6 px-4 py-6 sm:px-6 lg:gap-8 lg:px-8 lg:py-8">
              <DashboardSidebar />
              <main className="min-w-0 flex-1">{children}</main>
              <UsageSidebar />
            </div>
            <SessionSetup />
            <Toaster />
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
