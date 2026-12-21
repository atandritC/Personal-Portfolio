import { Download } from "lucide-react";
import type { ReactNode } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { downloadHref, opensInPopup } from "@/lib/content";

type Props = {
  /** A link already passed through safeHref. */
  href: string;
  title: string;
  className?: string;
  children: ReactNode;
};

/**
 * Opens a PDF over the page with a download button. Files stored with the site open in the
 * pop-up; a link to another website cannot be embedded reliably, so it opens in a new tab.
 */
export function DocumentPopup({ href, title, className, children }: Props) {
  if (!opensInPopup(href)) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className={className}>
          {children}
        </button>
      </DialogTrigger>
      <DialogContent className="flex h-[92dvh] w-[calc(100vw-1.5rem)] max-w-5xl flex-col gap-0 p-0 sm:rounded-none">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b py-3 pr-14 pl-4 sm:pl-6">
          <div className="min-w-0">
            <DialogTitle className="truncate font-serif text-xl font-normal tracking-normal">
              {title}
            </DialogTitle>
            <DialogDescription className="sr-only">
              A PDF shown over the page. Use the download button to save it.
            </DialogDescription>
          </div>
          <a
            href={downloadHref(href)}
            download
            className="label-mono inline-flex h-9 shrink-0 items-center gap-2 bg-primary px-4 text-primary-foreground transition-colors hover:bg-terracotta-ink"
          >
            <Download className="size-3.5" /> Download
          </a>
        </div>
        <iframe src={href} title={title} className="min-h-0 w-full flex-1 bg-card" />
      </DialogContent>
    </Dialog>
  );
}
