import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/context/SessionContext";
import { SessionSetup } from "@/components/shared/SessionSetup";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { ProgressSidebar } from "@/components/shared/ProgressSidebar";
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
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background font-sans">
        <SessionProvider>
          <SiteHeader />
          <div className="mx-auto flex w-full max-w-7xl flex-1 gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
            <ProgressSidebar />
            <main className="min-w-0 flex-1">{children}</main>
          </div>
          <SessionSetup />
          <Toaster />
        </SessionProvider>
      </body>
    </html>
  );
}
