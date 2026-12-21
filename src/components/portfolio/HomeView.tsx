import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  FileText,
  Github,
  Linkedin,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import {
  CATEGORIES,
  CATEGORY_TABS,
  fullName,
  safeHref,
  telHref,
  visibleSkills,
  type Category,
  type Project,
  type SiteContent,
} from "@/lib/content";

import { ContactForm } from "./ContactForm";
import { DocumentPopup } from "./DocumentPopup";
import { PointerTracker, ScrollProgress, usePointerParallax, useReveal } from "./effects";

import { SiteHeader, Starburst } from "./SiteHeader";

type Props = {
  content: SiteContent;
  /** Inside the editor preview: links stay on the page and projects open in place. */
  preview?: boolean;
  onOpenProject?: ((project: Project) => void) | undefined;
};

export function HomeView({ content, preview = false, onOpenProject }: Props) {
  const { sections } = content;
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root} id="top" className="min-h-screen bg-background text-foreground">
      <ScrollProgress />
      <PointerTracker />
      <SiteHeader content={content} preview={preview} />
      <main>
        <Hero content={content} />
        {sections.work && <Work content={content} onOpenProject={onOpenProject} />}
        {sections.experience && <Experience content={content} />}
        {(sections.about || sections.skills || sections.philosophy) && <About content={content} />}
        {sections.contact && <Contact content={content} preview={preview} />}
      </main>
      <SiteFooter content={content} />
    </div>
  );
}

