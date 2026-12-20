import { describe, expect, it } from "vitest";

import { contactMessageSchema } from "@/lib/contact";

describe("contact form rules", () => {
  const valid = { name: "Asha", email: "asha@example.com", message: "Hello there" };

  it("accepts a name, a real email address and a message", () => {
    expect(contactMessageSchema.safeParse(valid).success).toBe(true);
  });

  it("refuses an empty message, a bad email and an over-long message", () => {
    expect(contactMessageSchema.safeParse({ ...valid, message: "   " }).success).toBe(false);
    expect(contactMessageSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    expect(contactMessageSchema.safeParse({ ...valid, message: "x".repeat(2001) }).success).toBe(
      false,
    );
  });
});
