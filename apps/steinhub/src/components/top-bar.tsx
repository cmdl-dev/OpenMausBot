import { router, Stack, usePathname } from "expo-router";
import { ChevronDown, PanelLeftClose, PanelLeftOpen } from "lucide-react-native";
import type { ComponentProps } from "react";
import { Keyboard, Pressable, StyleSheet, View } from "react-native";
import { useListColumn, useNewChatHref } from "@/components/chrome";
import { useKeyboardHeight } from "@/components/screen";
import { Slide } from "@/components/sliding-column";
import { useListSearch } from "@/components/side-list";
import { Txt } from "@/components/text";
import { columnButtons, type ColumnButton } from "@/state/column-buttons";
import { useWorld } from "@/state/world";
import { colors, radius, size, space } from "@/theme";

type Symbol = NonNullable<Extract<ComponentProps<typeof Stack.Toolbar.Button>["icon"], string>>;

export interface HeaderButton {
  sf: Symbol;
  label: string;
  onPress: () => void;
  badge?: number;
}

export function HeaderButtons({ placement, buttons }: { placement: "left" | "right"; buttons: readonly HeaderButton[] }) {
  if (!buttons.length) return null;
  return (
    <Stack.Toolbar placement={placement}>
      {buttons.map((button) => (
        <Stack.Toolbar.Button key={button.label} icon={button.sf} accessibilityLabel={button.label} onPress={button.onPress}>
          {button.badge ? <Stack.Toolbar.Badge>{String(button.badge)}</Stack.Toolbar.Badge> : null}
        </Stack.Toolbar.Button>
      ))}
    </Stack.Toolbar>
  );
}

function dismiss() {
  if (router.canGoBack()) router.back();
  else router.navigate("/");
}

function ListToggle() {
  const column = useListColumn();
  if (!column) return null;
  const Icon = column.open ? PanelLeftClose : PanelLeftOpen;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={column.open ? "Hide list" : "Show list"}
      onPress={column.toggle}
      hitSlop={4}
      style={({ pressed }) => [styles.toggle, pressed && styles.togglePressed]}
    >
      <Icon size={size.icon} color={colors.text} strokeWidth={size.iconStroke} />
    </Pressable>
  );
}

function useRightButtons(wantsSearch: boolean, action?: HeaderButton): HeaderButton[] {
  const path = usePathname();
  const world = useWorld();
  const newChat = useNewChatHref();
  const search = useListSearch();
  const column = useListColumn();
  const keyboard = useKeyboardHeight() > 0;
  const needsYou = world.inboxIsSample ? 0 : world.inbox.filter((row) => row.tab === "needs-you").length;
  const kinds = columnButtons({
    path,
    wide: column !== null,
    listOpen: column?.open ?? false,
    wantsSearch: wantsSearch && search !== null,
    searching: search?.searching ?? false,
    keyboard,
  });
  const buttons: Record<ColumnButton, HeaderButton> = {
    "new-chat": { sf: "square.and.pencil", label: "New chat", onPress: () => router.navigate(newChat) },
    pair: { sf: "plus", label: "Pair a new computer", onPress: () => router.navigate("/pair") },
    inbox: { sf: "tray", label: needsYou ? `Inbox, ${needsYou} need you` : "Inbox", badge: needsYou, onPress: () => router.navigate("/inbox") },
    search: { sf: "magnifyingglass", label: search?.prompt ?? "Search", onPress: () => search?.start() },
    "close-search": { sf: "xmark", label: "Close search", onPress: () => search?.stop() },
    "hide-keyboard": { sf: "keyboard.chevron.compact.down", label: "Hide keyboard", onPress: () => Keyboard.dismiss() },
  };
  const shown = kinds.map((kind) => buttons[kind]);
  if (!action || search?.searching) return shown;
  const at = kinds.includes("hide-keyboard") ? shown.length - 1 : shown.length;
  return [...shown.slice(0, at), action, ...shown.slice(at)];
}

export interface ChatTopBarProps {
  botName: string;
  subtitle?: string;
  onPressTitle?: () => void;
}

export function ChatTopBar({ botName, subtitle, onPressTitle }: ChatTopBarProps) {
  const column = useListColumn();
  const right = useRightButtons(column !== null);
  const title = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Switch bot, ${botName}`}
      onPress={onPressTitle}
      hitSlop={6}
      style={column ? styles.titleLeading : styles.title}
    >
      <View style={styles.titleRow}>
        <Txt variant={column ? "title" : "headline"} numberOfLines={1}>
          {botName}
        </Txt>
        <ChevronDown size={14} color={colors.text3} strokeWidth={size.iconStroke} />
      </View>
      {subtitle ? (
        <Txt variant={column ? "subhead" : "caption"} tone={column ? "secondary" : "tertiary"} weight="400" numberOfLines={1}>
          {subtitle}
        </Txt>
      ) : null}
    </Pressable>
  );
  return (
    <>
      <Stack.Screen
        options={
          column ? { title: "", headerLargeTitle: false, headerTitle: () => null } : { title: botName, headerLargeTitle: false, headerTitle: () => title }
        }
      />
      <HeaderButtons placement="right" buttons={right} />
      {column ? (
        <Slide share={1} style={styles.inlineTitle}>
          <ListToggle />
          {title}
        </Slide>
      ) : null}
    </>
  );
}

export interface PageTopBarProps {
  /** "dismiss" closes a full-screen modal, which has no back button of its own. "exit" is a page outside the list beside
   * it, so it keeps a Back button even unfolded, where pages in that list need none. */
  leading: "menu" | "back" | "dismiss" | "exit";
  title?: string;
  action?: HeaderButton;
  /** The page lists what the native search filters, as the chats list and the Settings headings do. */
  search?: boolean;
}

export function PageTopBar({ leading, title, action, search }: PageTopBarProps) {
  const column = useListColumn();
  const left = leading === "dismiss" || leading === "exit" ? [{ sf: "chevron.left" as const, label: "Back", onPress: dismiss }] : [];
  const searchable = Boolean(search) || (column !== null && leading !== "dismiss");
  const rightButtons = useRightButtons(searchable, action);
  const right = leading === "dismiss" ? (action ? [action] : []) : rightButtons;
  return (
    <>
      <Stack.Screen options={{ ...(title === undefined ? {} : { title }), ...(leading === "exit" ? { headerBackVisible: false } : {}) }} />
      <HeaderButtons placement="left" buttons={left} />
      <HeaderButtons placement="right" buttons={right} />
    </>
  );
}

export function LargeTitle({ children }: { children: string }) {
  const column = useListColumn();
  if (!column) return <Stack.Screen options={{ title: children, headerLargeTitle: true }} />;
  return (
    <>
      <Stack.Screen options={{ title: "", headerLargeTitle: false }} />
      <Slide share={1} style={styles.largeTitleRow}>
        <ListToggle />
        <Txt variant="display" numberOfLines={1} style={styles.shrink}>
          {children}
        </Txt>
      </Slide>
    </>
  );
}

const styles = StyleSheet.create({
  title: { alignItems: "center" },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  titleLeading: { alignItems: "flex-start", flexShrink: 1 },
  inlineTitle: { flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[4], paddingTop: space[1], paddingBottom: space[2] },
  toggle: {
    width: size.tap,
    height: size.tap,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface1,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  togglePressed: { backgroundColor: colors.surface2 },
  largeTitleRow: { flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[4], paddingTop: space[1], paddingBottom: space[3] },
  shrink: { flexShrink: 1 },
});
