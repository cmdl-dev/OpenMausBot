import { router, type Href } from "expo-router";
import { ChevronDown, ChevronRight, Ellipsis, Folder, FolderPlus, Plus, Users, type LucideIcon } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Avatar } from "@/components/avatar";
import { StatusDot } from "@/components/status";
import { Txt } from "@/components/text";
import { useBotCommands } from "@/state/bot-commands";
import { ago, type BotSection, type BotView, type FolderView, type GroupView, type ThreadView } from "@/state/views";
import { useWorld } from "@/state/world";
import { colors, radius, size, space } from "@/theme";

const THREADS_SHOWN = 8;
const GROUP_CHATS = "Group chats";

export function ChatsList({ query, onGo }: { query: string; onGo: (href: Href) => void }) {
  const world = useWorld();
  const commands = useBotCommands();
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const [groupsFolded, setGroupsFolded] = useState(false);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());

  const threadsOf = (bot: BotView) => world.threads.filter((thread) => thread.botId === bot.id);
  const needle = query.trim().toLowerCase();
  const found = needle
    ? world.threads.filter((thread) => thread.title.toLowerCase().includes(needle) || (world.bot(thread.botId)?.name.toLowerCase().includes(needle) ?? false))
    : null;

  function openBot(bot: BotView) {
    const latest = threadsOf(bot)[0]?.id ?? bot.threadId;
    if (latest) onGo({ pathname: "/chat/[id]", params: { id: latest } });
    else onGo({ pathname: "/new", params: { bot: bot.id } });
  }

  async function newThread(bot: BotView, folderId?: string) {
    const href = await commands.newThread(bot, folderId);
    if (href) onGo(href);
  }

  function flip(set: ReadonlySet<string>, key: string): ReadonlySet<string> {
    const next = new Set(set);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    return next;
  }

  const groupsFound = needle ? world.groups.filter((group) => group.name.toLowerCase().includes(needle)) : world.groups;
  const memberNames = (group: GroupView) => group.memberIds.flatMap((memberId) => world.bot(memberId)?.name ?? []).join(", ");
  const groupRows = groupsFound.map((group) => (
    <GroupRow key={group.id} group={group} members={memberNames(group)} onPress={() => onGo({ pathname: "/chat/[id]", params: { id: group.threadId } })} />
  ));

  if (found) {
    return found.length || groupsFound.length ? (
      <View style={styles.results}>
        {groupRows}
        {found.map((thread) => (
          <ThreadRow key={thread.id} thread={thread} onPress={() => onGo({ pathname: "/chat/[id]", params: { id: thread.id } })} />
        ))}
      </View>
    ) : (
      <Txt variant="subhead" tone="tertiary" style={styles.noResults}>
        No chats match.
      </Txt>
    );
  }

  return (
    <View>
      {world.sections.map((section: BotSection) => {
        const folded = collapsed.has(section.name);
        const Chevron = folded ? ChevronRight : ChevronDown;
        return (
          <View key={section.name}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={section.name}
              accessibilityState={{ expanded: !folded }}
              onPress={() => setCollapsed((current) => flip(current, section.name))}
              style={styles.sectionHeader}
            >
              <Txt variant="overline" tone="secondary" style={styles.fill}>
                {section.name}
              </Txt>
              <Chevron size={14} color={colors.text3} strokeWidth={size.iconStroke} />
            </Pressable>
            {folded
              ? null
              : section.bots.map((bot) => (
                  <BotRow
                    key={bot.id}
                    bot={bot}
                    threads={threadsOf(bot)}
                    open={expanded.has(bot.id)}
                    onToggle={() => setExpanded((current) => flip(current, bot.id))}
                    onOpen={() => openBot(bot)}
                    onOpenThread={(threadId) => onGo({ pathname: "/chat/[id]", params: { id: threadId } })}
                    onNewThread={(folderId) => void newThread(bot, folderId)}
                    onNewFolder={() => router.push({ pathname: "/sheets/new-folder", params: { bot: bot.id } })}
                    onMore={() => router.push({ pathname: "/sheets/bot-menu", params: { bot: bot.id } })}
                  />
                ))}
          </View>
        );
      })}
      {groupRows.length ? (
        <View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={GROUP_CHATS}
            accessibilityState={{ expanded: !groupsFolded }}
            onPress={() => setGroupsFolded((folded) => !folded)}
            style={styles.sectionHeader}
          >
            <Txt variant="overline" tone="secondary" style={styles.fill}>
              {GROUP_CHATS}
            </Txt>
            {groupsFolded ? (
              <ChevronRight size={14} color={colors.text3} strokeWidth={size.iconStroke} />
            ) : (
              <ChevronDown size={14} color={colors.text3} strokeWidth={size.iconStroke} />
            )}
          </Pressable>
          {groupsFolded ? null : groupRows}
        </View>
      ) : null}
    </View>
  );
}

