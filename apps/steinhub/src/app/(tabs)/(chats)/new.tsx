import { router, useLocalSearchParams } from "expo-router";
import { Calendar, ChevronDown, Inbox, Mail, PenLine, type LucideIcon } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { problemText } from "@/api/errors";
import { Avatar } from "@/components/avatar";
import { useChrome } from "@/components/chrome";
import { Chip } from "@/components/chip";
import { Composer } from "@/components/composer";
import { Screen } from "@/components/screen";
import { StatusDot } from "@/components/status";
import { Txt } from "@/components/text";
import { ChatTopBar } from "@/components/top-bar";
import { useConnection } from "@/state/connection";
import { usePreferences } from "@/state/preferences";
import { useWorld } from "@/state/world";
import { colors, radius, size, space } from "@/theme";

const CHIP_ICONS: LucideIcon[] = [Mail, Calendar, Inbox, PenLine];

function greeting(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function HomeScreen() {
  const world = useWorld();
  const { wide, sideColumn } = useChrome();
  const { send } = useConnection();
  const { bot: requestedBot, draft: requestedDraft } = useLocalSearchParams<{ bot?: string; draft?: string }>();
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (requestedBot) setChosenId(requestedBot);
  }, [requestedBot]);
  useEffect(() => {
    if (requestedDraft) setDraft(requestedDraft);
  }, [requestedDraft]);
  const [error, setError] = useState<string | null>(null);
  const { defaultBot } = usePreferences();
  const bot = (chosenId ? world.bot(chosenId) : null) ?? (defaultBot ? world.bot(defaultBot) : null) ?? world.bots[0] ?? null;
  const firstName = world.person?.name.split(" ")[0];

  async function sendFirst(text: string) {
    if (!bot) return;
    setError(null);
    if (world.source === "demo") {
      router.navigate({ pathname: "/chat/[id]", params: { id: "lease" } });
      return;
    }
    try {
      const threadId = await send(bot.id, null, text);
      router.navigate({ pathname: "/chat/[id]", params: { id: threadId } });
    } catch (failure) {
      setError(problemText(failure, world.host.name));
      throw failure;
    }
  }

  function pickBot() {
    if (bot) router.push({ pathname: "/sheets/bot-picker", params: { selected: bot.id } });
  }

  const chips = bot?.suggestions.map((suggestion, index) => (
    <Chip key={suggestion} label={suggestion} icon={CHIP_ICONS[index % CHIP_ICONS.length]} onPress={() => setDraft(suggestion)} />
  ));

  return (
    <Screen
      scroll={false}
      header={<ChatTopBar botName={bot?.name ?? world.host.name} onPressTitle={bot ? pickBot : undefined} />}
      footer={
        bot ? (
          <View>
            {error ? (
              <Txt variant="footnote" style={styles.error}>
                {error}
              </Txt>
            ) : null}
            {wide ? (
              <View style={[styles.chips, styles.chipsWrapped]}>{chips}</View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginRight: -sideColumn }}
                contentContainerStyle={[styles.chips, { paddingRight: sideColumn + space[3] }]}
              >
                {chips}
              </ScrollView>
            )}
            <Composer botName={bot.name} text={draft} onChangeText={setDraft} onSend={sendFirst} />
          </View>
        ) : null
      }
    >
      <View style={styles.empty}>
        {bot ? (
          <>
            <Avatar bot={bot} label={bot.glyph} tint={bot.tint} size="hero" />
            <Txt variant="display" style={styles.center}>
              {firstName ? `${greeting(new Date().getHours())}, ${firstName}` : greeting(new Date().getHours())}
            </Txt>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Choose a bot, now ${bot.name}`}
              onPress={pickBot}
              hitSlop={8}
              style={({ pressed }) => [styles.roleButton, pressed && styles.pressed]}
            >
              <Txt variant="callout" tone="secondary" style={styles.role} numberOfLines={2}>
                {bot.role ? `${bot.name} · ${bot.role}` : bot.name}
              </Txt>
              <ChevronDown size={16} color={colors.text3} strokeWidth={size.iconStroke} />
            </Pressable>
          </>
        ) : (
          <Txt variant="callout" tone="secondary" style={styles.center}>
            {world.host.status.tone === "success" ? `No bots on ${world.host.name} yet. Make one there first.` : `Waiting for ${world.host.name}…`}
          </Txt>
        )}
        <View style={styles.hostLine}>
          <StatusDot tone={world.host.status.tone} />
          <Txt variant="footnote" tone="secondary">
            {world.host.name}
          </Txt>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: space[2], paddingHorizontal: space[6] },
  center: { textAlign: "center", marginTop: space[3] },
  role: { textAlign: "center", flexShrink: 1 },
  roleButton: { flexDirection: "row", alignItems: "center", gap: space[1], paddingHorizontal: space[3], paddingVertical: space[1], borderRadius: radius.pill },
  pressed: { backgroundColor: colors.surface2 },
  hostLine: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: space[2] },
  chips: { gap: space[2], paddingHorizontal: space[3], paddingTop: space[2] },
  chipsWrapped: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
  error: { color: colors.danger, paddingHorizontal: space[4], paddingTop: space[2] },
});
