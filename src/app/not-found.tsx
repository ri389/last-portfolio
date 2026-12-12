import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { t } from "@/i18n";

export const metadata: Metadata = {
  title: t.notFound.title,
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main id="contenu" tabIndex={-1} className="mx-auto max-w-[720px] outline-none px-[max(5vw,16px)] py-24">
      <p className="eyebrow">{t.notFound.code}</p>
      <h1 className="m-0 mb-3 text-[clamp(32px,5vw,52px)] font-bold leading-tight">{t.notFound.title}</h1>
      <p className="m-0 mb-8 text-body">{t.notFound.text}</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/" className={buttonClass("primary")}>
          {t.notFound.home}
        </Link>
        <Link href="/rapide#projets" className={buttonClass("ghost")}>
          {t.notFound.projects}
        </Link>
      </div>
    </main>
  );
}
