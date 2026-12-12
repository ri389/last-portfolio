import Image from "next/image";
import { fullName, profile } from "@/content/profile";
import { t } from "@/i18n";
import { buttonClass } from "../ui/button";
import { ArrowDownIcon, DownloadIcon, PinIcon } from "../ui/icons";

/** First screen: everything a recruiter needs, server-rendered, no JS required. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="pt-24 pb-16 sm:pt-36">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
        <Image
          src={profile.photo.src}
          alt={profile.photo.alt}
          width={160}
          height={160}
          priority
          sizes="160px"
          className="size-24 shrink-0 rounded-full border-2 border-cyan object-cover object-top sm:size-40"
        />
        <div>
          <h1 id="hero-title" className="m-0 text-[clamp(44px,7vw,88px)] font-bold leading-[0.98] tracking-[-0.025em]">
            {fullName}
          </h1>
          <p className="m-0 mt-3 text-[clamp(20px,2.6vw,26px)] font-medium text-accent">{profile.title}</p>
          <p className="m-0 mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
            <span className="inline-flex items-center gap-1.5">
              <PinIcon />
              {profile.city}, {profile.country}
            </span>
            {profile.remote ? <span>· {t.hero.remote}</span> : null}
          </p>
          {profile.availability ? (
            <p className="m-0 mt-2 inline-flex items-center gap-2 text-sm text-body">
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${profile.availability.open ? "bg-status-live" : "bg-status-upcoming"}`}
              />
              {profile.availability.label}
            </p>
          ) : null}
        </div>
      </div>

      <p className="hero-summary m-0 mt-8 max-w-[60ch] text-[19px] text-body">{profile.summary}</p>

      <div className="mt-8 flex flex-wrap gap-2.5">
        <a href="#projets" className={buttonClass("primary")}>
          {t.hero.seeProjects}
          <ArrowDownIcon />
        </a>
        <a href={profile.cv.href} download={profile.cv.fileName} className={buttonClass("ghost")}>
          <DownloadIcon />
          {t.nav.downloadCv}
          <span className="sr-only"> (PDF)</span>
        </a>
        <a href="#contact" className={buttonClass("ghost")}>
          {t.nav.contactMe}
        </a>
      </div>
    </section>
  );
}
