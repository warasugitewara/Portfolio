import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router";
import dayImage from "../assets/room/room-day.png";
import nightImage from "../assets/room/room-night.png";
import { useTheme } from "../hooks/useTheme";
import type { ClusterSummary, I18n, Language, RoomBox, RoomData, RoomObject } from "../types";
import { fillTemplate } from "../utils/fillTemplate";
import { pickFortune } from "../utils/fortune";
import { localizePath } from "../utils/langPath";
import { pickLang } from "../utils/pickLang";
import "../styles/room.css";

/** Size of the drawing (scripts/draw-room.py) that every `box` refers to. */
const SCENE_W = 480;
const SCENE_H = 256;

const LEDS_PER_ROW = 5;

/** Where each cable of the drawing leaves the shelf, and where it ends. */
const CABLES = [
  { x: 209, end: 67 },
  { x: 255, end: 67 },
  { x: 301, end: 79 },
];

const SNOWFLAKES = Array.from({ length: 34 }, (_, i) => ({
  left: (i * 37) % 97,
  top: ((i * 53) % 118) - 30,
  duration: 9 + ((i * 7) % 12),
  delay: -((i * 11) % 20),
  opacity: [1, 0.8, 0.55][i % 3],
}));

const place = ([x, y, w, h]: RoomBox): CSSProperties => ({
  left: `${(x / SCENE_W) * 100}%`,
  top: `${(y / SCENE_H) * 100}%`,
  width: `${(w / SCENE_W) * 100}%`,
  height: `${(h / SCENE_H) * 100}%`,
});

/** Leaves a pixel of air around an object so its outline does not touch it. */
const placeAround = ([x, y, w, h]: RoomBox) => place([x - 1, y - 1, w + 3, h + 2]);

type RoomNode = ClusterSummary["infrastructure"]["nodes"][number];

const guestsOf = (node: RoomNode) => node.workloads.filter((wl) => wl.kind !== "baremetal");

interface RoomProps {
  i18n: Pick<I18n, "room">;
  room: RoomData;
  infra: ClusterSummary;
  fortunes: string[];
  lang: Language;
}

/**
 * The home page opener: a room whose objects open the matching part of the
 * portfolio. The picture is a shortcut for the mouse and touch; the row of
 * buttons below it does the same job for the keyboard and small screens.
 */
