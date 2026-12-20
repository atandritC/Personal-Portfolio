import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { HomeView } from "@/components/portfolio/HomeView";
import { fullName } from "@/lib/content";
import { publishedContentQuery } from "@/lib/content.functions";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publishedContentQuery),
  head: ({ loaderData }) => {
    const name = loaderData ? fullName(loaderData) : "Atandrit Chatterjee";
    const title = `${name} — Product portfolio`;
    const description =
      loaderData?.personal.positioning || "Engineer by experience. Product thinker by curiosity.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(publishedContentQuery);
  return <HomeView content={data} />;
}
