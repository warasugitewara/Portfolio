import { describe, expect, it, vi } from "vite-plus/test";
import { createLiveStatus } from "./liveStatus";

const AT = 1_798_000_000;

const snapshot = (over: Record<string, unknown> = {}) =>
  JSON.stringify({
    at: AT,
    guests: { "101": "stopped", "103": "running" },
    busiest: 20,
    host: { cpu: 12, days: 38, temp: 47, ups: 21 },
    ...over,
  });

const setup = (first: string) => {
  const clock = { value: AT * 1000 };
  const read = vi.fn(async () => first);
  const live = createLiveStatus({ read, listed: [101, 103, 300], now: () => clock.value });
  /** The next minute: the host has written a new file. */
  const next = (text: string) => {
    clock.value += 60_000;
    read.mockResolvedValueOnce(text);
    return live.get();
  };
  return { clock, read, live, next };
};

describe("live status", () => {
  it("returns only guests that the site lists and only known fields", async () => {
    const { live } = setup(
      snapshot({
        guests: { "101": "stopped", "103": "running", "999": "running" },
        host: { cpu: 12, days: 38, address: "somewhere" },
        node: "secret",
      }),
    );
    const response = await live.get();

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    await expect(response.json()).resolves.toEqual({
      guests: { "101": "stopped", "103": "running" },
      busy: false,
      host: { cpu: 12, days: 38 },
    });
  });

  it("reads the file once for a burst of visitors", async () => {
    const { read, live } = setup(snapshot());
    const responses = await Promise.all([live.get(), live.get(), live.get()]);

    expect(read).toHaveBeenCalledTimes(1);
    expect(responses.map(({ status }) => status)).toEqual([200, 200, 200]);
  });

  it("wakes the cat at 60% and lets it sleep below 45%", async () => {
    const { live, next } = setup(snapshot({ busiest: 59 }));
    const busy = [await (await live.get()).json()];
    for (const [i, busiest] of [60, 50, 44, 50].entries()) {
      busy.push(await (await next(snapshot({ at: AT + 60 * (i + 1), busiest }))).json());
    }
    expect(busy.map((body) => (body as { busy: boolean }).busy)).toEqual([
      false,
      true,
      true,
      false,
      false,
    ]);
  });

  it("keeps the last state through a broken file, but not for long", async () => {
    const { clock, live, next } = setup(snapshot());
    await live.get();

    expect((await next('{"at": 17')).status).toBe(200);
    clock.value = (AT + 181) * 1000;
    expect((await live.get()).status).toBe(204);
  });

  it.each([
    ["no file", async () => Promise.reject(new Error("ENOENT"))],
    ["an old file", async () => snapshot({ at: AT - 181 })],
    ["an unknown state", async () => snapshot({ guests: { "101": "paused" } })],
    ["an impossible number", async () => snapshot({ host: { cpu: 1200, days: 1 } })],
  ])("has nothing to tell with %s", async (_label, read) => {
    const live = createLiveStatus({ read, listed: [101], now: () => AT * 1000 });
    const response = await live.get();

    expect(response.status).toBe(204);
    await expect(response.text()).resolves.toBe("");
  });
});
