import { describe, expect, it } from "vitest";

import { move } from "@/components/editor/Editor";
import { MAX_UPLOAD_BYTES, uploadProblem } from "@/components/editor/fields";

describe("editor rules", () => {
  it("reorders projects one step at a time and stops at the ends", () => {
    expect(move(["a", "b", "c"], 2, -1)).toEqual(["a", "c", "b"]);
    expect(move(["a", "b", "c"], 0, 1)).toEqual(["b", "a", "c"]);
    expect(move(["a", "b", "c"], 0, -1)).toEqual(["a", "b", "c"]);
    expect(move(["a", "b", "c"], 2, 1)).toEqual(["a", "b", "c"]);
  });

  it("only accepts a PDF as a deck, up to 50 MB", () => {
    expect(uploadProblem({ type: "application/pdf", size: 1000 }, "pdf")).toBeNull();
    expect(uploadProblem({ type: "image/png", size: 1000 }, "pdf")).toBe(
      "Please choose a PDF file.",
    );
    expect(uploadProblem({ type: "application/pdf", size: MAX_UPLOAD_BYTES + 1 }, "pdf")).toBe(
      "That file is larger than 50 MB.",
    );
    expect(uploadProblem({ type: "image/svg+xml", size: 10 }, "image")).not.toBeNull();
  });
});
