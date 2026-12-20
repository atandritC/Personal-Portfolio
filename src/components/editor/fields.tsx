import { ExternalLink, Loader2, Trash2, Upload } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { safeHref, uploadedFileUrl } from "@/lib/content";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children(id)}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

type TextProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
  rows?: number;
  type?: string;
};

export function TextField({ label, value, onChange, hint, placeholder, type }: TextProps) {
  return (
    <Field label={label} {...(hint ? { hint } : {})}>
      {(id) => (
        <Input
          id={id}
          type={type ?? "text"}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}

export function LongTextField({ label, value, onChange, hint, placeholder, rows = 4 }: TextProps) {
  return (
    <Field label={label} {...(hint ? { hint } : {})}>
      {(id) => (
        <Textarea
          id={id}
          rows={rows}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

/** Checks a file before upload; returns the message to show, or null when it is fine. */
export function uploadProblem(file: { type: string; size: number }, kind: "pdf" | "image") {
  if (kind === "pdf" && file.type !== "application/pdf") return "Please choose a PDF file.";
  if (kind === "image" && !IMAGE_TYPES.includes(file.type)) {
    return "Please choose a PNG, JPG or WebP image.";
  }
  if (file.size > MAX_UPLOAD_BYTES) return "That file is larger than 50 MB.";
  return null;
}

type FileProps = {
  label: string;
  kind: "pdf" | "image";
  value: string;
  onChange: (url: string) => void;
  hint?: string;
};

export function FileField({ label, kind, value, onChange, hint }: FileProps) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const current = safeHref(value);

  const upload = async (file: File) => {
    const problem = uploadProblem(file, kind);
    if (problem) {
      toast.error(problem);
      return;
    }
    setBusy(true);
    const name = file.name.replace(/[^A-Za-z0-9._-]+/g, "-").slice(-80) || "file";
    const path = `uploads/${crypto.randomUUID()}-${name}`;
    const { error } = await supabase.storage
      .from("portfolio")
      .upload(path, file, { contentType: file.type });
    setBusy(false);
    if (error) {
      toast.error("The upload didn’t go through. Please try again.");
      return;
    }
    onChange(uploadedFileUrl(path));
    toast.success(`${file.name} uploaded. It goes live when you publish.`);
  };

  return (
    <Field label={label} {...(hint ? { hint } : {})}>
      {(id) => (
        <div className="flex flex-wrap items-center gap-2">
          <input
            id={id}
            ref={input}
            type="file"
            className="sr-only"
            accept={kind === "pdf" ? "application/pdf" : IMAGE_TYPES.join(",")}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void upload(file);
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            {busy ? <Loader2 className="animate-spin" /> : <Upload />}
            {busy
              ? "Uploading…"
              : current
                ? "Replace file"
                : kind === "pdf"
                  ? "Upload PDF"
                  : "Upload image"}
          </Button>
          {current ? (
            <>
              <a
                href={current}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm underline underline-offset-4"
              >
                View current file <ExternalLink className="size-3" />
              </a>
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
                <Trash2 /> Remove
              </Button>
            </>
          ) : (
            <span className="text-sm text-muted-foreground">No file yet</span>
          )}
        </div>
      )}
    </Field>
  );
}
