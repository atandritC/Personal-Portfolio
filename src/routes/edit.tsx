import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

import { Editor } from "@/components/editor/Editor";
import { NotOwner, SignIn } from "@/components/editor/SignIn";
import { useOwner } from "@/hooks/use-owner";

export const Route = createFileRoute("/edit")({
  head: () => ({
    meta: [
      { title: "Edit site — Atandrit Chatterjee" },
      { name: "description", content: "Owner-only editor for this portfolio." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Edit site — Atandrit Chatterjee" },
      { property: "og:description", content: "Owner-only editor for this portfolio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EditPage,
});

function EditPage() {
  const owner = useOwner();
  if (owner.status === "loading") {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" aria-label="Loading" />
      </div>
    );
  }
  if (owner.status === "signed-out") return <SignIn />;
  if (owner.status === "not-owner") return <NotOwner email={owner.email} />;
  return <Editor email={owner.email} />;
}
