import { router } from "expo-router";
import { ChatsList } from "@/components/chats-list";
import { useChrome } from "@/components/chrome";
import { Screen } from "@/components/screen";
import { useListSearch } from "@/components/side-list";
import { LargeTitle, PageTopBar } from "@/components/top-bar";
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
          <PageTopBar leading="menu" search />
          <LargeTitle>SteinHub</LargeTitle>
        </>
      }
    >
      <ChatsList query={search?.query ?? ""} onGo={(href) => router.push(href)} />
    </Screen>
  );
}
