import type { ReactNode } from "react";
import dayImage from "../assets/room/room-day.png";
import nightImage from "../assets/room/room-night.png";
import type { ClusterSummary, RoomObject } from "../types";
import { place } from "../utils/roomPlace";
import "../styles/room.css";

const LEDS_PER_ROW = 5;

type RoomNode = ClusterSummary["infrastructure"]["nodes"][number];

interface RoomSceneProps {
  /** Left out where the picture is only decoration. */
  altNight?: string;
  altDay?: string;
  children?: ReactNode;
}

/** The room at night or by day, following the real sky (<html data-sky>). */
export const RoomScene = ({ altNight = "", altDay = "", children }: RoomSceneProps) => (
  <div className="room-scene">
    <img className="room-scene__night" src={nightImage} alt={altNight} width={1920} height={1024} />
    <img className="room-scene__day" src={dayImage} alt={altDay} width={1920} height={1024} />
    {children}
  </div>
);

interface ServerLightsProps {
  servers: Pick<RoomObject, "box" | "node">[];
  nodes: { id: string; workloads: Pick<RoomNode["workloads"][number], "kind" | "vmid" | "status">[] }[];
}

/** One light per guest on the front of each machine. */
export const ServerLights = ({ servers, nodes }: ServerLightsProps) => (
  <div aria-hidden="true">
    {servers.flatMap(({ box: [x, y], node: id }) =>
      (nodes.find((node) => node.id === id)?.workloads ?? [])
        .filter((wl) => wl.kind !== "baremetal")
        .map((wl, i) => (
          <span
            key={`${id}-${wl.vmid}`}
            // Every fourth light has no blink rule on purpose: it stays steady.
            className={`room-led room-led--${wl.status} room-led--beat${i % 4}`}
            style={place([
              x + 6 + (i % LEDS_PER_ROW) * 5,
              y + 22 + Math.floor(i / LEDS_PER_ROW) * 6,
              3,
              3,
            ])}
          />
        )),
    )}
  </div>
);
