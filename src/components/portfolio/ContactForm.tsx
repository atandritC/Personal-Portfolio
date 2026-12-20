import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactMessageSchema } from "@/lib/contact";
import { sendContactMessage } from "@/lib/contact.functions";

const EMPTY = { name: "", email: "", message: "", company: "" };

export function ContactForm({ preview = false }: { preview?: boolean }) {
  const send = useServerFn(sendContactMessage);
  const [values, setValues] = useState(EMPTY);
  const [problem, setProblem] = useState("");
  const [sent, setSent] = useState(false);

  const mutation = useMutation({
    mutationFn: (data: typeof EMPTY) => send({ data }),
    onSuccess: (result) => {
      if (result.ok) {
        setSent(true);
        setValues(EMPTY);
      } else {
        setProblem("Your message couldn’t be sent. Please try again in a moment.");
      }
    },
    onError: () => setProblem("Your message couldn’t be sent. Please try again in a moment."),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (preview || mutation.isPending) return;
    const parsed = contactMessageSchema.safeParse(values);
    if (!parsed.success) {
      setProblem(parsed.error.issues[0]?.message ?? "Please check the form.");
      return;
    }
    setProblem("");
    mutation.mutate(values);
  };

  const set = (key: keyof typeof EMPTY) => (value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setProblem("");
  };

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-start gap-4 border bg-card p-6 sm:p-8">
        <span className="grid size-10 place-items-center rounded-full bg-terracotta text-background">
          <Check className="size-5" aria-hidden="true" />
        </span>
        <p className="font-serif text-3xl">Message sent.</p>
        <p className="text-sm text-muted-foreground">Thank you for writing.</p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="label-mono border-b border-foreground pb-1 hover:border-terracotta hover:text-terracotta-ink"
        >
          Send another
        </button>
      </div>
    );
  }

  const fieldClass = "rounded-none border-foreground/25 bg-background shadow-none";
  return (
    <form onSubmit={submit} noValidate className="grid gap-5 border bg-card p-6 sm:p-8">
      <p className="label-mono text-terracotta-ink">Write to me</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="contact-name">Your name</Label>
          <Input
            id="contact-name"
            autoComplete="name"
            maxLength={100}
            className={fieldClass}
            value={values.name}
            onChange={(event) => set("name")(event.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="contact-email">Your email</Label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            maxLength={255}
            className={fieldClass}
            value={values.email}
            onChange={(event) => set("email")(event.target.value)}
          />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          rows={5}
          maxLength={2000}
          className={fieldClass}
          value={values.message}
          onChange={(event) => set("message")(event.target.value)}
        />
      </div>
      {/* Hidden from people; bots that fill it are not emailed on. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
          tabIndex={-1}
          autoComplete="off"
          value={values.company}
          onChange={(event) => set("company")(event.target.value)}
        />
      </div>
      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={preview || mutation.isPending}
          className="label-mono group inline-flex h-12 items-center gap-3 bg-primary px-6 text-primary-foreground transition-colors hover:bg-terracotta-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mutation.isPending ? "Sending…" : "Send message"}
          {mutation.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          )}
        </button>
        {preview && (
          <span className="text-xs text-muted-foreground">Sending is off in the preview.</span>
        )}
      </div>
    </form>
  );
}
