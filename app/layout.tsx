import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { HRSystemProvider } from "@/lib/context";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HR Automation System",
  description: "Internal Talent Allocation and Candidate Management System",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <HRSystemProvider>
          {children}
        </HRSystemProvider>
      </body>
    </html>
  );
}
