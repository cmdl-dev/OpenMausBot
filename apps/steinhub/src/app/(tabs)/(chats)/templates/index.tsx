import { router } from "expo-router";
import { LayoutTemplate } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet } from "react-native";
import type { TemplateEntry } from "@/api/client";
import { problemText } from "@/api/errors";
import { Group, Row } from "@/components/list";
import { Screen } from "@/components/screen";
import { Txt } from "@/components/text";
import { LargeTitle, PageTopBar } from "@/components/top-bar";
import { useConnection } from "@/state/connection";
import { useWorld } from "@/state/world";
import { colors, size, space } from "@/theme";

/** Templates: ready-made teams of bots from the team library, added in one go. */
export default function TemplatesScreen() {
  const world = useWorld();
  const connection = useConnection();
  const [templates, setTemplates] = useState<TemplateEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    connection
      .templates()
      .then((catalog) => setTemplates(catalog.teams))
      .catch((failure: unknown) => setError(problemText(failure, world.host.name)));
  }, [connection, world.host.name]);

  return (
    <Screen header={<PageTopBar leading="exit" />}>
      <LargeTitle>Templates</LargeTitle>
      <Txt variant="subhead" tone="secondary" style={styles.intro}>
        Ready-made teams of bots. Adding one puts its bots in a new department.
      </Txt>
      {error ? (
        <Txt variant="footnote" style={styles.error}>
          {error}
        </Txt>
      ) : templates === null ? (
        <ActivityIndicator color={colors.text3} style={styles.loading} />
      ) : (
        <Group>
          {templates.map((template) => (
            <Row
              key={template.slug}
              title={template.name}
              subtitle={`${template.outcome ?? template.summary} · ${template.members === 1 ? "1 bot" : `${template.members} bots`}`}
              leading={<LayoutTemplate size={size.icon} color={colors.text2} strokeWidth={size.iconStroke} />}
              chevron
              onPress={() => router.push({ pathname: "/templates/[slug]", params: { slug: template.slug } })}
            />
          ))}
        </Group>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { paddingHorizontal: space[4], paddingBottom: space[3] },
  error: { color: colors.danger, paddingHorizontal: space[4] },
  loading: { marginTop: space[6] },
});
