import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar";

export const metadata: Metadata = {
  title: "ScriptFlow Studio",
  description: "AI-powered Office Scripts generator and testing environment",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ background: "#0a0a0f", color: "#f1f0ff" }}>
        <Sidebar />
        <main style={{ marginLeft: 220, minHeight: "100vh" }}>
          {children}
        </main>
      </body>
    </html>
  );
}
