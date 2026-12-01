import { act, fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";
import { DeviceEventEmitter } from "react-native";
import { duoApp, useDuoWindow } from "./duo";

jest.mock("react-native-safe-area-context", () => {
  const actual = jest.requireActual("react-native-safe-area-context");
  return { ...actual, useSafeAreaInsets: () => ({ top: 0, right: 84, bottom: 34, left: 0 }) };
});

useDuoWindow("unfolded");

test("the Chats tab opens on a new chat, with the list beside it", async () => {
  await renderRouter(duoApp, { initialUrl: "/" });

  expect(await screen.findByPlaceholderText("Ask MausBot anything")).toBeTruthy();
  expect(screen.getByLabelText(/^Mac helper, /)).toBeTruthy();
});

test("a chat keeps the list beside it, with the list button and the bot's name on the left", async () => {
  await renderRouter(duoApp, { initialUrl: "/chat/lease" });

  expect(await screen.findByText("SteinHub")).toBeTruthy();
  expect(screen.getByLabelText(/^Mac helper, /)).toBeTruthy();
  expect(screen.getByLabelText("Hide list")).toBeTruthy();
  expect(screen.getByLabelText("Switch bot, MausBot")).toBeTruthy();
});

test("the list button hides the list and shows it again", async () => {
  await renderRouter(duoApp, { initialUrl: "/chat/lease" });

  await fireEvent.press(await screen.findByLabelText("Hide list"));
  await fireEvent.press(await screen.findByLabelText("Show list"));

  expect(await screen.findByLabelText("Hide list")).toBeTruthy();
});

test("the search at the list's foot opens a field with its own close button, and filters the list", async () => {
  await renderRouter(duoApp, { initialUrl: "/chat/lease" });

  await fireEvent.press(await screen.findByRole("search", { name: "Search chats" }));
  await fireEvent.changeText(screen.getByPlaceholderText("Search chats"), "lease");

  await waitFor(() => expect(screen.queryByLabelText(/^Mac helper, /)).toBeNull());
  expect(screen.getAllByText("Landlord lease renewal")).toHaveLength(2);

  await fireEvent.press(screen.getByLabelText("Close search"));

  expect(await screen.findByLabelText(/^Mac helper, /)).toBeTruthy();
  expect(screen.queryByLabelText("Close search")).toBeNull();
});

test("lowering the keyboard closes an empty search", async () => {
  await renderRouter(duoApp, { initialUrl: "/chat/lease" });

  await fireEvent.press(await screen.findByRole("search", { name: "Search chats" }));
  expect(screen.getByLabelText("Close search")).toBeTruthy();
  await act(async () => DeviceEventEmitter.emit("keyboardWillHide", {}));

  await waitFor(() => expect(screen.queryByLabelText("Close search")).toBeNull());
});

test("Settings keeps its grouped headings beside the page, and its search filters them", async () => {
  await renderRouter(duoApp, { initialUrl: "/settings" });

  expect(await screen.findAllByText("Privacy & security")).toHaveLength(2);
  expect(screen.getByText("Pair another computer")).toBeTruthy();

  await fireEvent.press(screen.getByRole("search", { name: "Search settings" }));
  await fireEvent.changeText(screen.getByPlaceholderText("Search settings"), "theme");

  await waitFor(() => expect(screen.getAllByText("Privacy & security")).toHaveLength(1));
  expect(screen.getAllByText("Theme")).toHaveLength(2);
});

test("a Settings heading shows its section on its own, with the headings still beside it", async () => {
  await renderRouter(duoApp, { initialUrl: "/settings?section=appearance" });

  expect(await screen.findByText("Text size")).toBeTruthy();
  expect(screen.queryByText("Pair another computer")).toBeNull();
  expect(screen.getByText("Privacy & security")).toBeTruthy();
});

test("the chat has no Paste image button; iOS's own Paste handles images", async () => {
  await renderRouter(duoApp, { initialUrl: "/chat/lease" });

  await fireEvent(await screen.findByLabelText("Message"), "focus");

  expect(screen.queryByLabelText("Paste image")).toBeNull();
});

test("the … menu sits beside the SteinHub title in the list beside the chat", async () => {
  await renderRouter(duoApp, { initialUrl: "/chat/lease" });

  expect(await screen.findByText("SteinHub")).toBeTruthy();
  await fireEvent.press(screen.getByLabelText("More"));

  for (const title of ["New Bot", "New group chat", "Create department", "Templates"]) expect(await screen.findByText(title)).toBeTruthy();
});
