import type { Metadata } from "next";
import { QuickView } from "@/components/sections/QuickView";

export const metadata: Metadata = {
  title: "Version rapide — Daril ARALE, développeur fullstack",
  alternates: { canonical: "/rapide" },
};

export default function QuickPage() {
  return <QuickView />;
}
