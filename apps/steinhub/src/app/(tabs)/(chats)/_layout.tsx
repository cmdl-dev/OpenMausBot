import { router, Stack } from "expo-router";
import { ChatsList } from "@/components/chats-list";
import { CreateMenuButton } from "@/components/create-menu";
import { useChrome } from "@/components/chrome";
import { WithSideList } from "@/components/side-list";
import { colors } from "@/theme";

export const unstable_settings = { anchor: "index" };

export default function ChatsLayout() {
  const { wide } = useChrome();
  return (
    <WithSideList title="SteinHub" titleAccessory={<CreateMenuButton />} prompt="Search chats" renderList={(query, onGo) => <ChatsList query={query} onGo={onGo} />} onGo={(href) => router.navigate(href)}>
      <Stack screenOptions={{ headerShadowVisible: false, headerBackVisible: !wide, headerStyle: { backgroundColor: colors.bg }, contentStyle: { backgroundColor: colors.bg } }} />
    </WithSideList>
  );
}
