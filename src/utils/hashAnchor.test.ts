import { describe, expect, it, vi } from "vite-plus/test";
import { keepSectionInView, sectionIdFromHash } from "./hashAnchor";

const fakeEnv = () => {
  let height = 1000;
  let resize: (() => void) | null = null;
  const listeners = new Map<string, () => void>();
  let timer: (() => void) | null = null;
  const scrollIntoView = vi.fn();
  const env = {
    getElementById: vi.fn((id: string) => (id === "contact" ? { scrollIntoView } : null)),
    pageHeight: () => height,
    observeResize: (callback: () => void) => {
      resize = callback;
      return () => {
        resize = null;
      };
    },
    addReaderListener: (type: string, listener: () => void) => {
      listeners.set(type, listener);
      return () => listeners.delete(type);
    },
    setTimer: (callback: () => void) => {
      timer = callback;
      return () => {
        timer = null;
      };
    },
  };
  return {
    env,
    scrollIntoView,
    grow: (by: number) => {
      height += by;
      resize?.();
    },
    fire: (type: string) => listeners.get(type)?.(),
    timeout: () => timer?.(),
    listenerCount: () => listeners.size,
  };
};

describe("sectionIdFromHash", () => {
  it("reads the section id", () => {
    expect(sectionIdFromHash("#contact")).toBe("contact");
    expect(sectionIdFromHash("#%E9%80%A3%E7%B5%A1")).toBe("連絡");
  });

  it("ignores an empty or broken hash", () => {
    expect(sectionIdFromHash("")).toBeNull();
    expect(sectionIdFromHash("#")).toBeNull();
    expect(sectionIdFromHash("#%E9%80")).toBeNull();
  });
});

describe("keepSectionInView", () => {
  it("re-aligns the section each time the page grows", () => {
    const page = fakeEnv();
    keepSectionInView("#contact", page.env);

    page.grow(0);
    expect(page.scrollIntoView).not.toHaveBeenCalled();

    page.grow(800);
    page.grow(200);
    expect(page.scrollIntoView).toHaveBeenCalledTimes(2);
    expect(page.scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "instant" });
  });

  it("stops once the reader scrolls on their own", () => {
    const page = fakeEnv();
    keepSectionInView("#contact", page.env);

    page.fire("wheel");
    page.grow(800);

    expect(page.scrollIntoView).not.toHaveBeenCalled();
    expect(page.listenerCount()).toBe(0);
  });

  it("stops after the time limit", () => {
    const page = fakeEnv();
    keepSectionInView("#contact", page.env);

    page.timeout();
    page.grow(800);

    expect(page.scrollIntoView).not.toHaveBeenCalled();
  });

  it("does nothing without a hash", () => {
    const page = fakeEnv();
    keepSectionInView("", page.env);

    page.grow(800);

    expect(page.env.getElementById).not.toHaveBeenCalled();
  });
});
