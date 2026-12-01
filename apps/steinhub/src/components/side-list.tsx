import type { Href } from "expo-router";
import { Search, X } from "lucide-react-native";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { ListColumnProvider, useChrome } from "@/components/chrome";
import { Txt } from "@/components/text";
import { colors, layout, motion, radius, size, space, type } from "@/theme";

export interface ListSearch {
  prompt: string;
  query: string;
  setQuery: (query: string) => void;
  searching: boolean;
  start: () => void;
  stop: () => void;
}

const ListSearchContext = createContext<ListSearch | null>(null);

export function useListSearch(): ListSearch | null {
  return useContext(ListSearchContext);
}

function useKeyboardShown(): boolean {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener("keyboardWillShow", () => setShown(true));
    const hide = Keyboard.addListener("keyboardWillHide", () => setShown(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return shown;
}

function SearchInput({ search, autoFocus = false }: { search: ListSearch; autoFocus?: boolean }) {
  return (
    <View style={styles.field}>
      <Search size={20} color={colors.text2} strokeWidth={size.iconStroke} />
      <TextInput
        autoFocus={autoFocus}
        accessibilityLabel={search.prompt}
        placeholder={search.prompt}
        placeholderTextColor={colors.text3}
        selectionColor={colors.text}
        style={styles.input}
        value={search.query}
        onChangeText={search.setQuery}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
    </View>
  );
}

function SearchLauncher({ search }: { search: ListSearch }) {
  return (
    <Pressable accessibilityRole="search" accessibilityLabel={search.prompt} onPress={search.start} style={styles.field}>
      <Search size={20} color={colors.text2} strokeWidth={size.iconStroke} />
      <Txt variant="body" tone={search.query ? "primary" : "tertiary"} numberOfLines={1} style={styles.fill}>
        {search.query || search.prompt}
      </Txt>
    </Pressable>
  );
}

function SearchField({ search, closeButton }: { search: ListSearch; closeButton: boolean }) {
  const { sideColumn } = useChrome();
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardShown();
  return (
    <KeyboardAvoidingView pointerEvents="box-none" style={StyleSheet.absoluteFill} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View pointerEvents="none" style={styles.fill} />
      <View style={[styles.fieldRow, { paddingRight: sideColumn + space[3], paddingBottom: (keyboard ? 0 : insets.bottom) + space[2] }]}>
        <View style={styles.fill}>
          <SearchInput search={search} autoFocus />
        </View>
        {closeButton ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Close search" onPress={search.stop} hitSlop={4} style={styles.close}>
            <X size={size.icon + 2} color={colors.text} strokeWidth={size.iconStroke} />
          </Pressable>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

export interface SideListProps {
  title: string;
  prompt: string;
  renderList: (query: string, onGo: (href: Href) => void) => ReactNode;
  onGo: (href: Href) => void;
  children: ReactNode;
}

export function WithSideList({ title, prompt, renderList, onGo, children }: SideListProps) {
  const { wide } = useChrome();
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const search: ListSearch = {
    prompt,
    query,
    setQuery,
    searching,
    start: () => setSearching(true),
    stop: () => {
      Keyboard.dismiss();
      setQuery("");
      setSearching(false);
    },
  };
  const emptySearch = searching && !query.trim();
  useEffect(() => {
    if (!emptySearch) return;
    const hide = Keyboard.addListener("keyboardWillHide", () => setSearching(false));
    return () => hide.remove();
  }, [emptySearch]);

  return (
    <ListColumnProvider value={{ open, toggle: () => setOpen((value) => !value) }}>
      <ListSearchContext.Provider value={search}>
        <View style={styles.row}>
          {wide ? (
            <SlidingColumn open={open}>
              <SafeAreaView style={styles.fill} edges={["top", "bottom"]}>
                <View style={styles.fill}>
                  <Txt variant="display" style={styles.title}>
                    {title}
                  </Txt>
                  <ScrollView style={styles.fill} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    {renderList(query, onGo)}
                  </ScrollView>
                  <View style={styles.columnSearch}>
                    <SearchLauncher search={search} />
                  </View>
                </View>
              </SafeAreaView>
            </SlidingColumn>
          ) : null}
          <View style={styles.fill}>{children}</View>
        </View>
        {searching ? <SearchField search={search} closeButton={wide && open} /> : null}
      </ListSearchContext.Provider>
    </ListColumnProvider>
  );
}

function SlidingColumn({ open, children }: { open: boolean; children: ReactNode }) {
  const shown = useRef(new Animated.Value(open ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(shown, { toValue: open ? 1 : 0, duration: motion.durSlow, easing: Easing.bezier(...motion.easing), useNativeDriver: false }).start();
  }, [open, shown]);
  const width = shown.interpolate({ inputRange: [0, 1], outputRange: [0, layout.listColumn] });
  const translateX = shown.interpolate({ inputRange: [0, 1], outputRange: [-layout.listColumn, 0] });
  return (
    <Animated.View style={[styles.clip, { width }]}>
      <Animated.View style={[styles.list, { transform: [{ translateX }] }]}>{children}</Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: "row", backgroundColor: colors.bg },
  fill: { flex: 1 },
  clip: { overflow: "hidden" },
  list: { flex: 1, width: layout.listColumn, backgroundColor: colors.bgRaised, borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: colors.border },
  title: { paddingHorizontal: space[4], paddingTop: space[4], paddingBottom: space[2] },
  content: { paddingBottom: space[6] },
  fieldRow: { paddingLeft: space[3], flexDirection: "row", alignItems: "center", gap: space[3] },
  close: {
    width: size.composer,
    height: size.composer,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface1,
    borderWidth: 1,
    borderColor: colors.border,
  },
  columnSearch: { paddingHorizontal: space[3], paddingTop: space[2], paddingBottom: space[2] },
  field: {
    height: size.composer,
    borderRadius: radius.pill,
    backgroundColor: colors.surface1,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    paddingHorizontal: space[4],
  },
  input: { fontSize: type.body.fontSize, flex: 1, alignSelf: "stretch", color: colors.text, paddingVertical: 0 },
});