export const Room = ({ i18n, room, infra, fortunes, lang }: RoomProps) => {
  const t = i18n.room;
  const { theme, toggleTheme } = useTheme();
  const [openId, setOpenId] = useState<string | null>(null);
  const [fortuneIndex, setFortuneIndex] = useState<number | null>(null);

  const nodes = infra.infrastructure.nodes.filter((node) => node.kind === "pve");
  const nodeOf = (object: RoomObject) => nodes.find((node) => node.id === object.node);
  const labelOf = (object: RoomObject) =>
    pickLang(lang, object.label_en ?? object.label, object.label);
  const lampLabel = theme === "dark" ? t.toDay : t.toNight;

  const open = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
    setFortuneIndex(null);
  };
  const talkToCat = () => setFortuneIndex((previous) => pickFortune(fortunes.length, previous));

  const renderServer = (object: RoomObject, node: RoomNode): ReactNode => {
    const guests = guestsOf(node);
    const running = guests.filter((wl) => wl.status === "running").length;
    return (
      <>
        <div>
          <h2>{labelOf(object)}</h2>
          <p>
            {fillTemplate(t.serverLead, {
              role: pickLang(lang, node.role_en ?? node.role, node.role),
              running,
              stopped: guests.length - running,
            })}
          </p>
          <Link to={localizePath("/infrastructure", lang)}>{t.more}</Link>
        </div>
        <ul className="room-items">
          {guests.map((wl) => (
            <li key={wl.vmid} className={`room-service room-service--${wl.status}`}>
              <strong>{wl.name}</strong>
              <span className="visually-hidden">
                {wl.status === "running" ? t.running : t.stopped}
              </span>
              <span>{pickLang(lang, wl.caption_en ?? wl.caption, wl.caption)}</span>
            </li>
          ))}
        </ul>
      </>
    );
  };

  const renderThings = (object: RoomObject): ReactNode => (
    <>
      <div>
        <h2>{labelOf(object)}</h2>
        {object.lead && <p>{pickLang(lang, object.lead_en ?? object.lead, object.lead)}</p>}
      </div>
      <ul className="room-items">
        {(object.items ?? []).map((item) => {
          const name = pickLang(lang, item.name_en ?? item.name, item.name);
          return (
            <li key={item.name}>
              <strong>
                {item.link ? (
                  <a href={item.link} target="_blank" rel="noopener noreferrer">
                    {name}
                  </a>
                ) : (
                  name
                )}
              </strong>
              {item.text && <span>{pickLang(lang, item.text_en ?? item.text, item.text)}</span>}
            </li>
          );
        })}
      </ul>
    </>
  );

  return (
    <section className="room" aria-labelledby="room-title">
      <div className="room-view">
        <div className="room-scene">
          <img className="room-scene__night" src={nightImage} alt={t.altNight} width={1920} height={1024} />
          <img className="room-scene__day" src={dayImage} alt={t.altDay} width={1920} height={1024} />

          <div className="room-snow" aria-hidden="true">
            {SNOWFLAKES.map((flake, i) => (
              <i
                key={i}
                style={{
                  left: `${flake.left}%`,
                  top: `${flake.top}%`,
                  opacity: flake.opacity,
                  animationDuration: `${flake.duration}s`,
                  animationDelay: `${flake.delay}s`,
                }}
              />
            ))}
            <span className="room-snow__mullion" />
            <span className="room-snow__rail" />
          </div>

          <div aria-hidden="true">
            {CABLES.map(({ x, end }) => (
              <span
                key={x}
                className={`room-cable${openId === "switch" ? " room-cable--live" : ""}`}
                style={place([x, 52, 1, end - 52])}
              />
            ))}
            {room.objects.flatMap((object) => {
              const node = nodeOf(object);
              if (!node) return [];
              const [x, y] = object.box;
              return guestsOf(node).map((wl, i) => (
                <span
                  key={wl.vmid}
                  className={`room-led room-led--${wl.status} room-led--beat${i % 4}`}
                  style={place([
                    x + 6 + (i % LEDS_PER_ROW) * 5,
                    y + 22 + Math.floor(i / LEDS_PER_ROW) * 6,
                    3,
                    3,
                  ])}
                />
              ));
            })}
          </div>

          {room.objects.map((object) => (
            <button
              key={object.id}
              type="button"
              tabIndex={-1}
              className={`room-object${object.node ? " room-object--server" : ""}${openId === object.id ? " room-object--open" : ""}`}
              style={placeAround(object.box)}
              aria-label={fillTemplate(t.inspect, { name: labelOf(object) })}
              onClick={() => open(object.id)}
            >
              <span>{labelOf(object)}</span>
            </button>
          ))}
          <button
            type="button"
            tabIndex={-1}
            className="room-object"
            style={place(room.lamp)}
            aria-label={lampLabel}
            onClick={toggleTheme}
          >
            <span>{lampLabel}</span>
          </button>
          <button
            type="button"
            tabIndex={-1}
            className="room-object"
            style={place(room.cat)}
            aria-label={t.cat}
            onClick={talkToCat}
          >
            <span>{t.cat}</span>
          </button>

          <p className="room-speech" aria-live="polite" hidden={fortuneIndex === null}>
            {fortuneIndex === null ? "" : fortunes[fortuneIndex]}
          </p>
        </div>
      </div>

      <div className="room-below">
        <div className="room-window" aria-live="polite">
          <div className="room-panel room-panel--intro" hidden={openId !== null}>
            <h1 id="room-title">{fillTemplate(t.title, { nodes: nodes.length })}</h1>
            <p>{t.intro}</p>
          </div>
          {room.objects.map((object) => {
            const node = nodeOf(object);
            return (
              <div key={object.id} className="room-panel" hidden={openId !== object.id}>
                {node ? renderServer(object, node) : renderThings(object)}
              </div>
            );
          })}
        </div>

        <div className="room-picks" role="group" aria-label={t.pick}>
          {room.objects.map((object) => (
            <button
              key={object.id}
              type="button"
              className="room-pick"
              aria-pressed={openId === object.id}
              onClick={() => open(object.id)}
            >
              {labelOf(object)}
            </button>
          ))}
          <button type="button" className="room-pick" onClick={talkToCat}>
            {t.cat}
          </button>
          <button type="button" className="room-pick" onClick={toggleTheme}>
            {lampLabel}
          </button>
        </div>
      </div>
    </section>
  );
};
