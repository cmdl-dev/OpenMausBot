import { columnButtons, type ColumnState } from "@/state/column-buttons";

const folded: ColumnState = { path: "/", wide: false, listOpen: false, wantsSearch: true, searching: false, keyboard: false };
const unfolded: ColumnState = { path: "/chat/lease", wide: true, listOpen: true, wantsSearch: true, searching: false, keyboard: false };

describe("folded", () => {
  test("the chats list shows New chat, Inbox and Search under the clock", () => {
    expect(columnButtons(folded)).toEqual(["new-chat", "inbox", "search"]);
  });

  test("a chat, which has no list to search, shows New chat and Inbox", () => {
    expect(columnButtons({ ...folded, path: "/chat/lease", wantsSearch: false })).toEqual(["new-chat", "inbox"]);
  });

  test("in Settings, New chat becomes Pair a new computer", () => {
    expect(columnButtons({ ...folded, path: "/settings" })).toEqual(["pair", "inbox", "search"]);
    expect(columnButtons({ ...folded, path: "/computers", wantsSearch: false })).toEqual(["pair", "inbox"]);
    expect(columnButtons({ ...folded, path: "/vault/add", wantsSearch: false })).toEqual(["pair", "inbox"]);
  });

  test("Automations and Apps have no lead button, only Inbox", () => {
    expect(columnButtons({ ...folded, path: "/automations", wantsSearch: false })).toEqual(["inbox"]);
    expect(columnButtons({ ...folded, path: "/apps", wantsSearch: false })).toEqual(["inbox"]);
  });

  test("while searching, Inbox and Search give way to Close search and Hide keyboard", () => {
    expect(columnButtons({ ...folded, searching: true, keyboard: true })).toEqual(["new-chat", "close-search", "hide-keyboard"]);
    expect(columnButtons({ ...folded, path: "/settings", searching: true })).toEqual(["pair", "close-search", "hide-keyboard"]);
  });

  test("typing in a chat adds Hide keyboard under Inbox", () => {
    expect(columnButtons({ ...folded, path: "/chat/lease", wantsSearch: false, keyboard: true })).toEqual(["new-chat", "inbox", "hide-keyboard"]);
  });
});

describe("unfolded", () => {
  test("with the list open, the search lives at the list's foot, so the column shows New chat and Inbox", () => {
    expect(columnButtons(unfolded)).toEqual(["new-chat", "inbox"]);
  });

  test("with the list hidden, Search comes back under Inbox", () => {
    expect(columnButtons({ ...unfolded, listOpen: false })).toEqual(["new-chat", "inbox", "search"]);
  });

  test("searching with the list hidden shows Close search and Hide keyboard", () => {
    expect(columnButtons({ ...unfolded, listOpen: false, searching: true })).toEqual(["new-chat", "close-search", "hide-keyboard"]);
  });

  test("searching from the open list leaves the column alone; the field has its own close button", () => {
    expect(columnButtons({ ...unfolded, searching: true, keyboard: true })).toEqual(["new-chat", "inbox"]);
  });

  test("typing in the chat adds Hide keyboard under Inbox", () => {
    expect(columnButtons({ ...unfolded, keyboard: true })).toEqual(["new-chat", "inbox", "hide-keyboard"]);
  });

  test("in Settings, New chat becomes Pair a new computer", () => {
    expect(columnButtons({ ...unfolded, path: "/settings" })).toEqual(["pair", "inbox"]);
    expect(columnButtons({ ...unfolded, path: "/settings", listOpen: false })).toEqual(["pair", "inbox", "search"]);
  });

  test("Automations and Apps have no lead button, only Inbox", () => {
    expect(columnButtons({ ...unfolded, path: "/automations" })).toEqual(["inbox"]);
    expect(columnButtons({ ...unfolded, path: "/apps" })).toEqual(["inbox"]);
  });
});
