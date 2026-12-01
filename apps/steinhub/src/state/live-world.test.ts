import type { WireGroup } from "@openmausbot/phone-protocol/wire.ts";
import { emptyWorld, worldReducer } from "@/state/live-world";

function group(id: string, fields: Partial<WireGroup> = {}): WireGroup {
  return { id, threadId: `t-${id}`, name: id, memberIds: ["b1"], unread: false, working: false, busyBotId: null, createdAt: 1, ...fields } as unknown as WireGroup;
}

const withGroups = (...groups: WireGroup[]) => groups.reduce((world, entry) => worldReducer(world, { type: "frame", frame: { kind: "group", group: entry } }), emptyWorld);

test("a group frame adds a group chat, and a later one merges into it", () => {
  const world = worldReducer(withGroups(group("g1", { name: "Launch room" })), { type: "frame", frame: { kind: "group", group: { id: "g1", working: true, busyBotId: "b1" } as unknown as WireGroup } });

  expect(world.groups).toHaveLength(1);
  expect(world.groups[0]).toMatchObject({ name: "Launch room", working: true, busyBotId: "b1" });
});

test("group.deleted removes a group chat, and groups.order sorts them", () => {
  const world = withGroups(group("g1"), group("g2"), group("g3"));

  expect(worldReducer(world, { type: "frame", frame: { kind: "group.deleted", groupId: "g2" } }).groups.map((entry) => entry.id)).toEqual(["g1", "g3"]);
  expect(worldReducer(world, { type: "frame", frame: { kind: "groups.order", groupIds: ["g3", "g1", "g2"] } }).groups.map((entry) => entry.id)).toEqual(["g3", "g1", "g2"]);
});
