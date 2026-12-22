import type { CSSProperties } from "react";
import type { RoomBox } from "../types";

/** Size of the drawing (scripts/draw-room.py) that every `box` refers to. */
const SCENE_W = 480;
const SCENE_H = 256;

/** Turns pixels of the drawing into percentages of the scene. */
export const place = ([x, y, w, h]: RoomBox): CSSProperties => ({
  left: `${(x / SCENE_W) * 100}%`,
  top: `${(y / SCENE_H) * 100}%`,
  width: `${(w / SCENE_W) * 100}%`,
  height: `${(h / SCENE_H) * 100}%`,
});
