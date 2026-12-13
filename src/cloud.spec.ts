import { it, expect, vi, afterEach } from "vitest";
import { Storage } from "./cloud";
function fixture(
  payload: Record<string, string>,
  version: number,
  fail = false,
) {
  const store = new Storage();
  const table = {
    select: () => table,
    eq: () => table,
    update: vi.fn(() => table),
    maybeSingle: async () => ({ data: { payload, version } }),
    single: async () => ({ error: fail }),
  };
  store.owner = "test-id";
  store.cloud = {
    rpc: async (_: string, p?: { changes: Record<string, string> }) => {
      if (!p) return { data: { version, payload } };
      table.update();
      return {
        data: { version: version + 1, payload: { ...payload, ...p.changes } },
        error: fail,
      };
    },
  } as unknown as Storage["cloud"];
  store.save = vi.fn(async () => {});
  return { store, table };
}
afterEach(() => vi.unstubAllGlobals());
it("restores a clean account snapshot without writing over it", async () => {
  const { store, table } = fixture(
    { start: "2026-01-01", note1_0: "remote" },
    3,
  );
  await store.sync();
  expect(store.read("note1_0")).toBe("remote");
  expect(store.version).toBe(3);
  expect(table.update).not.toHaveBeenCalled();
});
it("requires confirmation and preserves both diverging versions", async () => {
  const { store } = fixture({ start: "2026-01-01", note1_0: "newer" }, 3);
  store.data.set({ note1_0: "offline" });
  store.dirty = true;
  vi.stubGlobal("confirm", () => false);
  await store.sync();
  expect(store.version).toBe(0);
  expect(store.dirty).toBe(true);
  vi.stubGlobal("confirm", () => true);
  await store.sync();
  expect(store.version).toBe(4);
  expect(store.read("note1_0")).toBe("newer");
  expect(Object.values(store.data())).toContain("offline");
});
it("retains pending writes when optimistic update loses the race", async () => {
  const { store } = fixture({ start: "2026-01-01" }, 1, true);
  store.version = 1;
  store.data.set({ start: "2026-01-01", note1_0: "pending" });
  store.dirty = true;
  await store.sync();
  expect(store.version).toBe(1);
  expect(store.dirty).toBe(true);
  expect(store.status()).toContain("retry");
});
