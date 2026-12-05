import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { Sidebar } from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "AWS Exam Prep — SAA-C03, DVA-C02, SOA-C03 & AIF-C01",
  description: "Premium practice platform for AWS Certified Solutions Architect, Developer, CloudOps Engineer and AI Practitioner exams",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen">
        <Providers>
          <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 md:ml-64 p-4 md:p-8">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
