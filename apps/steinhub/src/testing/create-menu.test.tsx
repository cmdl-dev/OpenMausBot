import type { BotsResponse } from "@openmausbot/phone-protocol/responses.ts";
import type { WireGroup } from "@openmausbot/phone-protocol/wire.ts";
import { Stack } from "expo-router";
import { act, fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";
import { Alert } from "react-native";
import type { Session } from "@/api/session";
import { fakeFetch, jsonResponse, pushStream, streamResponse } from "@/testing/fake-desktop";
import { network, secureValues } from "@/testing/native-mocks";

jest.mock("expo-secure-store", () => jest.requireActual("@/testing/native-mocks").secureStore);
jest.mock("expo-crypto", () => jest.requireActual("@/testing/native-mocks").crypto);
jest.mock("expo-camera", () => jest.requireActual("@/testing/native-mocks").camera);
jest.mock("expo/fetch", () => ({ fetch: (...args: unknown[]) => jest.requireActual("@/testing/native-mocks").network.fetch(...args) }));

function Tabs() {
  return <Stack screenOptions={{ headerShown: false }} />;
}

const SESSION: Session = {
  token: "device-token-1",
  urls: ["http://mac.local:8810"],
  serverName: "Ada's Mac",
  device: { id: "d1", name: "Test iPhone", createdAt: 1, lastSeenAt: 1 },
  pairedAt: 1,
};

type WireBot = BotsResponse["bots"][number];
function bot(id: string, name: string, section?: string): WireBot {
  return {
    id,
    name,
    title: "",
    description: "",
    notifications: true,
    color: "purple",
    avatarUrl: null,
    unread: false,
    modelSelection: { instanceId: "claude", model: "claude-opus-5-5" },
    createdAt: 1,
    tasks: [],
    messages: [],
    activeLeafId: null,
    ...(section ? { section } : {}),
  } as unknown as WireBot;
}

const SCOUT = bot("b1", "Scout");
const QUILL = bot("b2", "Quill");

function group(fields: Partial<WireGroup> = {}): WireGroup {
  return {
    id: "g1",
    threadId: "gt1",
    name: "Launch room",
    memberIds: ["b1", "b2"],
    unread: false,
    working: false,
    busyBotId: null,
    createdAt: 1,
    ...fields,
  } as unknown as WireGroup;
}

async function openPaired(initialUrl: string, routes: Parameters<typeof fakeFetch>[0] = {}, groups: WireGroup[] = []) {
  secureValues.clear();
  secureValues.set("steinhub.demo", "off");
  secureValues.set("steinhub.session", JSON.stringify(SESSION));
  const events = pushStream();
  const desktop = fakeFetch({
    "GET /api/events": streamResponse(events),
    "GET /api/bots": jsonResponse(200, { bots: [SCOUT, QUILL], botQueuedMessages: {}, sections: [], groups: groups.map((entry) => ({ ...entry, messages: [], activeLeafId: null })), computerControl: {} } as unknown as BotsResponse),
    "GET /api/instances": jsonResponse(200, { instances: [] }),
    "GET /api/routines": jsonResponse(200, { routines: [], runs: [] }),
    "GET /api/companion/endpoints": jsonResponse(200, { serverName: "Ada's Mac", endpoints: [] }),
    ...routes,
  });
  network.fetch = desktop.fetch;
  await renderRouter({ appDir: "src/app", overrides: { "(tabs)/_layout": Tabs } }, { initialUrl });
  await waitFor(() => expect(desktop.calls.some((call) => call.path === "/api/events")).toBe(true));
  await act(async () => events.frame({ kind: "hello", cursor: "s:1", resumed: false }));
  await waitFor(() => expect(desktop.calls.some((call) => call.path === "/api/bots")).toBe(true));
  return { desktop, events };
}

async function choose(title: string) {
  await fireEvent.press(await screen.findByLabelText("More"));
  await fireEvent.press(await screen.findByText(title));
}

afterEach(() => jest.restoreAllMocks());

test("the … menu beside SteinHub offers New Bot, New group chat, Create department and Templates", async () => {
  await openPaired("/");

  await fireEvent.press(await screen.findByLabelText("More"));

  for (const title of ["New Bot", "New group chat", "Create department", "Templates"]) expect(await screen.findByText(title)).toBeTruthy();
  expect(screen.queryByText("New chat")).toBeNull();
});

test("New Bot makes a bot on the computer and opens a new chat with it", async () => {
  const { desktop } = await openPaired("/", { "POST /api/bots": jsonResponse(201, { bot: bot("b3", "Tango") }) });

  await choose("New Bot");

  await waitFor(() => expect(desktop.calls.find((call) => call.method === "POST" && call.path === "/api/bots")?.body).toEqual({}));
  expect(await screen.findByLabelText("Choose a bot, now Tango")).toBeTruthy();
  expect(screen).toHaveSearchParams({ bot: "b3" });
});

test("New Bot explains a refusal", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await openPaired("/", { "POST /api/bots": jsonResponse(403, { error: "You have reached your bot limit." }) });

  await choose("New Bot");

  await waitFor(() => expect(alert).toHaveBeenCalledWith("Couldn't make a bot", expect.any(String)));
});