function GroupRow({ group, members, onPress }: { group: GroupView; members: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${group.name}, group chat`}
      onPress={onPress}
      style={({ pressed }) => [styles.groupRow, pressed && styles.pressed]}
    >
      <View style={styles.groupIcon}>
        <Users size={16} color={colors.text2} strokeWidth={size.iconStroke} />
      </View>
      <View style={styles.fill}>
        <Txt variant="callout" weight={group.unread ? "600" : "500"} numberOfLines={1}>
          {group.name}
        </Txt>
        {members ? (
          <Txt variant="caption" weight="400" tone="tertiary" numberOfLines={1}>
            {members}
          </Txt>
        ) : null}
      </View>
    </Pressable>
  );
}

function BotRow({
  bot,
  threads,
  open,
  onToggle,
  onOpen,
  onOpenThread,
  onNewThread,
  onNewFolder,
  onMore,
}: {
  bot: BotView;
  threads: ThreadView[];
  open: boolean;
  onToggle: () => void;
  onOpen: () => void;
  onOpenThread: (threadId: string) => void;
  onNewThread: (folderId?: string) => void;
  onNewFolder: () => void;
  onMore: () => void;
}) {
  const Chevron = open ? ChevronDown : ChevronRight;
  const folders = bot.folders ?? [];
  const loose = threads.filter((thread) => !thread.folderId || !folders.some((folder) => folder.id === thread.folderId));
  return (
    <View>
      <View style={styles.botRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={open ? `Hide ${bot.name}'s threads` : `Show ${bot.name}'s threads`}
          accessibilityState={{ expanded: open }}
          hitSlop={6}
          onPress={onToggle}
          style={styles.chevron}
        >
          <Chevron size={14} color={colors.text3} strokeWidth={size.iconStroke} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${bot.name}, ${bot.state.label}`}
          accessibilityHint="Opens its latest thread. Long press for more."
          onPress={onOpen}
          onLongPress={onMore}
          style={({ pressed }) => [styles.botMain, pressed && styles.pressed]}
        >
          <Avatar bot={bot} label={bot.glyph} tint={bot.tint} size="sm" />
          <View style={styles.fill}>
            <View style={styles.nameLine}>
              <Txt variant="callout" weight="600" numberOfLines={1} style={styles.shrink}>
                {bot.name}
              </Txt>
              <StatusDot tone={bot.state.tone} />
            </View>
            {bot.role ? (
              <Txt variant="caption" weight="400" tone="tertiary" numberOfLines={1}>
                {bot.role}
              </Txt>
            ) : null}
          </View>
        </Pressable>
        <RowButton icon={Plus} label={`New thread with ${bot.name}`} onPress={() => onNewThread()} />
        <RowButton icon={FolderPlus} label={`New folder for ${bot.name}`} onPress={onNewFolder} />
        <RowButton icon={Ellipsis} label={`More for ${bot.name}`} onPress={onMore} />
      </View>
      {open ? (
        <View style={styles.threads}>
          {folders.map((folder) => (
            <FolderBlock
              key={folder.id}
              folder={folder}
              threads={threads.filter((thread) => thread.folderId === folder.id)}
              onOpenThread={onOpenThread}
              onNewThread={() => onNewThread(folder.id)}
            />
          ))}
          {loose.slice(0, THREADS_SHOWN).map((thread) => (
            <ThreadRow key={thread.id} thread={thread} onPress={() => onOpenThread(thread.id)} />
          ))}
          {threads.length === 0 ? (
            <Txt variant="footnote" tone="tertiary" style={styles.noThreads}>
              No threads yet.
            </Txt>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function FolderBlock({
  folder,
  threads,
  onOpenThread,
  onNewThread,
}: {
  folder: FolderView;
  threads: ThreadView[];
  onOpenThread: (threadId: string) => void;
  onNewThread: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View>
      <View style={styles.folderRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          onPress={() => setOpen((value) => !value)}
          style={styles.folderMain}
        >
          {folder.emoji ? <Txt variant="callout">{folder.emoji}</Txt> : <Folder size={16} color={colors.text2} strokeWidth={size.iconStroke} />}
          <Txt variant="subhead" numberOfLines={1} style={styles.fill}>
            {folder.name}
          </Txt>
          <Txt variant="caption" weight="400" tone="tertiary">
            {threads.length}
          </Txt>
        </Pressable>
        <RowButton icon={Plus} label={`New thread in ${folder.name}`} onPress={onNewThread} />
      </View>
      {open ? (
        <View style={styles.folderThreads}>
          {threads.map((thread) => (
            <ThreadRow key={thread.id} thread={thread} onPress={() => onOpenThread(thread.id)} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function ThreadRow({ thread, onPress }: { thread: ThreadView; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.thread, pressed && styles.pressed]}>
      <Txt variant="subhead" weight={thread.unread ? "600" : "400"} numberOfLines={1} style={styles.threadTitle}>
        {thread.title}
      </Txt>
      {thread.openedBy ? (
        <Txt variant="caption" weight="400" tone="tertiary" numberOfLines={1} style={styles.openedBy}>
          opened by {thread.openedBy}
        </Txt>
      ) : null}
      {thread.at ? (
        <Txt variant="caption" weight="400" tone="tertiary">
          {ago(thread.at)}
        </Txt>
      ) : null}
    </Pressable>
  );
}

function RowButton({ icon: Icon, label, onPress }: { icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={4} onPress={onPress} style={({ pressed }) => [styles.rowButton, pressed && styles.pressed]}>
      <Icon size={17} color={colors.text2} strokeWidth={size.iconStroke} />
    </Pressable>
  );
}


const styles = StyleSheet.create({
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  results: { marginHorizontal: space[2] },
  noResults: { paddingHorizontal: space[4], paddingTop: space[2] },
  sectionHeader: { flexDirection: "row", alignItems: "center", minHeight: size.tap, paddingHorizontal: space[4], paddingTop: space[3] },
  pressed: { backgroundColor: colors.surface2 },
  groupRow: { flexDirection: "row", alignItems: "center", gap: space[2], marginHorizontal: space[1], paddingHorizontal: space[2], minHeight: 52, borderRadius: radius.md },
  groupIcon: { width: size.avatarSm, height: size.avatarSm, borderRadius: radius.sm, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface2 },
  botRow: { flexDirection: "row", alignItems: "center", marginHorizontal: space[1], minHeight: 52 },
  chevron: { width: 22, height: size.tap, alignItems: "center", justifyContent: "center" },
  botMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: space[2], paddingVertical: space[1], paddingHorizontal: space[1], borderRadius: radius.md },
  nameLine: { flexDirection: "row", alignItems: "center", gap: 6 },
  rowButton: { width: 32, height: 36, borderRadius: radius.sm, alignItems: "center", justifyContent: "center" },
  threads: { marginLeft: space[8], marginRight: space[2], marginBottom: space[2] },
  folderRow: { flexDirection: "row", alignItems: "center" },
  folderMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 36, paddingHorizontal: space[2] },
  folderThreads: { marginLeft: space[4] },
  thread: { flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 36, paddingHorizontal: space[2], borderRadius: radius.sm },
  threadTitle: { flexShrink: 1 },
  openedBy: { flexShrink: 1, maxWidth: "40%" },
  noThreads: { paddingHorizontal: space[2], paddingVertical: space[2] },
});
