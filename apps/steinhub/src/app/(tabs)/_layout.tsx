import { Redirect } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";
import { StyleSheet, View } from "react-native";
import { useConnection } from "@/state/connection";
import { colors } from "@/theme";

export default function TabsLayout() {
  const { mode } = useConnection();
  if (mode === "loading") return <View style={styles.loading} />;
  if (mode === "unpaired") return <Redirect href="/onboarding" />;
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="(chats)">
        <NativeTabs.Trigger.Label>Chats</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="bubble.left" md="chat" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(settings)">
        <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="gear" md="settings" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: colors.bg },
});
