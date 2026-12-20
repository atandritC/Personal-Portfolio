import { createFileRoute } from "@tanstack/react-router";

// Serves the decks, résumé and images the owner uploaded for the public portfolio.
// Storage is private, so this route is the only way a visitor reaches a file; it only
// serves PDFs and plain images from the uploads folder.
const ALLOWED_TYPES = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]);

export const Route = createFileRoute("/api/public/files/$")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const path = params._splat ?? "";
        if (!/^uploads\/[A-Za-z0-9._-]{1,160}$/.test(path) || path.includes("..")) {
          return new Response("Not found", { status: 404 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage
          .from("portfolio")
          .createSignedUrl(path, 60);
        if (error || !data?.signedUrl) return new Response("Not found", { status: 404 });

        const range = request.headers.get("range");
        const upstream = await fetch(data.signedUrl, range ? { headers: { range } } : {});
        if (!upstream.ok || !upstream.body) return new Response("Not found", { status: 404 });

        const type = (upstream.headers.get("content-type") ?? "").split(";")[0]?.trim() ?? "";
        if (!ALLOWED_TYPES.has(type)) return new Response("Unsupported file", { status: 415 });

        const fileName = path.replace(/^uploads\/[0-9a-f-]{36}-/, "").replace(/^uploads\//, "");
        const download = new URL(request.url).searchParams.get("download") === "1";
        const headers = new Headers({
          "content-type": type,
          "content-disposition": `${download ? "attachment" : "inline"}; filename="${fileName}"`,
          "cache-control": "public, max-age=300",
          "x-content-type-options": "nosniff",
          "accept-ranges": "bytes",
        });
        for (const name of ["content-length", "content-range"]) {
          const value = upstream.headers.get(name);
          if (value) headers.set(name, value);
        }
        return new Response(upstream.body, { status: upstream.status, headers });
      },
    },
  },
});
