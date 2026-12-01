import { Stack } from "expo-router";
import { renderRouter, screen } from "expo-router/testing-library";

function DrawerWithoutAnimation() {
  return <Stack screenOptions={{ headerShown: false }} />;
}

test("a new chat opens empty, with the bot it starts with and the composer", async () => {
  await renderRouter(
    { appDir: "src/app", overrides: { "(tabs)/_layout": DrawerWithoutAnimation } },
    { initialUrl: "/new" },
  );

  expect(screen).toHavePathname("/new");
  expect(screen.getByPlaceholderText("Ask MausBot anything")).toBeTruthy();
  expect(screen.getByText(/, Alex$/)).toBeTruthy();
  expect(screen.getByLabelText("Choose a bot, now MausBot")).toBeTruthy();
});

test("the Chats tab opens on the list of bots", async () => {
  await renderRouter({ appDir: "src/app", overrides: { "(tabs)/_layout": DrawerWithoutAnimation } }, { initialUrl: "/" });

  expect(screen).toHavePathname("/");
  expect(await screen.findByText("Mobile App")).toBeTruthy();
  expect(screen.getByText("Mac helper")).toBeTruthy();
});
