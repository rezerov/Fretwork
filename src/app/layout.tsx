import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { ThemeProvider } from "@/components/theme-provider";
import { AccentProvider } from "@/components/accent-provider";
import { ToneProvider } from "@/components/tone-provider";

export const metadata: Metadata = {
  title: "Fretwork — guitar practice",
  description: "Personal guitar practice app",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <AccentProvider>
            <ToneProvider>
              <AuthProvider>{children}</AuthProvider>
            </ToneProvider>
          </AccentProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
