import { settingsSectionAt } from "@/state/settings-sections";

export type ColumnButton = "new-chat" | "pair" | "inbox" | "search" | "close-search" | "hide-keyboard";

export interface ColumnState {
  path: string;
  /** Unfolded, with the list column beside the screen. */
  wide: boolean;
  listOpen: boolean;
  /** The page lists what the search filters, or sits beside a list that does. */
  wantsSearch: boolean;
  searching: boolean;
  keyboard: boolean;
}

function sections(path: string): ColumnButton[] {
  const page = settingsSectionAt(path, undefined);
  if (page === "automations" || page === "apps") return ["inbox"];
  if (path === "/settings" || page !== null) return ["pair", "inbox"];
  return ["new-chat", "inbox"];
}

/** The native header buttons the side column shows, top to bottom. */
export function columnButtons(state: ColumnState): ColumnButton[] {
  const base = sections(state.path);
  const searchable = state.wantsSearch && !(state.wide && state.listOpen);
  if (searchable && state.searching) return [...base.filter((button) => button !== "inbox"), "close-search", "hide-keyboard"];
  return [...base, ...(searchable ? (["search"] as const) : []), ...(state.keyboard && !state.searching ? (["hide-keyboard"] as const) : [])];
}
