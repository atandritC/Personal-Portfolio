import { supabase } from "@/integrations/supabase/client";

import { parseContent, type SiteContent } from "./content";

/** Reads the published version as an anonymous visitor (row-level security applies). */
export async function fetchPublishedContent(): Promise<SiteContent> {
  const { data, error } = await supabase
    .from("site_content")
    .select("content")
    .eq("id", "published")
    .maybeSingle();
  if (error) {
    console.error("[content] failed to read published content", error.message);
    throw new Error("The site content could not be loaded.");
  }
  return parseContent(data?.content);
}
