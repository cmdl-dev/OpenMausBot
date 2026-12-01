import { Check } from "lucide-react-native";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Avatar } from "@/components/avatar";
import { Txt } from "@/components/text";
import type { BotView } from "@/state/views";
import { colors, radius, size, space, type } from "@/theme";

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  maxLength,
  autoFocus,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  maxLength?: number;
  autoFocus?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Txt variant="footnote" tone="secondary" weight="500">
        {label}
      </Txt>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        maxLength={maxLength}
        autoFocus={autoFocus}
        placeholder={placeholder}
        placeholderTextColor={colors.text3}
        selectionColor={colors.text}
        returnKeyType="done"
        style={styles.input}
      />
    </View>
  );
}

/** Pick bots by tapping them; a tick marks each one picked. */
export function BotChecklist({ bots, picked, onToggle }: { bots: readonly BotView[]; picked: ReadonlySet<string>; onToggle: (botId: string) => void }) {
  return (
    <View style={styles.list}>
      {bots.map((bot) => {
        const on = picked.has(bot.id);
        return (
          <Pressable
            key={bot.id}
            accessibilityRole="checkbox"
            accessibilityLabel={bot.name}
            accessibilityState={{ checked: on }}
            onPress={() => onToggle(bot.id)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <Avatar bot={bot} label={bot.glyph} tint={bot.tint} size="sm" />
            <View style={styles.fill}>
              <Txt variant="callout" weight="500" numberOfLines={1}>
                {bot.name}
              </Txt>
              {bot.role ? (
                <Txt variant="caption" weight="400" tone="tertiary" numberOfLines={1}>
                  {bot.role}
                </Txt>
              ) : null}
            </View>
            <View style={[styles.box, on && styles.boxOn]}>{on ? <Check size={14} color={colors.textInverse} strokeWidth={2.5} /> : null}</View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function toggled(set: ReadonlySet<string>, key: string): ReadonlySet<string> {
  const next = new Set(set);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
}

const styles = StyleSheet.create({
  field: { gap: space[2] },
  input: {
    ...type.callout,
    color: colors.text,
    height: 48,
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    backgroundColor: colors.surface1,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  list: { borderRadius: radius.lg, backgroundColor: colors.surface1, borderWidth: 1, borderColor: colors.border, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: space[3], minHeight: size.tap + space[2], paddingHorizontal: space[3] },
  pressed: { backgroundColor: colors.surface2 },
  fill: { flex: 1 },
  box: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: colors.borderStrong, alignItems: "center", justifyContent: "center" },
  boxOn: { backgroundColor: colors.text, borderColor: colors.text },
});
