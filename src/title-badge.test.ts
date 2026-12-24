import { afterEach, expect, it, vi } from "vitest";
import { updateTitleBadge } from "./title-badge";

function fixture(title: string) {
  const doc = { title, querySelector: () => ({}) };
  let notify: () => void;
  const disconnect = vi.fn();
  vi.stubGlobal("document", doc);
  vi.stubGlobal("MutationObserver", class {
    constructor(callback: () => void) { notify = callback; }
    observe() {}
    disconnect = disconnect;
  });
  return { doc, disconnect, changed: () => notify() };
}

afterEach(() => {
  updateTitleBadge(0);
  vi.unstubAllGlobals();
});

it("updates the prefix without stripping numbers from the original title", () => {
  const { doc, changed, disconnect } = fixture("(2026) Notes");
  updateTitleBadge(3);
  changed();
  expect(doc.title).toBe("(3) (2026) Notes");
  updateTitleBadge(1);
  expect(doc.title).toBe("(1) (2026) Notes");
  updateTitleBadge(0);
  expect(doc.title).toBe("(2026) Notes");
  expect(disconnect).toHaveBeenCalledOnce();
});

it("follows navigation and restores the latest title when disabled", () => {
  const { doc, changed } = fixture("First");
  updateTitleBadge(2);
  doc.title = "Second — Project";
  changed();
  expect(doc.title).toBe("(2) Second — Project");
  updateTitleBadge(0);
  expect(doc.title).toBe("Second — Project");
});

it("does not overwrite a host title change pending observer delivery", () => {
  const { doc } = fixture("First");
  updateTitleBadge(2);
  doc.title = "Settings";
  updateTitleBadge(0);
  expect(doc.title).toBe("Settings");
});
