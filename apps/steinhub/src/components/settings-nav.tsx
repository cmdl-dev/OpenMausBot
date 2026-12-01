import { useGlobalSearchParams, usePathname, type Href } from "expo-router";
import { Bell, Blocks, FlaskConical, LockKeyhole, MessageSquare, Monitor, Moon, QrCode, UserRound, Zap, type LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";
import { Txt } from "@/components/text";
import { useConnection } from "@/state/connection";
import { searchSettings, SETTINGS_SECTIONS, settingsSectionAt, type SettingsSectionId } from "@/state/settings-sections";
import { colors, radius, size, space } from "@/theme";

const ICONS: Record<SettingsSectionId, LucideIcon> = {
  account: UserRound,
  pairing: QrCode,
  computers: Monitor,
  automations: Zap,
  apps: Blocks,
  notifications: Bell,
  appearance: Moon,
  bots: MessageSquare,
  privacy: LockKeyhole,
  development: FlaskConical,
};

export function SettingsNav({ query, onGo }: { query: string; onGo: (href: Href) => void }) {
  const { demoAvailable } = useConnection();
  const path = usePathname();
  const { section } = useGlobalSearchParams<{ section?: string }>();
  const sections = SETTINGS_SECTIONS.filter((entry) => entry.id !== "development" || demoAvailable);
  const current = settingsSectionAt(path, section);

  if (query.trim()) {
    const matches = searchSettings(query, sections);
    if (!matches.length) {
      return (
        <Txt variant="subhead" tone="tertiary" style={styles.empty}>
          No settings match.
        </Txt>
      );
    }
    return (
      <View>
        {matches.map((match) => (
          <NavRow
            key={`${match.section.id}:${match.label}`}
            icon={ICONS[match.section.id]}
            title={match.label}
            subtitle={match.label === match.section.title ? undefined : match.section.title}
            onPress={() => onGo(match.section.href)}
          />
        ))}
      </View>
    );
  }

  return (
    <View>
      {sections.map((entry, index) => (
        <View key={entry.id}>
          {entry.group !== sections[index - 1]?.group ? (
            <Txt variant="overline" tone="secondary" style={styles.group}>
              {entry.group}
            </Txt>
          ) : null}
          <NavRow icon={ICONS[entry.id]} title={entry.title} selected={current === entry.id} onPress={() => onGo(entry.href)} />
        </View>
      ))}
    </View>
  );
}

function NavRow({ icon: Icon, title, subtitle, selected, onPress }: { icon: LucideIcon; title: string; subtitle?: string; selected?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(selected) }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, (selected || pressed) && styles.selected]}
    >
      <Icon size={size.icon} color={colors.text} strokeWidth={size.iconStroke} />
      <View style={styles.text}>
        <Txt variant="callout" numberOfLines={1}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt variant="footnote" tone="secondary" numberOfLines={1}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: size.tap, marginHorizontal: space[2], paddingHorizontal: space[3], paddingVertical: space[2], borderRadius: radius.md, flexDirection: "row", alignItems: "center", gap: space[3] },
  selected: { backgroundColor: colors.surface2 },
  text: { flex: 1 },
  empty: { paddingHorizontal: space[4], paddingTop: space[2] },
  group: { paddingHorizontal: space[4], paddingTop: space[4], paddingBottom: space[1] },
});