function Hero({ content }: { content: SiteContent }) {
  const { personal } = content;
  const resume = safeHref(personal.resumeUrl);
  const portrait = safeHref(personal.portraitUrl);
  const stage = useRef<HTMLElement>(null);
  usePointerParallax(stage);

  return (
    <section ref={stage} className="shell @container relative overflow-x-clip pt-5 sm:pt-7">
      <p
        aria-hidden="true"
        className="hero-title parallax animate-rise select-none text-foreground [--shift:-6px]"
      >
        <span className="block sm:inline">Port</span>
        <span className="block sm:inline">
          folio<span className="text-terracotta">.</span>
        </span>
      </p>

      <div className="grid items-end border-b lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="order-2 animate-rise pt-10 pb-12 [animation-delay:120ms] lg:order-1 lg:pb-16">
          <p className="label-mono text-sm tracking-[0.2em]">{personal.helloLabel}</p>
          <h1 className="mt-3">
            <span className="block text-5xl leading-none font-extrabold tracking-tight sm:text-6xl xl:text-7xl">
              {personal.firstName}
            </span>
            <span className="mt-1 block font-serif text-6xl leading-[0.95] italic sm:text-7xl xl:text-[5.5rem]">
              {personal.lastName}
              <span className="text-terracotta">.</span>
            </span>
          </h1>
          <p className="label-mono mt-6 text-[0.8125rem] text-terracotta-ink">
            {personal.positioning}
          </p>
          <p className="mt-5 max-w-md text-base leading-relaxed text-foreground/85">
            {personal.intro}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            {content.sections.work && (
              <a
                href="#work"
                className="label-mono group inline-flex h-12 items-center gap-3 bg-primary px-6 text-primary-foreground transition-colors hover:bg-terracotta-ink"
              >
                Explore my work
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </a>
            )}
            {resume ? (
              <DocumentPopup
                href={resume}
                title={`${fullName(content)} — Résumé`}
                className="label-mono inline-flex items-center gap-2 border-b border-foreground pb-1 transition-colors hover:border-terracotta hover:text-terracotta-ink"
              >
                View résumé <ArrowUpRight className="size-3.5" />
              </DocumentPopup>
            ) : (
              <span className="label-mono text-muted-foreground">Résumé coming soon</span>
            )}
          </div>
        </div>

        <div className="relative order-1 mx-auto -mt-[5cqw] w-full max-w-md sm:-mt-[7cqw] lg:order-2 lg:-mt-[13.5cqw] lg:max-w-none">
          <div className="relative aspect-[1/0.94]">
            <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
              <div className="parallax absolute bottom-[2%] left-[9%] aspect-square w-[82%] rounded-full bg-terracotta [--shift:-16px]" />
            </div>
            {portrait ? (
              <img
                src={portrait}
                alt={personal.portraitAlt || `Portrait of ${fullName(content)}`}
                width={1920}
                height={1907}
                fetchPriority="high"
                className="parallax-x absolute inset-0 size-full object-contain object-bottom [--shift:9px]"
              />
            ) : (
              <div className="absolute inset-x-[22%] bottom-0 flex aspect-[3/4] flex-col items-center justify-center gap-3 border border-dashed border-foreground/40 bg-background/80 text-center">
                <User className="size-8 text-muted-foreground" aria-hidden="true" />
                <p className="label-mono px-4 text-muted-foreground">
                  Portrait placeholder — add a photo in the editor
                </p>
              </div>
            )}
            {personal.showAvailability && personal.availability && (
              <AvailabilityBadge label={personal.availability} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function AvailabilityBadge({ label }: { label: string }) {
  const ring = `${label} • ${label} • `.toUpperCase();
  return (
    <div
      className="absolute top-[42%] right-0 hidden size-28 sm:block xl:size-32"
      role="img"
      aria-label={label}
    >
      <svg viewBox="0 0 120 120" className="size-full" aria-hidden="true">
        <circle
          cx="60"
          cy="60"
          r="59"
          className="fill-background stroke-terracotta"
          strokeWidth="1"
        />
        <g className="animate-slow-spin">
          <path id="badge-ring" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" fill="none" />
          <text className="fill-foreground font-mono text-[8.2px] tracking-[0.16em]">
            <textPath href="#badge-ring" textLength="286">
              {ring}
            </textPath>
          </text>
        </g>
        <path
          d="M60 46v28M46 60h28M50.1 50.1l19.8 19.8M69.9 50.1 50.1 69.9"
          className="stroke-terracotta"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function SectionHeading({
  top,
  bottom,
  children,
}: {
  top: string;
  bottom: string;
  children?: ReactNode;
}) {
  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:items-end md:gap-10">
      <h2 className="heading-zoom font-serif text-4xl leading-[1.02] uppercase sm:text-5xl">
        <span className="block">{top}</span>
        <span className="block text-terracotta-ink">{bottom}</span>
      </h2>
      {children && (
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground md:pb-1.5">
          {children}
        </p>
      )}
    </div>
  );
}

const TILE_STYLES = [
  "bg-primary text-primary-foreground",
  "bg-tile-tan text-foreground",
  "bg-card text-card-foreground border",
  "bg-terracotta text-background dark:text-foreground",
] as const;

export function ProjectCover({ project, index }: { project: Project; index: number }) {
  const cover = safeHref(project.coverUrl);
  if (cover) {
    return (
      <img
        src={cover}
        alt={`Cover image for ${project.title}`}
        loading="lazy"
        className="aspect-square w-full object-cover"
      />
    );
  }
  return (
    <div
      className={`flex aspect-square w-full flex-col justify-between p-5 ${TILE_STYLES[index % TILE_STYLES.length] ?? ""}`}
    >
      <span className="label-mono opacity-80">{project.category}</span>
      <span className="font-serif text-3xl leading-[1.05] uppercase xl:text-4xl">
        {project.title || "Untitled project"}
      </span>
    </div>
  );
}

function Work({ content, onOpenProject }: Pick<Props, "content" | "onOpenProject">) {
  const { projects } = content;
  const groups = CATEGORIES.map((category) => ({
    category,
    items: projects.filter((project) => project.category === category),
  }));
  const [chosen, setChosen] = useState<Category | null>(null);
  const active =
    groups.find((group) => group.category === chosen) ??
    groups.find((group) => group.items.length > 0) ??
    groups[0];
  const shown = active?.items ?? [];

  return (
    <section id="work" className="shell py-16 sm:py-20">
      <div data-reveal="">
        <SectionHeading top="Featured" bottom="Projects" />
      </div>

      <div
        role="tablist"
        aria-label="Project type"
        data-reveal=""
        className="mt-10 flex flex-wrap gap-x-8 gap-y-1 border-b"
      >
        {groups.map((group) => {
          const selected = group.category === active?.category;
          return (
            <button
              key={group.category}
              type="button"
              role="tab"
              id={`tab-${group.category}`}
              aria-selected={selected}
              aria-controls="work-panel"
              onClick={() => setChosen(group.category)}
              className={`label-mono relative -mb-px flex items-center gap-2 border-b-2 py-3 text-[0.75rem] transition-colors ${selected ? "border-terracotta text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              {CATEGORY_TABS[group.category]}
              <span className={selected ? "text-terracotta-ink" : ""}>
                {String(group.items.length).padStart(2, "0")}
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="work-panel"
        role="tabpanel"
        aria-labelledby={`tab-${active?.category ?? ""}`}
        key={active?.category}
        className="animate-rise"
      >
        {shown.length === 0 ? (
          <p className="mt-10 border border-dashed p-10 text-center text-sm text-muted-foreground">
            {projects.length === 0
              ? "Projects are on their way. Check back soon."
              : `No ${CATEGORY_TABS[active?.category ?? "Case Study"].toLowerCase()} here yet.`}
          </p>
        ) : (
          <ul
            className={`mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 ${shown.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
          >
            {shown.map((project, index) => {
              const body = (
                <>
                  <div className="overflow-hidden">
                    <div className="transition-transform duration-500 group-hover:scale-[1.03]">
                      <ProjectCover project={project} index={index} />
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4">
                    <span className="font-serif text-4xl leading-none text-terracotta-ink">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-semibold decoration-terracotta underline-offset-4 group-hover:underline">
                        {project.title || "Untitled project"}
                      </h3>
                      <p className="label-mono mt-1 text-muted-foreground">
                        {project.category}
                        {project.date ? ` · ${project.date}` : ""}
                        {project.sample ? " · Sample" : ""}
                      </p>
                    </div>
                  </div>
                  {project.description && (
                    <p className="mt-3 text-sm leading-relaxed text-foreground/80">
                      {project.description}
                    </p>
                  )}
                  {(project.role || project.tools) && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {[project.role, project.tools].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </>
              );
              const prototype = safeHref(project.prototypeUrl);
              const deck = safeHref(project.deckUrl);
              return (
                <li
                  key={project.id}
                  className="flex flex-col"
                  data-reveal=""
                  style={{ transitionDelay: `${index * 80}ms` }}
                >
                  {onOpenProject ? (
                    <button
                      type="button"
                      className="group block text-left"
                      onClick={() => onOpenProject(project)}
                    >
                      {body}
                    </button>
                  ) : (
                    <Link to="/work/$slug" params={{ slug: project.slug }} className="group block">
                      {body}
                    </Link>
                  )}
                  {(deck || prototype) && (
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                      {deck && (
                        <DocumentPopup
                          href={deck}
                          title={`${project.title || "Project"} — Deck`}
                          className="label-mono inline-flex items-center gap-1.5 hover:text-terracotta-ink"
                        >
                          <FileText className="size-3.5" /> Deck (PDF)
                        </DocumentPopup>
                      )}
                      {prototype && (
                        <a
                          href={prototype}
                          target="_blank"
                          rel="noreferrer"
                          className="label-mono inline-flex items-center gap-1.5 hover:text-terracotta-ink"
                        >
                          <ArrowUpRight className="size-3.5" /> Try it
                        </a>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

function Experience({ content }: { content: SiteContent }) {
  const { experience } = content;
  return (
    <section id="experience" className="shell">
      <div className="border-t py-16 sm:py-20">
        <div data-reveal="">
          <SectionHeading top="Professional" bottom="Experience" />
        </div>
        {experience.length === 0 ? (
          <p className="mt-10 border border-dashed p-10 text-center text-sm text-muted-foreground">
            Experience details will be added here soon.
          </p>
        ) : (
          <ol className="mt-10">
            {experience.map((entry) => (
              <li
                key={entry.id}
                data-reveal=""
                className="grid gap-2 border-t py-7 first:border-t-0 first:pt-0 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10"
              >
                <p className="label-mono pt-1 text-muted-foreground">{entry.dates}</p>
                <div>
                  <h3 className="text-xl font-semibold">{entry.role || "Role"}</h3>
                  {entry.organization && (
                    <p className="mt-0.5 font-serif text-xl text-terracotta-ink italic">
                      {entry.organization}
                    </p>
                  )}
                  {entry.description && (
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed whitespace-pre-line text-foreground/80">
                      {entry.description}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

function About({ content }: { content: SiteContent }) {
  const { sections, philosophy, about } = content;
  const skills = visibleSkills(content);
  const showSkills = sections.skills && skills.length > 0;
  const showPhilosophy = sections.philosophy && Boolean(philosophy);
  const columns = [showSkills, showPhilosophy, sections.about].filter(Boolean).length;
  const grid =
    columns === 3
      ? "lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,4fr)]"
      : columns === 2
        ? "lg:grid-cols-2"
        : "";

  return (
    <section id="about" className="shell">
      <div className={`grid gap-12 border-t py-16 sm:py-20 lg:gap-0 ${grid}`}>
        {showSkills && (
          <div className="lg:pr-10" data-reveal="">
            <h2 className="heading-zoom font-serif text-4xl leading-[1.02] uppercase sm:text-5xl">
              <span className="block">Skills &amp;</span>
              <span className="block text-terracotta-ink">Expertise</span>
            </h2>
            <ul className="mt-8">
              {skills.map((skill, index) => (
                <li
                  key={`${skill}-${index}`}
                  className="group label-mono grid cursor-default grid-cols-[auto_minmax(0,1fr)] items-center gap-4 border-b py-3 transition-colors duration-300 first:border-t hover:border-b-terracotta hover:bg-foreground/5"
                >
                  <span className="text-terracotta-ink transition-transform duration-300 motion-safe:group-hover:translate-x-2">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="transition-[translate,color] duration-300 group-hover:text-terracotta-ink motion-safe:group-hover:translate-x-3">
                    {skill}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showPhilosophy && (
          <figure
            data-reveal=""
            style={{ transitionDelay: "120ms" }}
            className={`${showSkills ? "lg:border-l lg:pl-10" : ""} lg:pr-10`}
          >
            <span
              aria-hidden="true"
              className="block h-14 font-serif text-8xl leading-none text-terracotta"
            >
              “
            </span>
            <blockquote className="mt-2 font-serif text-3xl leading-snug sm:text-4xl">
              {philosophy}
            </blockquote>
            <figcaption className="label-mono mt-6 text-muted-foreground">
              Product philosophy
            </figcaption>
          </figure>
        )}

        {sections.about && (
          <div
            data-reveal=""
            style={{ transitionDelay: "240ms" }}
            className={columns > 1 ? "lg:border-l lg:pl-10" : "max-w-2xl"}
          >
            <h2 className="label-mono text-terracotta-ink">About</h2>
            {about.body ? (
              <p className="mt-5 text-base leading-relaxed whitespace-pre-line text-foreground/85">
                {about.body}
              </p>
            ) : (
              <p className="mt-5 text-sm text-muted-foreground">More about me soon.</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export function contactLinks(content: SiteContent) {
  const { email, phone, linkedin, github } = content.contact;
  const mail = email.trim();
  return [
    {
      label: "Email",
      text: mail,
      href: mail ? safeHref(mail.startsWith("mailto:") ? mail : `mailto:${mail}`) : "",
      icon: Mail,
    },
    { label: "Phone", text: phone.trim(), href: telHref(phone), icon: Phone },
    { label: "LinkedIn", text: linkedin.trim(), href: safeHref(linkedin), icon: Linkedin },
    { label: "GitHub", text: github.trim(), href: safeHref(github), icon: Github },
  ].filter((link) => link.href);
}

/** Web links open in a new tab; mail and phone links hand over to the visitor's own apps. */
const linkTarget = (href: string) =>
  /^https?:/i.test(href) ? { target: "_blank", rel: "noreferrer" } : {};

function Contact({ content, preview }: { content: SiteContent; preview: boolean }) {
  const links = contactLinks(content);
  return (
    <section id="contact" className="shell">
      <div className="grid gap-10 border-t py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div data-reveal="">
          <h2 className="heading-zoom font-serif text-4xl leading-[1.02] uppercase sm:text-5xl">
            <span className="block">Let’s start a</span>
            <span className="block text-terracotta-ink">Conversation</span>
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {content.contact.note ||
              "Open to product roles and to conversations about problems worth solving."}
          </p>
          {links.length > 0 && (
            <ul className="mt-8">
              {links.map(({ label, text, href, icon: Icon }) => (
                <li key={label} className="border-b first:border-t">
                  <a
                    href={href}
                    {...linkTarget(href)}
                    className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-4 transition-colors hover:text-terracotta-ink"
                  >
                    <Icon className="size-4 text-terracotta-ink" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="label-mono block text-muted-foreground">{label}</span>
                      <span className="block truncate text-lg">
                        {text.replace(/^(mailto:|https?:\/\/(www\.)?)/i, "")}
                      </span>
                    </span>
                    <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div data-reveal="" style={{ transitionDelay: "120ms" }}>
          <ContactForm preview={preview} />
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ content }: { content: SiteContent }) {
  const links = contactLinks(content);
  return (
    <footer className="border-t">
      <div className="shell flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <Starburst className="size-4" />
          <span className="font-mono text-sm font-medium tracking-[0.12em] whitespace-pre">
            {content.personal.monogram}
          </span>
        </div>
        {content.footer.closing && (
          <p className="font-serif text-lg italic">{content.footer.closing}</p>
        )}
        {links.length > 0 && (
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  {...linkTarget(link.href)}
                  className="label-mono hover:text-terracotta-ink"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  );
}
