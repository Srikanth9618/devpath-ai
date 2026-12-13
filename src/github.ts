import { signal } from "@angular/core";
import { get, update } from "idb-keyval";
import type { Storage } from "./cloud";
import { Data, valid } from "./model";
import { delta, reconcile } from "./reconcile";

const root = "https://api.github.com/repos/Srikanth9618/devpath-data";
const file = "/contents/learning.json";
const limit = 10000000;
type RecordState = { data: Data; gitBase?: Data; gitTime?: number };
class SyncError extends Error {}
function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new SyncError(message);
}
export function encodeBackup(data: Data) {
  check(valid(data), "Invalid study data. Export a local backup first.");
  const bytes = new TextEncoder().encode(JSON.stringify({ version: 1, data }));
  check(bytes.length <= limit, "Backup exceeds 10 MB. Export locally.");
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}
export function decodeBackup(content: string) {
  const backup = JSON.parse(
    new TextDecoder("utf-8", { fatal: true }).decode(
      Uint8Array.from(atob(content), (c) => c.charCodeAt(0)),
    ),
  );
  check(
    backup?.version === 1 && valid(backup.data),
    "Invalid remote backup. Sync stopped.",
  );
  return backup.data as Data;
}
export function combine(base: Data | undefined, local: Data, remote: Data) {
  const result = reconcile(base || {}, local, remote);
  if (!base && remote["start"]) result["start"] = remote["start"];
  return result;
}
export function accessIssue(
  status: number,
  path: string,
  writing: boolean,
  limited: boolean,
) {
  const step = writing
    ? "Upload"
    : path
      ? "Read learning.json"
      : "Repository access";
  const reason =
    limited || status === 429
      ? "GitHub rate limit reached. Wait before reconnecting."
      : status === 401
        ? "GitHub rejected the token. Copy the complete, unexpired fine-grained token or create a new one."
        : !path
          ? "Check that the token owner is Srikanth9618 and Only select repositories includes devpath-data."
          : status === 404
            ? "Check access to devpath-data and confirm learning.json exists on the default branch."
            : "Open the token settings and check Repository permissions → Contents → Read and write for devpath-data. Save changes and reconnect.";
  return step + " (" + status + ") · " + reason;
}
export class GitHubSync {
  #token = "";
  connected = signal(false);
  working = signal(false);
  message = signal("Local mode");
  last = signal("");
  private controller?: AbortController;
  private interval = 0;
  private debounce = 0;
  constructor(private store: Storage) {}
  connect(input: HTMLInputElement) {
    const token = input.value.trim();
    input.value = "";
    if (!token.startsWith("github_pat_")) {
      this.message.set("Use a fine-grained GitHub token.");
      return;
    }
    if (
      !confirm(
        "Merge this browser’s guest data with Srikanth9618/devpath-data? This includes personal notes, job and pay records. Git history retains earlier versions. Use only your own device.",
      )
    )
      return;
    this.#token = token;
    this.connected.set(true);
    this.interval = window.setInterval(() => {
      if (!document.hidden) void this.sync();
    }, 60000);
    void this.sync();
  }
  stop() {
    this.controller?.abort();
    this.#token = "";
    this.connected.set(false);
    clearInterval(this.interval);
    clearTimeout(this.debounce);
    this.message.set("Disconnected. Local and GitHub copies retained.");
  }
  changed() {
    if (!this.connected()) return;
    clearTimeout(this.debounce);
    this.debounce = window.setTimeout(() => void this.sync(), 10000);
    this.message.set("Local changes pending");
  }
  async sync() {
    const store = this.store;
    if (
      !this.connected() ||
      this.working() ||
      store.closed ||
      store.owner !== "guest"
    )
      return;
    if (!navigator.onLine) {
      this.message.set("Offline. Will retry when online.");
      return;
    }
    this.working.set(true);
    this.message.set("Checking GitHub…");
    const controller = (this.controller = new AbortController());
    const timeout = setTimeout(() => controller.abort(), 45000);
    const request = async (path: string, body?: object) => {
      const response = await fetch(root + path, {
        method: body ? "PUT" : "GET",
        headers: {
          Authorization: "Bearer " + this.#token,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
        cache: "no-store",
        redirect: "error",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
      });
      if ([401, 403, 404, 429].includes(response.status)) {
        const limited =
          response.headers.get("x-ratelimit-remaining") === "0" ||
          response.headers.has("retry-after") ||
          (response.status === 403 &&
            /rate limit/i.test(
              (await response.json().catch(() => null))?.message || "",
            ));
        this.stop();
        throw new SyncError(
          accessIssue(response.status, path, !!body, limited),
        );
      }
      check(
        response.ok,
        [409, 422].includes(response.status)
          ? "Another update occurred. Retry Sync now."
          : "GitHub unavailable. Retry Sync now.",
      );
      return response.json();
    };
    try {
      const repo = await request("");
      if (repo.private !== true || repo.id !== 1495227806) {
        this.stop();
        throw new SyncError(
          "Repository is not the expected private repository. Sync stopped.",
        );
      }
      const meta = await request(file);
      check(
        meta.type === "file" &&
          /^[a-f0-9]{40}$/.test(meta.sha) &&
          meta.size <= limit,
        "Unexpected remote file or size. Sync stopped.",
      );
      const blob =
        meta.encoding === "base64"
          ? meta
          : await request("/git/blobs/" + meta.sha);
      const remote = decodeBackup(blob.content);
      await store.saving;
      const row = await get<RecordState>("guest");
      check(
        row && valid(row.data) && (!row.gitBase || valid(row.gitBase)),
        "Local data unavailable. Export a backup.",
      );
      const merged = combine(row.gitBase, row.data, remote);
      const content = encodeBackup(merged);
      if (Object.keys(delta(remote, merged)).length) {
        await request(file, {
          message: "Sync study progress",
          sha: meta.sha,
          content,
        });
      }
      controller.signal.throwIfAborted();
      await store.saving;
      const stamp = Date.now();
      let next: Data | undefined;
      const ticket = store.serial;
      await update<RecordState>("guest", (current) => {
        check(current && valid(current.data), "Local storage unavailable.");
        check(
          current.gitTime === row.gitTime,
          "Another tab synchronized. Retry Sync now.",
        );
        next = reconcile(row.data, current.data, merged);
        check(valid(next), "Merge exceeds limits. Export a backup.");
        return { ...current, data: next, gitBase: merged, gitTime: stamp };
      });
      if (next && !store.closed) {
        if (ticket === store.serial) {
          store.local = next;
          store.data.set(next);
        }
        store.channel?.postMessage("updated");
        this.last.set(new Date(stamp).toLocaleString());
        if (this.connected())
          this.message.set(
            Object.keys(delta(merged, store.data())).length
              ? "Local changes pending"
              : "Synced with GitHub",
          );
      }
    } catch (e) {
      if (e instanceof SyncError) this.message.set(e.message);
      else if (this.connected())
        this.message.set(
          "Could not sync. Check connection and backup format. Local data retained.",
        );
    } finally {
      clearTimeout(timeout);
      this.working.set(false);
    }
  }
}
