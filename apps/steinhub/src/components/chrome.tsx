import { useGlobalSearchParams, usePathname, type Href } from "expo-router";
import { createContext, useContext, type ReactNode } from "react";
import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWorld } from "@/state/world";
import { layout } from "@/theme";

export interface Chrome {
  sideColumn: number;
  wide: boolean;
}

/**
 * iPhone Duo (iOS 27.2) puts its camera, clock and Wi-Fi in a column on the right edge in both poses, reports it as
 * the right safe-area inset, and lays the native bars out along it. Unfolded, its window is wide enough for a list
 * beside the screen.
 */
export function useChrome(): Chrome {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return { sideColumn: insets.right, wide: insets.right > 0 && width >= layout.wideFrom };
}

/**
 * Unfolded, a conversation keeps the width it has beside the open list even with the list hidden, so sliding the
 * list never rewraps its messages or moves the reader's place.
 */
export function useThreadWidth(): number | undefined {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { sideColumn, wide } = useChrome();
  return wide ? width - insets.left - sideColumn - layout.listColumn : undefined;
}

export interface ListColumn {
  open: boolean;
  toggle: () => void;
}

const ListColumnContext = createContext<ListColumn | null>(null);

export function ListColumnProvider({ value, children }: { value: ListColumn; children: ReactNode }) {
  return <ListColumnContext.Provider value={value}>{children}</ListColumnContext.Provider>;
}

export function useListColumn(): ListColumn | null {
  const { wide } = useChrome();
  const column = useContext(ListColumnContext);
  return wide ? column : null;
}

export function useNewChatHref(): Href {
  const path = usePathname();
  const params = useGlobalSearchParams<{ id?: string; bot?: string }>();
  const world = useWorld();
  const botId = path.startsWith("/chat/")
    ? world.threads.find((thread) => thread.id === params.id)?.botId
    : path.startsWith("/bot/")
      ? params.id
      : path === "/new" || path.startsWith("/memory/")
        ? params.bot
        : undefined;
  return botId ? { pathname: "/new", params: { bot: botId } } : "/new";
}
