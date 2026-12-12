import { fullName } from "@/content/profile";
import { t } from "@/i18n";
import { ContactSection } from "./ContactSection";
import { Hero } from "./Hero";
import { ProjectsSection } from "./ProjectsSection";
import { TechSection } from "./TechSection";

/** The complete fast version: summary, projects, tech, CV and contact, no 3D. */
export function QuickView() {
  return (
    <>
      <main id="contenu" tabIndex={-1} className="mx-auto max-w-[920px] px-[max(5vw,16px)] pb-10 outline-none">
        <Hero />
        <ProjectsSection />
        <TechSection />
        <ContactSection />
      </main>
      <footer className="mx-auto max-w-[920px] border-t border-line px-[max(5vw,16px)] py-8 text-sm text-muted">
        {t.footer.built} {fullName}.
      </footer>
    </>
  );
}
