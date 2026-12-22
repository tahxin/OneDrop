import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";

import { ChatbotWidget } from "@/components/chat/chatbot-widget";
import { AppFrame } from "@/components/layout/app-frame";
import { AuthProvider } from "@/components/providers/auth-provider";
import { Toaster } from "@/components/ui/sonner";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "OneDrop | Blood Donation Bangladesh",
  description:
    "Connect blood donors with people in need across Bangladesh. Request, donate, and track blood donations.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${dmSans.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        <AuthProvider>
          <AppFrame>{children}</AppFrame>
          <ChatbotWidget />
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
