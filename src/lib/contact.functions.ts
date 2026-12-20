import { createServerFn } from "@tanstack/react-start";

import { contactMessageSchema } from "./contact";
import { saveContactMessage } from "./contact.server";

// Public on purpose: any visitor may send a message. Input is validated; nothing is returned
// but whether it was saved.
export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((data) => contactMessageSchema.parse(data))
  .handler(async ({ data }) => saveContactMessage(data));
