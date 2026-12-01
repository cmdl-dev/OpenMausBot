import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { problemText } from "@/api/errors";
import { Button } from "@/components/button";
import { BotChecklist, TextField, toggled } from "@/components/form";
import { SheetContent } from "@/components/sheet";
import { Txt } from "@/components/text";
import { useConnection } from "@/state/connection";
import { useWorld } from "@/state/world";
import { colors, space } from "@/theme";

/** Create department: a named section of the sidebar, with the bots picked moved into it. */
export default function NewDepartmentSheet() {
  const world = useWorld();
  const connection = useConnection();
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    setBusy(true);
    setError(null);
    try {
      await connection.createDepartment(name.trim(), [...picked]);
      router.back();
    } catch (failure) {
      setError(problemText(failure, world.host.name));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SheetContent
      label="Create department"
      header={
        <View style={styles.header}>
          <Txt variant="headline">Create department</Txt>
          <Txt variant="subhead" tone="secondary">
            Group bots under a heading. The bots you pick move into it.
          </Txt>
        </View>
      }
    >
      <View style={styles.form}>
        <TextField label="Name" value={name} onChangeText={setName} maxLength={60} placeholder="Marketing" autoFocus />
        <Txt variant="footnote" tone="secondary" weight="500">
          Bots to move in (optional)
        </Txt>
        <BotChecklist bots={world.bots} picked={picked} onToggle={(botId) => setPicked((current) => toggled(current, botId))} />
        {error ? (
          <Txt variant="footnote" style={styles.error}>
            {error}
          </Txt>
        ) : null}
        <Button label={busy ? "Creating…" : "Create department"} block disabled={busy || !name.trim()} onPress={() => void create()} />
      </View>
    </SheetContent>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space[5], paddingBottom: space[2], gap: space[1] },
  form: { paddingHorizontal: space[5], gap: space[3] },
  error: { color: colors.danger },
});
