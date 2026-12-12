"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { fullName, profile } from "@/content/profile";
import { t } from "@/i18n";
import { BrandIcon } from "./BrandIcon";
import { buttonClass } from "./button";
import { DownloadIcon } from "./icons";

/** Pages that contain the #projets and #contact sections themselves. */
const ONE_PAGE_ROUTES = new Set(["/", "/rapide"]);

export function Header() {
  const pathname = usePathname();
  const prefix = ONE_PAGE_ROUTES.has(pathname) ? "" : "/rapide";

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line/50 bg-bg/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-2 px-[max(4vw,12px)] py-3">
        <Link href="/" className="whitespace-nowrap text-[15px] font-medium text-ink no-underline">
          {fullName}
          <span className="hidden font-normal text-muted sm:inline"> · {profile.title.toLowerCase()}</span>
        </Link>

        <nav aria-label={t.nav.label}>
          <ul className="m-0 flex list-none items-center gap-1 p-0 sm:gap-2">
            <li>
              <Link href={`${prefix}#projets`} className={buttonClass("ghost", "px-2.5 sm:px-[18px]")}>
                {t.nav.projects}
              </Link>
            </li>
            <li>
              <a
                href={profile.cv.href}
                download={profile.cv.fileName}
                className={buttonClass("ghost", "px-2.5 sm:px-[18px]")}
              >
                <DownloadIcon />
                <span className="max-[440px]:sr-only">{t.nav.cv}</span>
                <span className="sr-only"> (PDF)</span>
              </a>
            </li>
            <li>
              <a
                href={profile.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass("ghost", "px-2.5 sm:px-[18px]")}
              >
                <BrandIcon name="siGithub" />
                <span className="sr-only sm:not-sr-only">{t.nav.github}</span>
                <span className="sr-only"> {t.project.external}</span>
              </a>
            </li>
            {profile.links.linkedin ? (
              <li className="hidden sm:block">
                <a
                  href={profile.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass("ghost")}
                >
                  {t.nav.linkedin}
                  <span className="sr-only"> {t.project.external}</span>
                </a>
              </li>
            ) : null}
            <li>
              <Link href={`${prefix}#contact`} className={buttonClass("primary", "px-2.5 sm:px-[18px]")}>
                {t.nav.contact}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
