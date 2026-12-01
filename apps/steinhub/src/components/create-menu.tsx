import { router, type Href } from "expo-router";
import { Ellipsis } from "lucide-react-native";
import { Alert, Pressable, StyleSheet } from "react-native";
import { problemText } from "@/api/errors";
import { useConnection } from "@/state/connection";
import { useWorld } from "@/state/world";
import { colors, radius, size } from "@/theme";
import { NativeMenuButton } from "../../modules/steinhub-menu";

export interface CreateAction {
  title: string;
  /** SF Symbol. */
  icon: string;
  run: () => void;
}

/** What the desktop's + menu offers, in its order, less New chat, which has its own button in the column. */
export function useCreateActions(): CreateAction[] {
  const world = useWorld();
  const connection = useConnection();
  const go = (href: Href) => router.navigate(href);

  async function newBot() {
    try {
      const botId = await connection.createBot();
      go({ pathname: "/new", params: { bot: botId } });
    } catch (failure) {
      Alert.alert("Couldn't make a bot", problemText(failure, world.host.name));
    }
  }

  return [
    { title: "New Bot", icon: "person.crop.circle.badge.plus", run: () => void newBot() },
    { title: "New group chat", icon: "person.2", run: () => router.push("/sheets/new-group") },
    { title: "Create department", icon: "folder.badge.plus", run: () => router.push("/sheets/new-department") },
    { title: "Templates", icon: "square.grid.2x2", run: () => go("/templates") },
  ];
}

/** The "…" beside a list's title. iOS shows its own pull-down menu; elsewhere the actions open in a sheet. */
export function CreateMenuButton() {
  const actions = useCreateActions();
  if (NativeMenuButton) {
    return (
      <NativeMenuButton
        label="More"
        symbol="ellipsis"
        color={colors.text}
        items={actions.map(({ title, icon }) => ({ title, icon }))}
        onSelect={({ nativeEvent }) => actions[nativeEvent.index]?.run()}
        style={styles.button}
      />
    );
  }
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="More" onPress={() => router.push("/sheets/create")} hitSlop={4} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Ellipsis size={size.icon} color={colors.text} strokeWidth={size.iconStroke} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: size.tap, height: size.tap, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  pressed: { backgroundColor: colors.surface2 },
});
