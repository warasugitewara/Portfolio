import { describe, expect, it, vi } from "vite-plus/test";
import { createLiveStore } from "./liveStore";

const status = { guests: { "101": "running" }, busy: false, host: { cpu: 12, days: 38 } };

const setup = () => {
  const clock = { value: 1_000_000 };
  const fetchFn = vi.fn<() => Promise<Response>>();
  const store = createLiveStore({ fetchFn, now: () => clock.value });
  const onChange = vi.fn();
  store.subscribe(onChange);
  return { clock, fetchFn, store, onChange };
};

describe("live store", () => {
  it("starts unknown and tells its readers about an answer", async () => {
    const { fetchFn, store, onChange } = setup();
    expect(store.get()).toBeNull();

    fetchFn.mockResolvedValueOnce(Response.json(status));
    await store.refresh();

    expect(store.get()).toEqual(status);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("goes back to unknown at once when the server has nothing current", async () => {
    const { fetchFn, store } = setup();
    fetchFn.mockResolvedValueOnce(Response.json(status));
    await store.refresh();
    fetchFn.mockResolvedValueOnce(new Response(null, { status: 204 }));
    await store.refresh();

    expect(store.get()).toBeNull();
  });

  it("rides out a short outage, then goes back to unknown", async () => {
    const { clock, fetchFn, store } = setup();
    fetchFn.mockResolvedValueOnce(Response.json(status));
    await store.refresh();

    fetchFn.mockRejectedValue(new Error("offline"));
    clock.value += 60_000;
    await store.refresh();
    expect(store.get()).toEqual(status);

    clock.value += 180_000;
    await store.refresh();
    expect(store.get()).toBeNull();
  });

  it.each([
    ["an HTML page", new Response("<!doctype html>", { headers: { "Content-Type": "text/html" } })],
    ["an unexpected shape", Response.json({ guests: { "101": "paused" }, busy: false })],
  ])("ignores %s", async (_label, response) => {
    const { fetchFn, store } = setup();
    fetchFn.mockResolvedValueOnce(response);
    await store.refresh();

    expect(store.get()).toBeNull();
  });
});
