import { notifyOwner } from "@lovable.dev/email-js";

import type { ContactMessage } from "./contact";

/** Stores a contact form message, then emails the project's owner about it. */
export async function saveContactMessage(data: ContactMessage): Promise<{ ok: boolean }> {
  const { name, email, message, company } = data;
  const id = crypto.randomUUID();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("contact_messages")
    .insert({ id, name, email, message });
  if (error) {
    console.error("[contact] could not store message", error.message);
    return { ok: false };
  }
  if (company) return { ok: true }; // filled the hidden field: a bot. Stored, not emailed.

  const result = await notifyOwner(
    {
      subject: "New message from your portfolio",
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      replyTo: email,
    },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `contact-${id}` },
  );
  console.log("owner notification", JSON.stringify(result));
  return { ok: true };
}
