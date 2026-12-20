import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

type Message = { id: string; name: string; email: string; message: string; created_at: string };

/** Messages sent through the contact form, newest first. Only the owner can read them. */
export function Messages() {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    void supabase
      .from("contact_messages")
      .select("id, name, email, message, created_at")
      .order("created_at", { ascending: false })
      .limit(200)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setFailed(true);
        else setMessages(data);
      });
    return () => {
      active = false;
    };
  }, []);

  if (failed) return <p className="text-sm text-destructive">Messages couldn’t be loaded.</p>;
  if (!messages) {
    return <Loader2 className="size-5 animate-spin text-muted-foreground" aria-label="Loading" />;
  }
  if (messages.length === 0) {
    return (
      <p className="border border-dashed p-8 text-center text-sm text-muted-foreground">
        No messages yet. Anything sent through the contact form shows up here.
      </p>
    );
  }
  return (
    <ul className="grid gap-4">
      {messages.map((item) => (
        <li key={item.id} className="border bg-card p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="font-semibold">{item.name}</p>
            <p className="label-mono text-muted-foreground">
              {new Date(item.created_at).toLocaleString()}
            </p>
          </div>
          <a
            href={`mailto:${item.email}`}
            className="text-sm underline underline-offset-4 hover:text-terracotta-ink"
          >
            {item.email}
          </a>
          <p className="mt-3 text-sm leading-relaxed whitespace-pre-line">{item.message}</p>
        </li>
      ))}
    </ul>
  );
}
