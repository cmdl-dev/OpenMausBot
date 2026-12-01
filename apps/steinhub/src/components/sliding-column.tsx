import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors, layout, motion } from "@/theme";

interface ListSlide {
  /** 1 with the list in view, 0 with it hidden; animates between them. */
  shown: SharedValue<number>;
  /** Whether the page beside the list is laid out to make room for it. */
  laidOpen: boolean;
}

const ListSlideContext = createContext<ListSlide | null>(null);

/**
 * Animating a layout prop on the UI thread commits a shadow tree whose ScrollView state is stale, which resets
 * every scroll position under it (Reanimated 4.7, Fabric). So the page is laid out once per toggle and everything
 * moves by transform only.
 */
export function ListSlideProvider({ open, children }: { open: boolean; children: ReactNode }) {
  const shown = useSharedValue(open ? 1 : 0);
  const [laidOpen, setLaidOpen] = useState(open);
  useEffect(() => {
    if (!open) setLaidOpen(false);
    shown.value = withTiming(open ? 1 : 0, { duration: motion.durSlow, easing: Easing.bezier(...motion.easing) }, (finished) => {
      if (finished && open) scheduleOnRN(setLaidOpen, true);
    });
  }, [open, shown]);
  return <ListSlideContext.Provider value={{ shown, laidOpen }}>{children}</ListSlideContext.Provider>;
}

/**
 * The page beside the list. A native stack screen clips to its bounds, so the page makes room for the list only once
 * the list has slid fully in over it, and gives the room back as soon as the list starts to leave.
 */
export function SlidePane({ children }: { children: ReactNode }) {
  const slide = useContext(ListSlideContext);
  return <View style={[styles.pane, { paddingLeft: slide?.laidOpen ? layout.listColumn : 0 }]}>{children}</View>;
}

export function SlidingColumn({ open, children }: { open: boolean; children: ReactNode }) {
  const slide = useContext(ListSlideContext);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: ((slide?.shown.value ?? 1) - 1) * layout.listColumn }] }));
  return (
    <Animated.View
      style={[styles.list, style]}
      pointerEvents={open ? "auto" : "none"}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? "auto" : "no-hide-descendants"}
    >
      {children}
    </Animated.View>
  );
}

/**
 * Moves with the list by `share` of its width: 1 for what sits at the page's left edge, ½ for a column centred in
 * the space beside the list.
 */
export function Slide({ share, style, children }: { share: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const slide = useContext(ListSlideContext);
  const laid = slide?.laidOpen ? 1 : 0;
  const moved = useAnimatedStyle(() => ({ transform: [{ translateX: slide ? (slide.shown.value - laid) * layout.listColumn * share : 0 }] }));
  return <Animated.View style={[style, moved]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  pane: { flex: 1 },
  list: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: layout.listColumn,
    backgroundColor: colors.bgRaised,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.border,
  },
});
