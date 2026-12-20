import { z } from "zod";

/** What a visitor may send through the contact form. `company` is a hidden trap for bots. */
export const contactMessageSchema = z.object({
  name: z.string().trim().min(1, "Please add your name.").max(100, "That name is too long."),
  email: z
    .string()
    .trim()
    .max(255, "That email is too long.")
    .pipe(z.email("Please enter a valid email address.")),
  message: z
    .string()
    .trim()
    .min(1, "Please write a message.")
    .max(2000, "Please keep your message under 2,000 characters."),
  company: z.string().max(200).optional(),
});

export type ContactMessage = z.infer<typeof contactMessageSchema>;
