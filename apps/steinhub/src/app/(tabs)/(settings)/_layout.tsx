import { router, Stack } from "expo-router";
import { useChrome } from "@/components/chrome";
import { SettingsNav } from "@/components/settings-nav";
import { WithSideList } from "@/components/side-list";
import { colors } from "@/theme";

export const unstable_settings = { anchor: "settings" };

export default function SettingsLayout() {
  const { wide } = useChrome();
  return (
    <WithSideList title="Settings" prompt="Search settings" renderList={(query, onGo) => <SettingsNav query={query} onGo={onGo} />} onGo={(href) => router.navigate(href)}>
      <Stack screenOptions={{ headerShadowVisible: false, headerBackVisible: !wide, headerStyle: { backgroundColor: colors.bg }, contentStyle: { backgroundColor: colors.bg } }} />
    </WithSideList>
  );
}
