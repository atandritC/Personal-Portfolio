import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Eye, Loader2, PencilLine, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { HomeView } from "@/components/portfolio/HomeView";
import { ProjectView } from "@/components/portfolio/ProjectView";
import { Starburst } from "@/components/portfolio/SiteHeader";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import {
  CATEGORIES,
  DEFAULT_CONTENT,
  parseContent,
  withUniqueSlugs,
  type Category,
  type ExperienceEntry,
  type Project,
  type SiteContent,
} from "@/lib/content";
import { publishedContentQuery } from "@/lib/content.functions";

import { FileField, LongTextField, TextField } from "./fields";
import { Messages } from "./Messages";

type SaveState = "saved" | "saving" | "unsaved" | "error";

async function store(id: "draft" | "published", content: SiteContent) {
  const { error } = await supabase.from("site_content").upsert({
    id,
    content: content as unknown as { [key: string]: Json },
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}

/** Moves the item at `index` one place up or down; returns the list unchanged at the ends. */
export function move<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (index < 0 || index >= list.length || target < 0 || target >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(index, 1);
  if (item === undefined) return list;
  next.splice(target, 0, item);
  return next;
}

export function Editor({ email }: { email: string }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [published, setPublished] = useState<SiteContent | null>(null);
  const [everPublished, setEverPublished] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [publishing, setPublishing] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [previewProject, setPreviewProject] = useState<string | null>(null);
  const skipSave = useRef(true);

  useEffect(() => {
    let active = true;
    void supabase
      .from("site_content")
      .select("id, content")
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setLoadFailed(true);
          return;
        }
        const live = data.find((row) => row.id === "published");
        const saved = data.find((row) => row.id === "draft");
        setEverPublished(Boolean(live));
        setPublished(parseContent(live?.content));
        setDraft(parseContent(saved?.content ?? live?.content));
      });
    return () => {
      active = false;
    };
  }, []);

  // Keep the draft saved as the owner types, so a refresh never loses work.
  useEffect(() => {
    if (!draft) return;
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    setSaveState("unsaved");
    const timer = setTimeout(() => {
      setSaveState("saving");
      store("draft", draft).then(
        () => setSaveState("saved"),
        () => setSaveState("error"),
      );
    }, 700);
    return () => clearTimeout(timer);
  }, [draft]);

  const hasChanges = useMemo(
    () =>
      Boolean(draft && published) &&
      (!everPublished || JSON.stringify(withUniqueSlugs(draft!)) !== JSON.stringify(published)),
    [draft, published, everPublished],
  );

  if (loadFailed) {
    return (
      <div className="grid min-h-screen place-items-center px-6 text-center">
        <div>
          <p>Your content couldn’t be loaded.</p>
          <Button className="mt-4" onClick={() => window.location.reload()}>
            Try again
          </Button>
        </div>
      </div>
    );
  }
  if (!draft || !published) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" aria-label="Loading" />
      </div>
    );
  }

  const update = (patch: (content: SiteContent) => SiteContent) =>
    setDraft((current) => (current ? withUniqueSlugs(patch(current)) : current));
  const setPersonal = (patch: Partial<SiteContent["personal"]>) =>
    update((c) => ({ ...c, personal: { ...c.personal, ...patch } }));
  const setContact = (patch: Partial<SiteContent["contact"]>) =>
    update((c) => ({ ...c, contact: { ...c.contact, ...patch } }));
  const setProject = (id: string, patch: Partial<Project>) =>
    update((c) => ({
      ...c,
      projects: c.projects.map((p) => (p.id === id ? { ...p, ...patch, sample: false } : p)),
    }));
  const setExperience = (id: string, patch: Partial<ExperienceEntry>) =>
    update((c) => ({
      ...c,
      experience: c.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));

  const publish = async () => {
    setPublishing(true);
    try {
      const next = withUniqueSlugs(draft);
      await store("draft", next);
      await store("published", next);
      setPublished(next);
      setEverPublished(true);
      setSaveState("saved");
      await queryClient.invalidateQueries({ queryKey: publishedContentQuery.queryKey });
      toast.success("Published. Visitors now see this version.");
    } catch {
      toast.error("Publishing didn’t go through. Your draft is still saved — please try again.");
    } finally {
      setPublishing(false);
    }
  };

  const discard = () => {
    if (!window.confirm("Throw away your unpublished changes and go back to the live version?")) {
      return;
    }
    setDraft(everPublished ? published : DEFAULT_CONTENT);
  };

  const status =
    saveState === "saving"
      ? "Saving draft…"
      : saveState === "unsaved"
        ? "Unsaved changes…"
        : saveState === "error"
          ? "Draft couldn’t be saved — check your connection"
          : hasChanges
            ? "Draft saved · not published yet"
            : "Everything is published";

  const bar = (
    <div className="sticky top-0 z-50 border-b bg-card">
      <div className="shell flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
        <div className="flex items-center gap-2.5">
          <Starburst className="size-4" />
          <span className="label-mono">Site editor</span>
        </div>
        <p
          role="status"
          className={`min-w-0 flex-1 text-sm ${saveState === "error" ? "text-destructive" : "text-muted-foreground"}`}
        >
          {status}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setPreviewing((value) => !value);
              setPreviewProject(null);
            }}
          >
            {previewing ? <PencilLine /> : <Eye />}
            {previewing ? "Back to editing" : "Preview"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!hasChanges || !everPublished}
            onClick={discard}
          >
            Discard changes
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!hasChanges || publishing || saveState === "saving"}
            onClick={() => void publish()}
          >
            {publishing && <Loader2 className="animate-spin" />}
            Publish
          </Button>
        </div>
      </div>
    </div>
  );

  if (previewing) {
    const project = draft.projects.find((item) => item.id === previewProject);
    return (
      <>
        {bar}
        <p className="label-mono bg-terracotta px-4 py-2 text-center text-background dark:text-foreground">
          Preview of your draft — visitors don’t see this until you publish
        </p>
        {project ? (
          <ProjectView
            content={draft}
            project={project}
            preview
            onBack={() => setPreviewProject(null)}
          />
        ) : (
          <HomeView
            content={draft}
            preview
            onOpenProject={(item) => {
              setPreviewProject(item.id);
              window.scrollTo({ top: 0 });
            }}
          />
        )}
      </>
    );
  }

  const sectionToggles: { key: keyof SiteContent["sections"]; label: string }[] = [
    { key: "work", label: "Featured projects" },
    { key: "experience", label: "Experience" },
    { key: "about", label: "About" },
    { key: "skills", label: "Skills & expertise" },
    { key: "philosophy", label: "Product philosophy" },
    { key: "contact", label: "Contact" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {bar}
      <div className="shell max-w-4xl py-8">
        <h1 className="font-serif text-4xl">Edit your site</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Changes are saved as a draft automatically. Use <strong>Preview</strong> to see them, then{" "}
          <strong>Publish</strong> to show them to visitors. Signed in as {email || "the owner"} ·{" "}
          <button
            type="button"
            className="underline underline-offset-4"
            onClick={() => void supabase.auth.signOut()}
          >
            Sign out
          </button>{" "}
          ·{" "}
          <Link to="/" className="underline underline-offset-4">
            View live site
          </Link>
        </p>

        <Tabs defaultValue="profile" className="mt-8">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="experience">Experience</TabsTrigger>
            <TabsTrigger value="about">About &amp; skills</TabsTrigger>
            <TabsTrigger value="contact">Contact</TabsTrigger>
            <TabsTrigger value="sections">Show / hide</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="mt-6 grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                label="First name"
                value={draft.personal.firstName}
                onChange={(firstName) => setPersonal({ firstName })}
              />
              <TextField
                label="Last name"
                value={draft.personal.lastName}
                onChange={(lastName) => setPersonal({ lastName })}
              />
              <TextField
                label="Monogram"
                value={draft.personal.monogram}
                onChange={(monogram) => setPersonal({ monogram })}
                hint="Shown top-left and in the footer, exactly as typed."
              />
              <TextField
                label="Greeting label"
                value={draft.personal.helloLabel}
                onChange={(helloLabel) => setPersonal({ helloLabel })}
              />
            </div>
            <TextField
              label="Positioning line"
              value={draft.personal.positioning}
              onChange={(positioning) => setPersonal({ positioning })}
            />
            <LongTextField
              label="Introduction"
              rows={3}
              value={draft.personal.intro}
              onChange={(intro) => setPersonal({ intro })}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                label="Availability text"
                value={draft.personal.availability}
                onChange={(availability) => setPersonal({ availability })}
              />
              <div className="flex items-center gap-3 sm:pt-6">
                <Switch
                  id="show-availability"
                  checked={draft.personal.showAvailability}
                  onCheckedChange={(showAvailability) => setPersonal({ showAvailability })}
                />
                <Label htmlFor="show-availability">Show availability</Label>
              </div>
            </div>
            <FileField
              label="Portrait"
              kind="image"
              value={draft.personal.portraitUrl}
              onChange={(portraitUrl) => setPersonal({ portraitUrl })}
              hint="A photo with a transparent background blends best with the page."
            />
            <TextField
              label="Portrait description"
              value={draft.personal.portraitAlt}
              onChange={(portraitAlt) => setPersonal({ portraitAlt })}
              hint="Read aloud to visitors who can’t see the photo."
            />
            <FileField
              label="Résumé (PDF)"
              kind="pdf"
              value={draft.personal.resumeUrl}
              onChange={(resumeUrl) => setPersonal({ resumeUrl })}
              hint="Until you add one, the homepage says “Résumé coming soon”."
            />
            <TextField
              label="Footer closing line"
              value={draft.footer.closing}
              onChange={(closing) => update((c) => ({ ...c, footer: { closing } }))}
            />
          </TabsContent>

          <TabsContent value="projects" className="mt-6 grid gap-6">
            {draft.projects.length === 0 && (
              <p className="border border-dashed p-8 text-center text-sm text-muted-foreground">
                No projects yet. Add your first one below.
              </p>
            )}
            {draft.projects.map((project, index) => (
              <fieldset key={project.id} className="grid gap-5 border bg-card p-5">
                <legend className="label-mono px-2">
                  Project {String(index + 1).padStart(2, "0")}
                  {project.sample ? " · sample — edit to make it yours" : ""}
                </legend>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={index === 0}
                    aria-label={`Move ${project.title || "project"} up`}
                    onClick={() => update((c) => ({ ...c, projects: move(c.projects, index, -1) }))}
                  >
                    <ArrowUp /> Up
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={index === draft.projects.length - 1}
                    aria-label={`Move ${project.title || "project"} down`}
                    onClick={() => update((c) => ({ ...c, projects: move(c.projects, index, 1) }))}
                  >
                    <ArrowDown /> Down
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={`Remove ${project.title || "project"}`}
                    onClick={() => {
                      if (window.confirm(`Remove “${project.title || "this project"}”?`)) {
                        update((c) => ({
                          ...c,
                          projects: c.projects.filter((p) => p.id !== project.id),
                        }));
                      }
                    }}
                  >
                    <Trash2 /> Remove
                  </Button>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextField
                    label="Title"
                    value={project.title}
                    onChange={(title) => setProject(project.id, { title })}
                  />
                  <div className="grid gap-1.5">
                    <Label htmlFor={`category-${project.id}`}>Category</Label>
                    <Select
                      value={project.category}
                      onValueChange={(category) =>
                        setProject(project.id, { category: category as Category })
                      }
                    >
                      <SelectTrigger id={`category-${project.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <LongTextField
                  label="Short description"
                  rows={2}
                  value={project.description}
                  onChange={(description) => setProject(project.id, { description })}
                />
                <div className="grid gap-5 sm:grid-cols-3">
                  <TextField
                    label="Date (optional)"
                    value={project.date}
                    onChange={(date) => setProject(project.id, { date })}
                  />
                  <TextField
                    label="Your role (optional)"
                    value={project.role}
                    onChange={(role) => setProject(project.id, { role })}
                  />
                  <TextField
                    label="Tools (optional)"
                    value={project.tools}
                    onChange={(tools) => setProject(project.id, { tools })}
                  />
                </div>
                <LongTextField
                  label="Overview for the project page (optional)"
                  rows={4}
                  value={project.overview}
                  onChange={(overview) => setProject(project.id, { overview })}
                  hint="A few lines are enough — the deck does the talking."
                />
                <FileField
                  label="Presentation deck (PDF)"
                  kind="pdf"
                  value={project.deckUrl}
                  onChange={(deckUrl) => setProject(project.id, { deckUrl })}
                />
                <FileField
                  label="Cover image (optional)"
                  kind="image"
                  value={project.coverUrl}
                  onChange={(coverUrl) => setProject(project.id, { coverUrl })}
                />
                <TextField
                  label="Prototype or live product link (optional)"
                  type="url"
                  placeholder="https://"
                  value={project.prototypeUrl}
                  onChange={(prototypeUrl) => setProject(project.id, { prototypeUrl })}
                />
              </fieldset>
            ))}
            <Button
              type="button"
              variant="outline"
              className="justify-self-start"
              onClick={() =>
                update((c) => ({
                  ...c,
                  projects: [
                    ...c.projects,
                    {
                      id: crypto.randomUUID(),
                      slug: "",
                      title: "New project",
                      category: "Case Study",
                      description: "",
                      date: "",
                      role: "",
                      tools: "",
                      coverUrl: "",
                      deckUrl: "",
                      prototypeUrl: "",
                      overview: "",
                      sample: false,
                    },
                  ],
                }))
              }
            >
              <Plus /> Add project
            </Button>
          </TabsContent>

          <TabsContent value="experience" className="mt-6 grid gap-6">
            {draft.experience.length === 0 && (
              <p className="border border-dashed p-8 text-center text-sm text-muted-foreground">
                No experience added yet. Visitors see “Experience details will be added here soon.”
              </p>
            )}
            {draft.experience.map((entry, index) => (
              <fieldset key={entry.id} className="grid gap-5 border bg-card p-5">
                <legend className="label-mono px-2">
                  Entry {String(index + 1).padStart(2, "0")}
                </legend>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={index === 0}
                    onClick={() =>
                      update((c) => ({ ...c, experience: move(c.experience, index, -1) }))
                    }
                  >
                    <ArrowUp /> Up
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={index === draft.experience.length - 1}
                    onClick={() =>
                      update((c) => ({ ...c, experience: move(c.experience, index, 1) }))
                    }
                  >
                    <ArrowDown /> Down
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      update((c) => ({
                        ...c,
                        experience: c.experience.filter((e) => e.id !== entry.id),
                      }))
                    }
                  >
                    <Trash2 /> Remove
                  </Button>
                </div>
                <div className="grid gap-5 sm:grid-cols-3">
                  <TextField
                    label="Role"
                    value={entry.role}
                    onChange={(role) => setExperience(entry.id, { role })}
                  />
                  <TextField
                    label="Organization"
                    value={entry.organization}
                    onChange={(organization) => setExperience(entry.id, { organization })}
                  />
                  <TextField
                    label="Dates"
                    placeholder="e.g. 2023 — Present"
                    value={entry.dates}
                    onChange={(dates) => setExperience(entry.id, { dates })}
                  />
                </div>
                <LongTextField
                  label="Short description"
                  rows={3}
                  value={entry.description}
                  onChange={(description) => setExperience(entry.id, { description })}
                />
              </fieldset>
            ))}
            <Button
              type="button"
              variant="outline"
              className="justify-self-start"
              onClick={() =>
                update((c) => ({
                  ...c,
                  experience: [
                    ...c.experience,
                    {
                      id: crypto.randomUUID(),
                      role: "",
                      organization: "",
                      dates: "",
                      description: "",
                    },
                  ],
                }))
              }
            >
              <Plus /> Add experience
            </Button>
          </TabsContent>

          <TabsContent value="about" className="mt-6 grid gap-5">
            <LongTextField
              label="About"
              rows={6}
              value={draft.about.body}
              onChange={(body) => update((c) => ({ ...c, about: { body } }))}
            />
            <LongTextField
              label="Skills & expertise"
              rows={9}
              value={draft.skills.join("\n")}
              onChange={(value) => update((c) => ({ ...c, skills: value.split("\n") }))}
              hint="One per line. Blank lines are left out when you publish."
            />
            <LongTextField
              label="Product philosophy"
              rows={3}
              value={draft.philosophy}
              onChange={(philosophy) => update((c) => ({ ...c, philosophy }))}
            />
          </TabsContent>

          <TabsContent value="contact" className="mt-6 grid gap-5">
            <p className="text-sm text-muted-foreground">
              Only the links you fill in are shown. Leave a field empty to hide it.
            </p>
            <TextField
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={draft.contact.email}
              onChange={(email) => setContact({ email })}
            />
            <TextField
              label="Phone number"
              type="tel"
              placeholder="+91 …"
              value={draft.contact.phone}
              onChange={(phone) => setContact({ phone })}
            />
            <TextField
              label="LinkedIn link"
              type="url"
              placeholder="https://linkedin.com/in/…"
              value={draft.contact.linkedin}
              onChange={(linkedin) => setContact({ linkedin })}
            />
            <TextField
              label="GitHub link"
              type="url"
              placeholder="https://github.com/…"
              value={draft.contact.github}
              onChange={(github) => setContact({ github })}
            />
            <LongTextField
              label="Contact note (optional)"
              rows={2}
              value={draft.contact.note}
              onChange={(note) => setContact({ note })}
            />
          </TabsContent>

          <TabsContent value="sections" className="mt-6 grid gap-1">
            <p className="mb-3 text-sm text-muted-foreground">
              Switch a section off to hide it from the site and its menu. Nothing is deleted.
            </p>
            {sectionToggles.map(({ key, label }) => (
              <div key={key} className="flex items-center justify-between gap-4 border-b py-3">
                <Label htmlFor={`section-${key}`}>{label}</Label>
                <Switch
                  id={`section-${key}`}
                  checked={draft.sections[key]}
                  onCheckedChange={(value) =>
                    update((c) => ({ ...c, sections: { ...c.sections, [key]: value } }))
                  }
                />
              </div>
            ))}
          </TabsContent>
          <TabsContent value="messages" className="mt-6">
            <Messages />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
