import React from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colorTokens } from "./theme";

export type IconName =
  | "home"
  | "treatment"
  | "ponds"
  | "alerts"
  | "insights"
  | "settings"
  | "water"
  | "fish"
  | "edit"
  | "back"
  | "sensor"
  | "camera";

export function Icon({
  name,
  size = 22,
  color = colorTokens.blue,
  strokeWidth = 1.8,
}: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const common = {
    fill: "none",
    stroke: color,
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no">
      {name === "home" ? (
        <Path {...common} d="m3.5 10 8.5-7 8.5 7v9a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3.5 19v-9Zm5 10.5v-7h7v7" />
      ) : null}
      {name === "treatment" ? (
        <>
          <Path {...common} d="M12 2.8S5.7 9.6 5.7 14.4a6.3 6.3 0 1 0 12.6 0C18.3 9.6 12 2.8 12 2.8Z" />
          <Path {...common} d="M8.8 15.2c1.9 1.5 4.5 1.5 6.4 0" />
        </>
      ) : null}
      {name === "ponds" ? (
        <>
          <Path {...common} d="M3 8.5c2.2-1.8 4.4-1.8 6.6 0s4.4 1.8 6.6 0 3.8-1.8 5.8-.5" />
          <Path {...common} d="M3 14c2.2-1.8 4.4-1.8 6.6 0s4.4 1.8 6.6 0 3.8-1.8 5.8-.5" />
          <Path {...common} d="M4 20h16" />
        </>
      ) : null}
      {name === "alerts" ? (
        <>
          <Path {...common} d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
          <Circle cx="19" cy="5" r="2" fill={color} stroke="none" />
        </>
      ) : null}
      {name === "insights" ? (
        <>
          <Path {...common} d="M4 20V4m0 16h17" />
          <Rect x="7" y="12" width="3" height="6" rx="1" fill={color} stroke="none" />
          <Rect x="13" y="8" width="3" height="10" rx="1" fill={color} stroke="none" />
          <Rect x="19" y="5" width="3" height="13" rx="1" fill={color} stroke="none" />
        </>
      ) : null}
      {name === "settings" ? (
        <>
          <Circle {...common} cx="12" cy="12" r="3.2" />
          <Path
            {...common}
            strokeWidth={strokeWidth + 0.2}
            d="M10.2 2.8h3.6l.5 2.4c.6.2 1.2.4 1.7.7l2.2-1.1 2.5 4.3-1.8 1.7a7 7 0 0 1 0 2.4l1.8 1.7-2.5 4.3-2.2-1.1c-.5.3-1.1.5-1.7.7l-.5 2.4h-3.6l-.5-2.4c-.6-.2-1.2-.4-1.7-.7l-2.2 1.1-2.5-4.3 1.8-1.7a7 7 0 0 1 0-2.4L3.3 9.1l2.5-4.3L8 5.9c.5-.3 1.1-.5 1.7-.7l.5-2.4Z"
          />
        </>
      ) : null}
      {name === "water" ? (
        <>
          <Path {...common} d="M12 2.7S5.4 10 5.4 14.8a6.6 6.6 0 1 0 13.2 0C18.6 10 12 2.7 12 2.7Z" />
          <Path {...common} d="M8.8 15.4c1.6 1.3 4.8 1.3 6.4 0" />
        </>
      ) : null}
      {name === "fish" ? (
        <>
          <Path {...common} d="M3 12c3.1-4.1 7.4-5.7 12.3-3.8 1.6.6 3.4 1.8 5.7 3.8-2.3 2-4.1 3.2-5.7 3.8C10.4 17.7 6.1 16.1 3 12Z" />
          <Path {...common} d="m3 12-2-3v6l2-3Zm12-3.8 2.2 3.8-2.2 3.8" />
          <Circle cx="12" cy="11" r=".8" fill={color} stroke="none" />
        </>
      ) : null}
      {name === "edit" ? <Path {...common} d="m4 16.8-.8 4 4-.8L20 7.2 16.8 4 4 16.8Zm10.8-10.8L18 9.2" /> : null}
      {name === "back" ? <Path {...common} d="m14.5 5-7 7 7 7M8 12h12" /> : null}
      {name === "sensor" ? (
        <>
          <Circle {...common} cx="12" cy="12" r="8.5" />
          <Path {...common} d="M12 12 16.4 8M12 12v5" />
          <Circle cx="12" cy="12" r="1" fill={color} stroke="none" />
        </>
      ) : null}
      {name === "camera" ? (
        <>
          <Path {...common} d="M4 7.5h3l1.4-2h7.2l1.4 2h3A1.5 1.5 0 0 1 21.5 9v9a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5Z" />
          <Circle {...common} cx="12" cy="13.5" r="3.5" />
        </>
      ) : null}
    </Svg>
  );
}
