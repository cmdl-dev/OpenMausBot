import type { TemplateDocument } from "@/api/client";

export interface TemplatePreview {
  name: string;
  description: string;
  bots: Array<{ name: string; title: string }>;
}

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** The name and bots a template adds, read from either format the library serves ("openmaus.team" or
 * "openmaus.package"); null for anything else. The computer checks the document again when it is added. */
export function templatePreview(document: TemplateDocument): TemplatePreview | null {
  const body = document.format === "openmaus.team" ? record(document.team) : document.format === "openmaus.package" ? record(document.package) : null;
  if (!body) return null;
  const people = document.format === "openmaus.team" ? body.members : body.agents;
  const bots = Array.isArray(people) ? people.flatMap((person) => (text(record(person)?.name) ? [{ name: text(record(person)?.name), title: text(record(person)?.title) }] : [])) : [];
  const name = text(body.name);
  if (!name) return null;
  return { name, description: text(body.description) || text(body.tagline) || text(body.summary), bots };
}
