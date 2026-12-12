import { profile } from "@/content/profile";
import { t } from "@/i18n";
import { ContactForm } from "../ui/ContactForm";
import { BrandIcon } from "../ui/BrandIcon";
import { MailIcon } from "../ui/icons";

export function ContactSection() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="py-14">
      <div className="glass max-w-[560px] border-cyan/45 p-6 sm:p-[26px]">
        <p className="eyebrow">{t.sections.contact.toLowerCase()}</p>
        <h2 id="contact-title" className="m-0 mb-2 text-[clamp(28px,3.6vw,42px)] font-bold leading-tight">
          Parlons.
        </h2>
        <p className="m-0 mb-5 text-body">{t.contact.intro}</p>
        <ContactForm />
        <ul className="m-0 mt-6 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-[15px]">
          {profile.links.email ? (
            <li>
              <a href={`mailto:${profile.links.email}`} className="inline-flex items-center gap-1.5 text-accent underline-offset-4 hover:underline">
                <MailIcon />
                {profile.links.email}
              </a>
            </li>
          ) : null}
          <li>
            <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-accent underline-offset-4 hover:underline">
              <BrandIcon name="siGithub" />
              {t.nav.github}
              <span className="sr-only"> {t.project.external}</span>
            </a>
          </li>
          {profile.links.linkedin ? (
            <li>
              <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-4 hover:underline">
                {t.nav.linkedin}
                <span className="sr-only"> {t.project.external}</span>
              </a>
            </li>
          ) : null}
        </ul>
      </div>
    </section>
  );
}
