import { router } from "expo-router";
import { ChatsList } from "@/components/chats-list";
import { useChrome } from "@/components/chrome";
import { Screen } from "@/components/screen";
import { ListHeading, useListSearch } from "@/components/side-list";
import { PageTopBar } from "@/components/top-bar";
import { CreateMenuButton } from "@/components/create-menu";
import NewChatScreen from "./new";

export default function ChatsHome() {
  const { wide } = useChrome();
  return wide ? <NewChatScreen /> : <ChatsListScreen />;
}

function ChatsListScreen() {
  const search = useListSearch();
  return (
    <Screen
      header={
        <>
          <PageTopBar leading="menu" title="" search />
          <ListHeading title="SteinHub" accessory={<CreateMenuButton />} />
        </>
      }
    >
      <ChatsList query={search?.query ?? ""} onGo={(href) => router.push(href)} />
    </Screen>
  );
}
