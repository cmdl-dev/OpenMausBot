// A server of the person's own on another machine, their computer lent to it with its apps and screen through this
// computer's real lending (electron/computer-sharing.mjs): a bot asked to use their computer hears that shared_computer
// reaches it, and select_computer's this computer says it is the server, not theirs. Disposable homes; no network.
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createComputerSharing } from "../electron/computer-sharing.mjs";
import { launchOwnHomeFixture, type OwnHomeFixture, type OwnServer } from "../scripts/testing/own-home-fixture.ts";
import { deviceWord, type LentPlatform } from "./lent-computers.ts";
import { hostTimeout } from "./testing/host-timeout.ts";

let fx: OwnHomeFixture;
let garage: OwnServer;
let dump = "", release = "";
const proxies: ChildProcess[] = [];

beforeAll(async () => {
  fx = await launchOwnHomeFixture();
  dump = join(fx.root, "garage-turn.json");
  release = join(fx.root, "garage-release");
  garage = await fx.addServer("Garage server", { FAKE_CLAUDE_DUMP: dump, FAKE_CLAUDE_MODE: "hang", FAKE_CLAUDE_RELEASE: release });
}, hostTimeout(120_000));
afterAll(async () => {
  for (const proxy of proxies) proxy.kill();
  if (release) writeFileSync(release, "");
  await fx?.close();
});

type Turn = { systemPrompt?: string; mcpConfig: { mcpServers: { agents: { command: string; args: string[]; env: Record<string, string> } } } };

async function agentsCall(agents: Turn["mcpConfig"]["mcpServers"]["agents"]) {
  const proxy = spawn(agents.command, agents.args, { env: { PATH: process.env.PATH, HOME: fx.root, ...agents.env }, stdio: ["pipe", "pipe", "pipe"] });
  proxies.push(proxy);
  const replies = new Map<number, (value: any) => void>();
  createInterface({ input: proxy.stdout! }).on("line", (line) => { const msg = JSON.parse(line); replies.get(msg.id)?.(msg.result); replies.delete(msg.id); });
  let next = 0;
  const request = (method: string, params: unknown): Promise<any> => new Promise((resolve) => {
    const id = ++next; replies.set(id, resolve);
    proxy.stdin!.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
  });
  await request("initialize", { protocolVersion: "2024-11-05" });
  return (name: string, args: unknown = {}) => request("tools/call", { name, arguments: args });
}

it("a bot asked to use the person's lent computer is sent to shared_computer, never the server's own select_computer", async () => {
  const sharing = createComputerSharing({ file: join(fx.root, "computer-sharing.json"), fetch: fx.windowFetch, environments: () => [garage.place],
    home: mkdtempSync(join(fx.root, "lent-")), screen: () => true, cuaConnection: async () => null });
  try {
    sharing.start({ maintainer: false });
    await sharing.lendOwn(garage.place, { computer: true });
    await expect.poll(async () => ((await garage.as("GET", "/api/shared-computers")).body?.computers ?? []).length, { timeout: 30_000, interval: 250 }).toBe(1);

    const bot = (await garage.as("POST", "/api/bots", { name: "Helper", modelSelection: { instanceId: "claude", model: "claude-sonnet-5" } })).body.bot as { id: string; threadId: string };
    expect((await garage.as("POST", `/api/bots/${bot.id}/messages`, { text: "Use computer use on my computer and open the subscriptions page.", threadId: bot.threadId })).status).toBe(202);
    await expect.poll(() => {
      if (!existsSync(dump)) return false;
      try { return (JSON.parse(readFileSync(dump, "utf8")) as Turn).mcpConfig.mcpServers.agents.env.OMB_BOT_ID === bot.id; } catch { return false; }
    }, { timeout: 30_000, interval: 100 }).toBe(true);
    const turn = JSON.parse(readFileSync(dump, "utf8")) as Turn;

    const device = deviceWord(process.platform as LentPlatform);
    expect(turn.systemPrompt).toMatch(new RegExp(`Their ${device} \\([^)]+\\) is reached only through shared_computer, never select_computer`, "u"));
    expect(turn.systemPrompt).not.toContain("this computer is the user's host");

    const call = await agentsCall(turn.mcpConfig.mcpServers.agents);
    const listed = JSON.parse((await call("list_shared_computers")).content[0].text) as { computers: Array<{ scopes?: { screen?: boolean } }> };
    expect(listed.computers).toHaveLength(1);
    const places = (await call("select_computer")).content[0].text;
    const local = (JSON.parse(places) as { options: Array<{ surface: string; available: boolean; reason?: string }> }).options.find((option) => option.surface === "local");
    expect(local?.available).toBe(false);
    expect(local?.reason).toMatch(new RegExp(`^This computer is the machine this server runs on, not their ${device} \\([^)]+\\)\\. Their ${device} \\([^)]+\\) is reached only through shared_computer: call list_shared_computers`, "u"));
  } finally {
    writeFileSync(release, "");
    sharing.close();
  }
}, hostTimeout(180_000));
