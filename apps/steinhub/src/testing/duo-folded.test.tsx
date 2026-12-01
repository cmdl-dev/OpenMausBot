import { fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";
import { duoApp, useDuoWindow } from "./duo";

jest.mock("react-native-safe-area-context", () => {
  const actual = jest.requireActual("react-native-safe-area-context");
  return { ...actual, useSafeAreaInsets: () => ({ top: 0, right: 84, bottom: 34, left: 0 }) };
});

useDuoWindow("folded");

test("the Chats tab opens on the list of bots, with no list beside it and no search field at its foot", async () => {
  await renderRouter(duoApp, { initialUrl: "/" });

  expect(await screen.findByLabelText(/^Mac helper, /)).toBeTruthy();
  expect(screen.queryByLabelText("Hide list")).toBeNull();
  expect(screen.queryByLabelText("Search chats")).toBeNull();
});

test("a chat opens from the list, with no list beside it", async () => {
  await renderRouter(duoApp, { initialUrl: "/" });

  await fireEvent.press(await screen.findByLabelText(/^Mac helper, /));

  await waitFor(() => expect(screen).toHavePathname("/chat/downloads"));
  expect(screen.queryByLabelText("Hide list")).toBeNull();
  expect(screen.queryByLabelText(/^Mac helper, /)).toBeNull();
});

test("Settings opens on its grouped headings", async () => {
  await renderRouter(duoApp, { initialUrl: "/settings" });

  for (const group of ["Account", "Computers", "Bots", "SteinHub"]) expect((await screen.findAllByText(group)).length).toBeGreaterThan(0);
  for (const heading of ["Privacy & security", "Pairing", "Automations", "Apps", "Notifications", "Appearance"]) expect(screen.getByText(heading)).toBeTruthy();
  expect(screen.queryByText("Pair another computer")).toBeNull();
});

test("a Settings heading pushes its section, which shows on its own", async () => {
  await renderRouter(duoApp, { initialUrl: "/settings" });

  await fireEvent.press(await screen.findByText("Appearance"));

  await waitFor(() => expect(screen).toHaveSearchParams({ section: "appearance" }));
  expect(await screen.findByText("Theme")).toBeTruthy();
  expect(screen.queryByText("Pair another computer")).toBeNull();
});

test("Pair a new computer opens inside Settings, as a page with no close button", async () => {
  await renderRouter(duoApp, { initialUrl: "/pair" });

  expect(await screen.findByText("Pair with your computer")).toBeTruthy();
  expect(screen.queryByLabelText("Close")).toBeNull();
});

test("the chat has no Paste image button; iOS's own Paste handles images", async () => {
  await renderRouter(duoApp, { initialUrl: "/chat/lease" });

  await fireEvent(await screen.findByLabelText("Message"), "focus");

  expect(screen.queryByLabelText("Paste image")).toBeNull();
});

test("the … menu sits beside the SteinHub title on the chats list", async () => {
  await renderRouter(duoApp, { initialUrl: "/" });

  expect(await screen.findByText("SteinHub")).toBeTruthy();
  await fireEvent.press(screen.getByLabelText("More"));

  for (const title of ["New Bot", "New group chat", "Create department", "Templates"]) expect(await screen.findByText(title)).toBeTruthy();
});
