import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/context/AppContext";
import { AdminShortcut } from "@/components/admin/AdminShortcut";

export const metadata: Metadata = {
  title: "CoolCycle | Buy. Service. Resell.",
  description:
    "Buy the right AC, book trusted service, and give your old unit a second life. Powered by AI & Real Expertise.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AppProvider>
          <AdminShortcut />
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