test("Create department names a section on the computer and moves the bots picked into it", async () => {
  const { desktop } = await openPaired("/", {
    "POST /api/sidebar-sections": jsonResponse(201, { sections: ["Marketing"], bots: [bot("b2", "Quill", "Marketing")] }),
  });

  await choose("Create department");
  await fireEvent.changeText(await screen.findByLabelText("Name"), "Marketing");
  await fireEvent.press(screen.getByLabelText("Quill"));
  await fireEvent.press(screen.getAllByText("Create department").at(-1)!);

  await waitFor(() => expect(desktop.calls.find((call) => call.path === "/api/sidebar-sections")?.body).toEqual({ name: "Marketing", botIds: ["b2"] }));
  expect(await screen.findByText("Marketing")).toBeTruthy();
});

test("New group chat makes a group on the computer, opens it, and sends to the group", async () => {
  const { desktop } = await openPaired("/", {
    "POST /api/groups": jsonResponse(201, { group: { ...group(), messages: [] } }),
    "GET /api/threads/gt1/messages": jsonResponse(200, { messages: [], activeLeafId: null }),
    "POST /api/groups/g1/messages": jsonResponse(202, { ok: true, threadId: "gt1" }),
  });

  await choose("New group chat");
  await fireEvent.changeText(await screen.findByLabelText("Name"), "Launch room");
  await fireEvent.press(screen.getByLabelText("Scout"));
  await fireEvent.press(screen.getByLabelText("Quill"));
  await fireEvent.press(screen.getByText("Create with 2 bots"));

  await waitFor(() =>
    expect(desktop.calls.find((call) => call.path === "/api/groups")?.body).toEqual({
      memberIds: ["b1", "b2"],
      name: "Launch room",
      setup: { bulletin: "", defaultResponder: { kind: "auto" } },
    }),
  );
  await waitFor(() => expect(screen).toHavePathname("/chat/gt1"));

  await fireEvent.changeText(await screen.findByLabelText("Message"), "Who is here?");
  await fireEvent.press(screen.getByLabelText("Send"));

  await waitFor(() => expect(desktop.calls.find((call) => call.path === "/api/groups/g1/messages")?.body).toMatchObject({ text: "Who is here?", threadId: "gt1", mode: "chat" }));
});

test("a group chat shows in the list, and opening it shows each reply under the bot that wrote it", async () => {
  await openPaired(
    "/",
    {
      "GET /api/threads/gt1/messages": jsonResponse(200, {
        messages: [{ id: "m1", role: "assistant", kind: "text", text: "Quill here.", at: 1, from: { botId: "b2", name: "Quill", color: "purple" } }],
        activeLeafId: null,
      }),
    },
    [group()],
  );

  await fireEvent.press(await screen.findByLabelText("Launch room, group chat"));

  expect(await screen.findByText("Quill here.")).toBeTruthy();
  expect(screen.getAllByText("Quill").length).toBeGreaterThan(0);
});

test("Templates lists the library, and Add puts a template's bots on the computer", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  const document = { format: "openmaus.team", version: 2, team: { name: "Competitor Watch", members: [{ name: "Watcher", title: "Research" }, { name: "Prism" }] } };
  const { desktop } = await openPaired("/", {
    "GET /api/team-library/catalog": jsonResponse(200, {
      teams: [{ slug: "competitor-watch", name: "Competitor Watch", summary: "Tracks rivals.", category: "Research", members: 2, skills: [] }],
    }),
    "GET /api/team-library/teams/competitor-watch": jsonResponse(200, document),
    "POST /api/teams/import": jsonResponse(201, { name: "Competitor Watch", section: "Competitor Watch", bots: [bot("b4", "Watcher", "Competitor Watch"), bot("b5", "Prism", "Competitor Watch")], groups: [] }),
  });

  await choose("Templates");
  await fireEvent.press(await screen.findByText("Competitor Watch"));
  expect(await screen.findByText("Watcher")).toBeTruthy();
  await fireEvent.press(screen.getByText("Add 2 bots"));

  await waitFor(() => expect(desktop.calls.find((call) => call.method === "POST" && call.path === "/api/teams/import")?.body).toEqual(document));
  expect(desktop.calls.find((call) => call.path === "/api/teams/import")?.url).toContain("mode=add");
  await waitFor(() => expect(alert).toHaveBeenCalledWith("Competitor Watch added", "2 bots in Competitor Watch."));
});

test("the Group chats heading folds its group chats away and back", async () => {
  await openPaired("/", {}, [group()]);

  expect(await screen.findByLabelText("Launch room, group chat")).toBeTruthy();
  await fireEvent.press(screen.getByLabelText("Group chats"));
  expect(screen.queryByLabelText("Launch room, group chat")).toBeNull();
  await fireEvent.press(screen.getByLabelText("Group chats"));

  expect(await screen.findByLabelText("Launch room, group chat")).toBeTruthy();
});
