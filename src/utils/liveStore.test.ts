import { describe, expect, it, vi } from "vite-plus/test";
import { createLiveStore } from "./liveStore";

const machines = { guests: { "101": "running" }, busy: false, host: { cpu: 12, days: 38 } };

const answer = (over: Record<string, unknown> = {}) =>
  Response.json({ sky: "day", machines, ...over });

const setup = () => {
  const clock = { value: 1_000_000 };
  const fetchFn = vi.fn<() => Promise<Response>>();
  const onSky = vi.fn();
  const store = createLiveStore({ fetchFn, onSky, now: () => clock.value });
  const onChange = vi.fn();
  store.subscribe(onChange);
  return { clock, fetchFn, store, onChange, onSky };
};

describe("live store", () => {
  it("starts unknown and tells its readers about an answer", async () => {
    const { fetchFn, store, onChange } = setup();
    expect(store.get()).toBeNull();

    fetchFn.mockResolvedValueOnce(answer());
    await store.refresh();

    expect(store.get()).toEqual(machines);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("goes back to unknown at once when the server has nothing current, but keeps the sky", async () => {
    const { fetchFn, store, onSky } = setup();
    fetchFn.mockResolvedValueOnce(answer());
    await store.refresh();
    fetchFn.mockResolvedValueOnce(answer({ sky: "night", machines: null }));
    await store.refresh();

    expect(store.get()).toBeNull();
    expect(onSky.mock.calls).toEqual([["day"], ["night"]]);
  });

  it("rides out a short outage, then goes back to unknown", async () => {
    const { clock, fetchFn, store } = setup();
    fetchFn.mockResolvedValueOnce(answer());
    await store.refresh();

    fetchFn.mockRejectedValue(new Error("offline"));
    clock.value += 60_000;
    await store.refresh();
    expect(store.get()).toEqual(machines);

    clock.value += 180_000;
    await store.refresh();
    expect(store.get()).toBeNull();
  });

  it.each([
    ["an HTML page", new Response("<!doctype html>", { headers: { "Content-Type": "text/html" } })],
    ["an unexpected shape", answer({ machines: { guests: { "101": "paused" }, busy: false } })],
  ])("ignores %s", async (_label, response) => {
    const { fetchFn, store } = setup();
    fetchFn.mockResolvedValueOnce(response);
    await store.refresh();

    expect(store.get()).toBeNull();
  });
});
