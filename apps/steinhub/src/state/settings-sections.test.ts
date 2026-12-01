import { isSettingsPath, searchSettings, settingsSectionAt } from "@/state/settings-sections";

test("a settings search finds the settings inside each section", () => {
  expect(searchSettings("theme").map((match) => [match.section.id, match.label])).toEqual([["appearance", "Theme"]]);
  expect(searchSettings("pair").map((match) => match.label)).toEqual(["Paired computer", "Pair another computer", "Re-pair with QR", "Unpair this phone"]);
});

test("a search that only matches a section's title finds the section", () => {
  expect(searchSettings("security").map((match) => [match.section.id, match.label])).toEqual([["privacy", "Privacy & security"]]);
});

test("an empty search finds nothing, and Notifications and the Vault count as settings", () => {
  expect(searchSettings("  ")).toEqual([]);
  expect(isSettingsPath("/notifications")).toBe(true);
  expect(isSettingsPath("/computers")).toBe(true);
  expect(isSettingsPath("/vault/add")).toBe(true);
  expect(isSettingsPath("/chat/lease")).toBe(false);
});

test("the section a page belongs to", () => {
  expect(settingsSectionAt("/settings", "appearance")).toBe("appearance");
  expect(settingsSectionAt("/automations/weekly-backup", undefined)).toBe("automations");
  expect(settingsSectionAt("/apps", undefined)).toBe("apps");
  expect(settingsSectionAt("/vault/add", undefined)).toBe("privacy");
  expect(settingsSectionAt("/inbox", undefined)).toBeNull();
});
