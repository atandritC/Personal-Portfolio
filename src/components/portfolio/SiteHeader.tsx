import { Link } from "@tanstack/react-router";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useState } from "react";

import type { SiteContent } from "@/lib/content";
import { toggleTheme } from "@/lib/theme";

export function Starburst({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`text-terracotta ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1" />
    </svg>
  );
}

export function navItems(content: SiteContent) {
  const { sections } = content;
  return [
    { id: "work", label: "Work", show: sections.work },
    { id: "experience", label: "Experience", show: sections.experience },
    { id: "about", label: "About", show: sections.about || sections.skills || sections.philosophy },
    { id: "contact", label: "Contact", show: sections.contact },
  ].filter((item) => item.show);
}

type Props = { content: SiteContent; preview?: boolean };

export function SiteHeader({ content, preview = false }: Props) {
  const [open, setOpen] = useState(false);
  const items = navItems(content);
  const linkClass = "label-mono text-foreground/80 transition-colors hover:text-terracotta-ink";

  const navLink = (item: { id: string; label: string }) =>
    preview ? (
      <a key={item.id} href={`#${item.id}`} className={linkClass} onClick={() => setOpen(false)}>
        {item.label}
      </a>
    ) : (
      <Link
        key={item.id}
        to="/"
        hash={item.id}
        className={linkClass}
        onClick={() => setOpen(false)}
      >
        {item.label}
      </Link>
    );

  const monogram = (
    <span className="flex items-center gap-2.5">
      <Starburst className="size-4" />
      <span className="font-mono text-sm font-medium tracking-[0.12em] whitespace-pre">
        {content.personal.monogram}
      </span>
    </span>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-sm">
      <div className="shell grid h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">
        {preview ? (
          <a href="#top" aria-label="Back to top">
            {monogram}
          </a>
        ) : (
          <Link to="/" aria-label={`${content.personal.monogram} — home`}>
            {monogram}
          </Link>
        )}

        <nav aria-label="Main" className="hidden justify-center gap-8 md:flex">
          {items.map(navLink)}
        </nav>
        <span className="md:hidden" />

        <div className="flex items-center gap-3 sm:gap-5">
          {content.personal.showAvailability && content.personal.availability && (
            <span className="label-mono hidden items-center gap-2 text-foreground/80 lg:flex">
              <span className="size-1.5 rounded-full bg-terracotta" aria-hidden="true" />
              {content.personal.availability}
            </span>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Switch between light and dark theme"
            className="grid size-8 place-items-center rounded-full border transition-colors hover:border-terracotta hover:text-terracotta-ink"
          >
            <Sun className="hidden size-4 dark:block" />
            <Moon className="size-4 dark:hidden" />
          </button>
          {!preview && (
            <Link to="/edit" className={`${linkClass} hidden sm:inline`}>
              Edit site
            </Link>
          )}
          <button
            type="button"
            className="grid size-8 place-items-center rounded-full border md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Main" className="border-t md:hidden">
          <div className="shell flex flex-col gap-5 py-6">
            {items.map(navLink)}
            {!preview && (
              <Link to="/edit" className={linkClass} onClick={() => setOpen(false)}>
                Edit site
              </Link>
            )}
            {content.personal.showAvailability && content.personal.availability && (
              <span className="label-mono flex items-center gap-2 text-muted-foreground">
                <span className="size-1.5 rounded-full bg-terracotta" aria-hidden="true" />
                {content.personal.availability}
              </span>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
