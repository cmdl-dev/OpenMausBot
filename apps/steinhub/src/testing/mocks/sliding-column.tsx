import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

/** Reanimated 4.7's jest build needs a DOM; the column's slide is checked on a device. */
export function ListSlideProvider({ children }: { open: boolean; children: ReactNode }) {
  return children;
}

export function SlidePane({ children }: { children: ReactNode }) {
  return <View style={{ flex: 1 }}>{children}</View>;
}

export function SlidingColumn({ open, children }: { open: boolean; children: ReactNode }) {
  return open ? <View>{children}</View> : null;
}

export function Slide({ style, children }: { share: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return <View style={style}>{children}</View>;
}
