import type { Href } from "expo-router";

export type SettingsSectionId = "account" | "pairing" | "computers" | "automations" | "apps" | "notifications" | "appearance" | "bots" | "privacy" | "development";

export type SettingsGroup = "Account" | "Computers" | "Bots" | "SteinHub" | "Development";

export interface SettingsSection {
  id: SettingsSectionId;
  group: SettingsGroup;
  title: string;
  href: Href;
  searchTerms: readonly string[];
}

export const SETTINGS_SECTIONS: readonly SettingsSection[] = [
  { id: "account", group: "Account", title: "Account", href: { pathname: "/settings", params: { section: "account" } }, searchTerms: ["Name", "Email"] },
  {
    id: "privacy",
    group: "Account",
    title: "Privacy & security",
    href: { pathname: "/settings", params: { section: "privacy" } },
    searchTerms: ["Vault", "Passwords", "Keys", "Cards", "Face ID lock", "Touch ID lock", "Passcode"],
  },
  {
    id: "pairing",
    group: "Computers",
    title: "Pairing",
    href: { pathname: "/settings", params: { section: "pairing" } },
    searchTerms: ["Paired computer", "Pair another computer", "Re-pair with QR", "This phone", "Unpair this phone"],
  },
  { id: "computers", group: "Computers", title: "Computers", href: "/computers", searchTerms: ["Computers", "Online", "Asleep", "CPU", "Memory", "Disk", "Desktop host"] },
  { id: "bots", group: "Bots", title: "Bots", href: { pathname: "/settings", params: { section: "bots" } }, searchTerms: ["Default bot"] },
  { id: "automations", group: "Bots", title: "Automations", href: "/automations", searchTerms: ["Automations", "Schedules", "Run history", "Paused", "Failed runs"] },
  { id: "apps", group: "Bots", title: "Apps", href: "/apps", searchTerms: ["Apps", "Connected apps", "Connect an app", "Accounts"] },
  {
    id: "notifications",
    group: "SteinHub",
    title: "Notifications",
    href: "/notifications",
    searchTerms: ["Notifications", "Quiet hours", "When a bot needs you", "Important alerts", "Reminders", "Every finished reply"],
  },
  { id: "appearance", group: "SteinHub", title: "Appearance", href: { pathname: "/settings", params: { section: "appearance" } }, searchTerms: ["Theme", "Dark", "Light", "Text size"] },
  { id: "development", group: "Development", title: "Development", href: { pathname: "/settings", params: { section: "development" } }, searchTerms: ["Demo mode"] },
];

const PAGES: Partial<Record<SettingsSectionId, readonly string[]>> = {
  computers: ["/computers"],
  automations: ["/automations"],
  apps: ["/apps"],
  notifications: ["/notifications"],
  privacy: ["/vault"],
};

export function settingsSectionAt(path: string, sectionParam: string | undefined): SettingsSectionId | null {
  if (path === "/settings") return settingsSection(sectionParam)?.id ?? null;
  const entry = Object.entries(PAGES).find(([, pages]) => pages?.some((page) => path === page || path.startsWith(`${page}/`)));
  return entry ? (entry[0] as SettingsSectionId) : null;
}

export function isSettingsPath(path: string): boolean {
  return path === "/settings" || settingsSectionAt(path, undefined) !== null;
}

export function settingsSection(id: string | undefined): SettingsSection | null {
  return SETTINGS_SECTIONS.find((section) => section.id === id) ?? null;
}

export interface SettingsMatch {
  section: SettingsSection;
  label: string;
}

export function searchSettings(query: string, sections: readonly SettingsSection[] = SETTINGS_SECTIONS): SettingsMatch[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return sections.flatMap((section) => {
    const items = section.searchTerms.filter((item) => item.toLowerCase().includes(needle)).map((label) => ({ section, label }));
    if (items.length) return items;
    return section.title.toLowerCase().includes(needle) ? [{ section, label: section.title }] : [];
  });
}
