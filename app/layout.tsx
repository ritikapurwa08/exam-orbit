import type { Metadata } from "next";
import { Geist, Geist_Mono, Lexend, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ResponsiveLayout } from "@/components/layout/ResponsiveLayout";
import AuthWrapper from "@/components/auth/AuthWrapper";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner"; // Import Toaster directly from sonner for now if component missing

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ExamOrbit",
  description: "Your orbit to success",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${lexend.variable} ${spaceGrotesk.variable} ${geistMono.variable} font-lexend antialiased`}
      >
        <AuthWrapper>
          <ResponsiveLayout>
            <ThemeProvider
              attribute="class"
              defaultTheme="dark"
              enableSystem
              disableTransitionOnChange
            >
              {children}
            </ThemeProvider>
            <Toaster richColors position="top-center" closeButton />
          </ResponsiveLayout>
        </AuthWrapper>
      </body>
    </html>
  );
}
