import type { Metadata } from "next";
import { QuickView } from "@/components/sections/QuickView";

export const metadata: Metadata = {
  title: "Version rapide — Daril ARALE",
};

export default function QuickPage() {
  return <QuickView />;
}
