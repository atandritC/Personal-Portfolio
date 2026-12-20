import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";

import { ProjectView } from "@/components/portfolio/ProjectView";
import { fullName } from "@/lib/content";
import { publishedContentQuery } from "@/lib/content.functions";

export const Route = createFileRoute("/work/$slug")({
  loader: async ({ context, params }) => {
    const content = await context.queryClient.ensureQueryData(publishedContentQuery);
    const project = content.projects.find((item) => item.slug === params.slug);
    if (!project || !content.sections.work) throw notFound();
    return { title: project.title, description: project.description, name: fullName(content) };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Project not found" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.title || "Project"} — ${loaderData.name}`;
    const description = loaderData.description || `A project by ${loaderData.name}.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProjectPage,
  notFoundComponent: Missing,
  errorComponent: Failed,
});

function ProjectPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(publishedContentQuery);
  const project = data.projects.find((item) => item.slug === slug);
  if (!project) return <Missing />;
  return <ProjectView content={data} project={project} />;
}

function Message({ title, body }: { title: string; body: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-background px-6 text-center">
      <div>
        <h1 className="font-serif text-5xl">{title}</h1>
        <p className="mt-4 text-sm text-muted-foreground">{body}</p>
        <Link
          to="/"
          hash="work"
          className="label-mono mt-8 inline-flex h-12 items-center bg-primary px-6 text-primary-foreground"
        >
          Back to all projects
        </Link>
      </div>
    </div>
  );
}

function Missing() {
  return (
    <Message title="Project not found" body="This project may have been renamed or removed." />
  );
}

function Failed({ error }: ErrorComponentProps) {
  console.error(error);
  return <Message title="This page didn’t load" body="Please try again in a moment." />;
}
