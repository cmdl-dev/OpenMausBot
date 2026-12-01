import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, View } from "react-native";
import type { TemplateDocument } from "@/api/client";
import { problemText } from "@/api/errors";
import { Button } from "@/components/button";
import { Group, Row } from "@/components/list";
import { Screen } from "@/components/screen";
import { Txt } from "@/components/text";
import { LargeTitle, PageTopBar } from "@/components/top-bar";
import { useConnection } from "@/state/connection";
import { templatePreview } from "@/state/templates";
import { useWorld } from "@/state/world";
import { colors, space } from "@/theme";

/** One template: its bots, and Add, which makes them on the computer in a new department. */
export default function TemplateScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const world = useWorld();
  const connection = useConnection();
  const [document, setDocument] = useState<TemplateDocument | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const preview = document ? templatePreview(document) : null;

  useEffect(() => {
    connection
      .template(slug)
      .then(setDocument)
      .catch((failure: unknown) => setError(problemText(failure, world.host.name)));
  }, [connection, slug, world.host.name]);

  async function add() {
    if (!document) return;
    setAdding(true);
    setError(null);
    try {
      const added = await connection.addTemplate(document);
      const count = added.bots.length;
      Alert.alert(added.alreadyAdded ? "Already added" : `${added.name} added`, added.alreadyAdded ? "These bots are already on the computer." : `${count === 1 ? "1 bot" : `${count} bots`} in ${added.section ?? added.name}.`);
      router.dismissTo("/");
    } catch (failure) {
      setError(problemText(failure, world.host.name));
    } finally {
      setAdding(false);
    }
  }

  return (
    <Screen header={<PageTopBar leading="exit" />}>
      <LargeTitle>{preview?.name ?? "Template"}</LargeTitle>
      {preview?.description ? (
        <Txt variant="subhead" tone="secondary" style={styles.intro}>
          {preview.description}
        </Txt>
      ) : null}
      {error ? (
        <Txt variant="footnote" style={styles.error}>
          {error}
        </Txt>
      ) : null}
      {document === null && !error ? <ActivityIndicator color={colors.text3} style={styles.loading} /> : null}
      {preview ? (
        <>
          <Group>
            {preview.bots.map((bot, index) => (
              <Row key={`${bot.name}-${index}`} title={bot.name} subtitle={bot.title || undefined} />
            ))}
          </Group>
          <View style={styles.add}>
            <Button
              label={adding ? "Adding…" : preview.bots.length === 1 ? "Add 1 bot" : `Add ${preview.bots.length} bots`}
              block
              disabled={adding}
              onPress={() => void add()}
            />
          </View>
        </>
      ) : document && !error ? (
        <Txt variant="footnote" style={styles.error}>
          This template is in a format SteinHub can't read. Add it from the computer.
        </Txt>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { paddingHorizontal: space[4], paddingBottom: space[3] },
  error: { color: colors.danger, paddingHorizontal: space[4], paddingBottom: space[2] },
  loading: { marginTop: space[6] },
  add: { paddingHorizontal: space[4], paddingTop: space[4] },
});
