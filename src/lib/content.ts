import { z } from "zod";

import portraitAsset from "@/assets/atandrit-portrait.webp.asset.json";

export const CATEGORIES = ["Case Study", "Teardown", "Build / MVP"] as const;
export type Category = (typeof CATEGORIES)[number];

const text = z.string().catch("");
const flag = (fallback: boolean) => z.boolean().catch(fallback);

/** A group of fields that still parses when the whole group is missing. */
const section = <T extends z.ZodRawShape>(shape: T) =>
  z.preprocess((value) => value ?? {}, z.object(shape));

const projectSchema = z.object({
  id: text,
  slug: text,
  title: text,
  category: z.enum(CATEGORIES).catch("Case Study"),
  description: text,
  date: text,
  role: text,
  tools: text,
  coverUrl: text,
  deckUrl: text,
  prototypeUrl: text,
  overview: text,
  sample: flag(false),
});

const experienceSchema = z.object({
  id: text,
  role: text,
  organization: text,
  dates: text,
  description: text,
});

export const contentSchema = z.object({
  personal: section({
    firstName: text,
    lastName: text,
    monogram: text,
    helloLabel: text,
    positioning: text,
    intro: text,
    availability: text,
    showAvailability: flag(true),
    portraitUrl: text,
    portraitAlt: text,
    resumeUrl: text,
  }),
  sections: section({
    work: flag(true),
    experience: flag(true),
    about: flag(true),
    skills: flag(true),
    philosophy: flag(true),
    contact: flag(true),
  }),
  projects: z.array(projectSchema).catch([]),
  experience: z.array(experienceSchema).catch([]),
  about: section({ body: text }),
  skills: z.array(z.string()).catch([]),
  philosophy: text,
  contact: section({ email: text, linkedin: text, github: text, note: text }),
  footer: section({ closing: text }),
});

export type SiteContent = z.infer<typeof contentSchema>;
export type Project = SiteContent["projects"][number];
export type ExperienceEntry = SiteContent["experience"][number];

const sampleProject = (
  id: string,
  title: string,
  category: Category,
  description: string,
): Project => ({
  id,
  slug: "",
  title,
  category,
  description,
  date: "",
  role: "",
  tools: "",
  coverUrl: "",
  deckUrl: "",
  prototypeUrl: "",
  overview: "",
  sample: true,
});

/** What the site shows before the owner has published anything. */
export const DEFAULT_CONTENT: SiteContent = withUniqueSlugs({
  personal: {
    firstName: "Atandrit",
    lastName: "Chatterjee",
    monogram: "A . C",
    helloLabel: "Hello, I’m",
    positioning: "Engineer by experience. Product thinker by curiosity.",
    intro:
      "I like getting close to problems, understanding why they exist, and turning that understanding into useful products.",
    availability: "Open to opportunities",
    showAvailability: true,
    portraitUrl: portraitAsset.url,
    portraitAlt: "Portrait of Atandrit Chatterjee, seated with his hands clasped",
    resumeUrl: "",
  },
  sections: {
    work: true,
    experience: true,
    about: true,
    skills: true,
    philosophy: true,
    contact: true,
  },
  projects: [
    sampleProject(
      "sample-case-study",
      "Case study title",
      "Case Study",
      "Sample entry. Replace with a one-line summary of the problem you explored and how you approached it.",
    ),
    sampleProject(
      "sample-teardown",
      "Product teardown title",
      "Teardown",
      "Sample entry. Replace with the product you took apart and the question you were trying to answer.",
    ),
    sampleProject(
      "sample-build",
      "Build or MVP title",
      "Build / MVP",
      "Sample entry. Replace with what you built, who it is for, and a link to try it.",
    ),
  ],
  experience: [],
  about: {
    body: "My background is in engineering, and I’m moving toward product management. I’m most interested in the questions that come before the build: who something is for, what problem it solves, and why that problem matters.",
  },
  skills: [
    "Product discovery",
    "User research",
    "Problem framing",
    "Product strategy",
    "Prioritization",
    "Metrics and analytics",
    "Product execution",
    "Prototyping and MVP development",
  ],
  philosophy:
    "Good products begin with understanding the problem, the people experiencing it, and the context around it.",
  contact: { email: "", linkedin: "", github: "", note: "" },
  footer: { closing: "Thanks for stopping by." },
});

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Every project gets a web address made from its title; duplicates get -2, -3… */
export function withUniqueSlugs(content: SiteContent): SiteContent {
  const used = new Set<string>();
  const projects = content.projects.map((project) => {
    const base = slugify(project.title) || "project";
    let slug = base;
    for (let n = 2; used.has(slug); n += 1) slug = `${base}-${n}`;
    used.add(slug);
    return { ...project, slug };
  });
  return { ...content, projects };
}

/** Skills as visitors see them: trimmed, with empty lines left out. */
export function visibleSkills(content: SiteContent): string[] {
  return content.skills.map((skill) => skill.trim()).filter(Boolean);
}

/** Turns whatever is stored into complete, safe content; falls back to the defaults. */
export function parseContent(raw: unknown): SiteContent {
  if (raw === null || raw === undefined) return DEFAULT_CONTENT;
  const result = contentSchema.safeParse(raw);
  return result.success ? withUniqueSlugs(result.data) : DEFAULT_CONTENT;
}

/**
 * Only web, mail and same-site links are allowed as link targets. A bare domain gets https://;
 * anything else (such as javascript:) becomes empty, and callers then show no link.
 */
export function safeHref(value: string): string {
  const url = value.trim();
  if (!url) return "";
  if (/^(https?:\/\/|mailto:)/i.test(url)) return url;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(url)) return `https://${url}`;
  return "";
}

export const FILES_PREFIX = "/api/public/files/";

export function uploadedFileUrl(path: string): string {
  return `${FILES_PREFIX}${path}`;
}

/** A link that saves the file instead of opening it, for files stored with the site. */
export function downloadHref(url: string): string {
  const href = safeHref(url);
  return href.startsWith(FILES_PREFIX) ? `${href}?download=1` : href;
}

export function fullName(content: SiteContent): string {
  return [content.personal.firstName, content.personal.lastName].filter(Boolean).join(" ");
}
