import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import { fetchPublishedContent } from "./content.server";

export const getPublishedContent = createServerFn({ method: "GET" }).handler(async () =>
  fetchPublishedContent(),
);

export const publishedContentQuery = queryOptions({
  queryKey: ["content", "published"],
  queryFn: () => getPublishedContent(),
});
