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

/** New group chat: name it, file it under a department if wanted, and pick its bots. Each message gets a member's answer. */
export default function NewGroupSheet() {
  const world = useWorld();
  const connection = useConnection();
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    setBusy(true);
    setError(null);
    try {
      const threadId = await connection.createGroup({ memberIds: [...picked], ...(name.trim() ? { name: name.trim() } : {}), ...(department.trim() ? { section: department.trim() } : {}) });
      router.dismissTo({ pathname: "/chat/[id]", params: { id: threadId } });
    } catch (failure) {
      setError(problemText(failure, world.host.name));
    } finally {
      setBusy(false);
    }
  }

  const label = picked.size === 0 ? "Pick its bots" : picked.size === 1 ? "Create with 1 bot" : `Create with ${picked.size} bots`;
  return (
    <SheetContent
      label="New group chat"
      header={
        <View style={styles.header}>
          <Txt variant="headline">New group chat</Txt>
          <Txt variant="subhead" tone="secondary">
            Several bots in one conversation.
          </Txt>
        </View>
      }
    >
      <View style={styles.form}>
        <TextField label="Name" value={name} onChangeText={setName} maxLength={100} placeholder="Weekend planning" autoFocus />
        <TextField label="Department (optional)" value={department} onChangeText={setDepartment} maxLength={60} placeholder="Home" />
        <Txt variant="footnote" tone="secondary" weight="500">
          Bots
        </Txt>
        <BotChecklist bots={world.bots} picked={picked} onToggle={(botId) => setPicked((current) => toggled(current, botId))} />
        {error ? (
          <Txt variant="footnote" style={styles.error}>
            {error}
          </Txt>
        ) : null}
        <Button label={busy ? "Creating…" : label} block disabled={busy || picked.size === 0} onPress={() => void create()} />
      </View>
    </SheetContent>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space[5], paddingBottom: space[2], gap: space[1] },
  form: { paddingHorizontal: space[5], gap: space[3] },
  error: { color: colors.danger },
});
