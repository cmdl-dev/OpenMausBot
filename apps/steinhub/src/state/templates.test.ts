import { templatePreview } from "@/state/templates";

test("a team template names its bots", () => {
  expect(templatePreview({ format: "openmaus.team", version: 2, team: { name: "SEO growth", description: "Ranks pages.", members: [{ name: "Scout", title: "Research" }, { name: "Quill" }] } })).toEqual({
    name: "SEO growth",
    description: "Ranks pages.",
    bots: [
      { name: "Scout", title: "Research" },
      { name: "Quill", title: "" },
    ],
  });
});

test("a package template names its agents", () => {
  expect(templatePreview({ format: "openmaus.package", version: 1, package: { name: "Inbox zero", tagline: "Clears mail.", agents: [{ key: "a", name: "Sorter", title: "Triage" }] } })).toEqual({
    name: "Inbox zero",
    description: "Clears mail.",
    bots: [{ name: "Sorter", title: "Triage" }],
  });
});

test("anything else has no preview", () => {
  expect(templatePreview({ format: "openmaus.backup" })).toBeNull();
  expect(templatePreview({ format: "openmaus.team", team: { members: [] } })).toBeNull();
});
