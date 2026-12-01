import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Keyboard, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useChrome } from "@/components/chrome";
import { LinkBanner } from "@/components/notice";
import { useListSearch } from "@/components/side-list";
import { colors, space } from "@/theme";

export interface ScreenProps {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
  /** Pull to refresh: what it calls, and whether a refresh is under way. */
  refresh?: { refreshing: boolean; onRefresh: () => void };
  /** The footer floats over the content, which scrolls behind it; end a scrolling list with FooterSpace to clear it. */
  floatingFooter?: boolean;
}

const FooterInsetContext = createContext(0);

/** How far a control floating over the content must sit up to clear a floating footer. */
export function useFooterInset(): number {
  return useContext(FooterInsetContext);
}

export function FooterSpace() {
  return <View style={{ height: useContext(FooterInsetContext) }} />;
}

export function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const show = Keyboard.addListener("keyboardWillShow", (event) => setHeight(event.endCoordinates.height));
    const hide = Keyboard.addListener("keyboardWillHide", () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return height;
}

export function Screen({ header, footer, children, scroll = true, refresh, floatingFooter = false }: ScreenProps) {
  const { sideColumn } = useChrome();
  const insets = useSafeAreaInsets();
  const searching = useListSearch()?.searching ?? false;
  const keyboard = useKeyboardHeight();
  const lift = searching ? 0 : Math.max(0, keyboard - insets.bottom);
  const [footerHeight, setFooterHeight] = useState(0);
  return (
    <SafeAreaView style={[styles.safe, { paddingRight: sideColumn }]} edges={["top", "bottom"]}>
      {header}
      <View style={[styles.fill, { paddingBottom: lift }]}>
        <LinkBanner />
        <FooterInsetContext.Provider value={floatingFooter ? footerHeight : 0}>
          {scroll ? (
            <ScrollView
              style={styles.fill}
              contentContainerStyle={styles.content}
              keyboardDismissMode="interactive"
              refreshControl={refresh ? <RefreshControl refreshing={refresh.refreshing} onRefresh={refresh.onRefresh} tintColor={colors.text2} /> : undefined}
            >
              {children}
            </ScrollView>
          ) : (
            children
          )}
        </FooterInsetContext.Provider>
        {floatingFooter ? (
          <View pointerEvents="box-none" style={[styles.floating, { bottom: lift }]} onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}>
            {footer}
          </View>
        ) : (
          footer
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  fill: { flex: 1 },
  content: { paddingBottom: space[8] },
  floating: { position: "absolute", left: 0, right: 0, bottom: 0 },
});
