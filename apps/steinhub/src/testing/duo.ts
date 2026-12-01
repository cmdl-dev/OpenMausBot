import { Stack } from "expo-router";
import { createElement } from "react";
import { Dimensions } from "react-native";

/** The iPhone Duo's window in points, folded onto the cover screen or open on the inner one. Tests also report its 84 pt camera column as the right safe-area inset. */
export function useDuoWindow(pose: "folded" | "unfolded") {
  const original = Dimensions.get("window");
  const size = pose === "folded" ? { width: 466, height: 678 } : { width: 951, height: 669 };
  beforeEach(() => Dimensions.set({ window: { ...original, ...size }, screen: { ...original, ...size } }));
  afterEach(() => Dimensions.set({ window: original, screen: original }));
}

function Tabs() {
  return createElement(Stack, { screenOptions: { headerShown: false } });
}

export const duoApp = { appDir: "src/app", overrides: { "(tabs)/_layout": Tabs } };
