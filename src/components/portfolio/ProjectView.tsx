import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Download, FileText } from "lucide-react";

import {
  downloadHref,
  opensInPopup,
  safeHref,
  type Project,
  type SiteContent,
} from "@/lib/content";

import { DocumentPopup } from "./DocumentPopup";
import { ProjectCover, SiteFooter } from "./HomeView";
import { SiteHeader } from "./SiteHeader";

type Props = {
  content: SiteContent;
  project: Project;
  preview?: boolean;
  onBack?: () => void;
};

export function ProjectView({ content, project, preview = false, onBack }: Props) {
  const deck = safeHref(project.deckUrl);
  const prototype = safeHref(project.prototypeUrl);
  const index = content.projects.findIndex((item) => item.id === project.id);
  const facts = [
    { label: "Category", value: project.category },
    { label: "Date", value: project.date },
    { label: "Role", value: project.role },
    { label: "Tools", value: project.tools },
  ].filter((fact) => fact.value);
  const backClass = "label-mono inline-flex items-center gap-2 hover:text-terracotta-ink";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader content={content} preview={preview} />
      <main className="shell py-10 sm:py-14">
        {onBack ? (
          <button type="button" onClick={onBack} className={backClass}>
            <ArrowLeft className="size-3.5" /> All projects
          </button>
        ) : (
          <Link to="/" hash="work" className={backClass}>
            <ArrowLeft className="size-3.5" /> All projects
          </Link>
        )}

        <div className="mt-8 grid gap-10 border-b pb-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <p className="label-mono text-terracotta-ink">
              {project.category}
              {project.sample ? " · Sample entry" : ""}
            </p>
            <h1 className="mt-4 font-serif text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">
              {project.title || "Untitled project"}
            </h1>
            {project.description && (
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/85">
                {project.description}
              </p>
            )}
            {project.sample && (
              <p className="mt-6 max-w-2xl border border-dashed p-4 text-sm text-muted-foreground">
                This is a sample entry that shows how a project page is laid out. It does not
                describe real work.
              </p>
            )}
            {project.overview && (
              <div className="mt-10 max-w-2xl">
                <h2 className="label-mono text-muted-foreground">Overview</h2>
                <p className="mt-4 leading-relaxed whitespace-pre-line">{project.overview}</p>
              </div>
            )}
            {(deck || prototype) && (
              <div className="mt-10 flex flex-wrap gap-4">
                {prototype && (
                  <a
                    href={prototype}
                    target="_blank"
                    rel="noreferrer"
                    className="label-mono inline-flex h-12 items-center gap-3 bg-primary px-6 text-primary-foreground transition-colors hover:bg-terracotta-ink"
                  >
                    Open prototype <ArrowUpRight className="size-4" />
                  </a>
                )}
                {deck && (
                  <a
                    href={downloadHref(project.deckUrl)}
                    download
                    {...(opensInPopup(deck) ? {} : { target: "_blank", rel: "noreferrer" })}
                    className="label-mono inline-flex h-12 items-center gap-3 border border-foreground px-6 transition-colors hover:border-terracotta hover:text-terracotta-ink"
                  >
                    Download deck <Download className="size-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          <aside className="lg:pt-2">
            <ProjectCover project={project} index={Math.max(index, 0)} />
            <dl className="mt-6">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 border-b py-3 first:border-t"
                >
                  <dt className="label-mono pt-0.5 text-muted-foreground">{fact.label}</dt>
                  <dd className="text-sm">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <section className="py-12" aria-labelledby="deck-heading">
          <h2 id="deck-heading" className="font-serif text-3xl uppercase sm:text-4xl">
            The <span className="text-terracotta-ink">deck</span>
          </h2>
          {deck ? (
            <>
              <iframe
                src={deck}
                title={`Presentation deck for ${project.title}`}
                className="mt-6 h-[70vh] min-h-[28rem] w-full border bg-card"
              />
              <p className="mt-3 text-sm text-muted-foreground">
                Deck not showing?{" "}
                <DocumentPopup
                  href={deck}
                  title={`${project.title || "Project"} — Deck`}
                  className="underline underline-offset-4 hover:text-terracotta-ink"
                >
                  Open it in a larger view
                </DocumentPopup>
                .
              </p>
            </>
          ) : (
            <div className="mt-6 flex flex-col items-center gap-3 border border-dashed p-12 text-center">
              <FileText className="size-7 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">
                The deck for this project hasn’t been added yet.
              </p>
            </div>
          )}
        </section>
      </main>
      <SiteFooter content={content} />
    </div>
  );
}
