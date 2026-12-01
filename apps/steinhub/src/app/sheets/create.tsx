import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useCreateActions } from "@/components/create-menu";
import { Group, Row } from "@/components/list";
import { SheetContent } from "@/components/sheet";
import { Txt } from "@/components/text";
import { space } from "@/theme";

/** The "…" menu where the system's pull-down menu isn't available. */
export default function CreateSheet() {
  const actions = useCreateActions();
  return (
    <SheetContent
      label="New"
      header={
        <View style={styles.header}>
          <Txt variant="headline">New</Txt>
        </View>
      }
    >
      <View style={styles.body}>
        <Group>
          {actions.map((action) => (
            <Row
              key={action.title}
              title={action.title}
              onPress={() => {
                router.back();
                action.run();
              }}
            />
          ))}
        </Group>
      </View>
    </SheetContent>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space[5], paddingBottom: space[2] },
  body: { paddingBottom: space[2] },
});
