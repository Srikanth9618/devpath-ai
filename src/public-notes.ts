import { signal } from "@angular/core";
const endpoint =
  "https://api.github.com/repos/Srikanth9618/devpath-quick-notes/contents/notes.json";
type Notes = Record<string, string>;
type Draft = { base: string; text: string };
const draftKey = "devpath-public-drafts-v1";
function parse(data: unknown): Notes {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    !Object.entries(data).every(
      ([k, v]) =>
        /^(?:[1-9]|[1-9]\d|1[01]\d|120)$/.test(k) &&
        typeof v === "string" &&
        v.length <= 4000,
    )
  )
    throw Error();
  return data as Notes;
}
export class PublicNotes {
  #token = "";
  editor = signal(false);
  working = signal(false);
  message = signal("");
  notes = signal<Notes>({});
  drafts = signal<Record<string, Draft>>({});
  conflict = signal("");
  loaded = signal(false);
  private timer = 0;
  private hash = "";
  private last = 0;
  private pending = false;
  get days() {
    return Object.keys(this.notes())
      .filter((k) => this.notes()[k])
      .map(Number)
      .reverse();
  }
  get unsent() {
    return Object.keys(this.drafts()).length;
  }
  constructor() {
    try {
      this.drafts.set(JSON.parse(localStorage.getItem(draftKey) || "{}"));
    } catch {}
  }
  private persist() {
    try {
      localStorage.setItem(draftKey, JSON.stringify(this.drafts()));
    } catch {
      this.message.set("Draft storage failed. Keep this tab open.");
    }
  }
  private async request(body?: object) {
    const r = await fetch(endpoint, {
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      method: body ? "PUT" : "GET",
      signal: AbortSignal.timeout(20000),
      headers: {
        Accept: "application/vnd.github+json",
        ...(this.#token ? { Authorization: "Bearer " + this.#token } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok) throw r.status;
    return r.json();
  }
  async refresh(force = false) {
    if (this.working() || (!force && Date.now() - this.last < 60000)) return;
    this.working.set(true);
    this.last = Date.now();
    try {
      const file = await this.request();
      if (file.encoding !== "base64" || file.size > 990000 || !file.sha)
        throw Error();
      const text = new TextDecoder().decode(
        Uint8Array.from(atob(file.content), (c) => c.charCodeAt(0)),
      );
      this.notes.set(parse(JSON.parse(text)));
      this.hash = file.sha;
      this.loaded.set(true);
      this.message.set(this.unsent ? "Unpublished drafts on this device" : "");
    } catch (e) {
      this.error(e);
    } finally {
      this.working.set(false);
      this.resume();
    }
  }
  private error(e: unknown) {
    if (e === 401 || e === 403 || e === 404) this.stop();
    this.message.set(
      e === 409 || e === 422
        ? "Another edit was published. Refresh and review your draft."
        : typeof e === "number"
          ? "GitHub (" +
            e +
            "). Check public repository access, Contents permission or API limits."
          : "Could not connect or read public notes. Try Refresh.",
    );
  }
  start(input: HTMLInputElement) {
    const t = input.value.trim();
    input.value = "";
    if (!t.startsWith("github_pat_")) {
      this.message.set("Enter a fine-grained token.");
      return;
    }
    if (
      !confirm(
        "Every edit in Public quick note will publish automatically for anyone to read. Old versions remain in public Git history. Never enter secrets or personal details.",
      )
    )
      return;
    this.#token = t;
    this.editor.set(true);
    void this.refresh(true);
  }
  stop() {
    this.#token = "";
    this.editor.set(false);
    clearTimeout(this.timer);
    this.pending = false;
  }
  edit(day: number, text: string) {
    if (!this.editor() || !this.loaded()) return;
    this.drafts.update((d) => ({
      ...d,
      [day]: { base: d[day]?.base ?? this.notes()[day] ?? "", text },
    }));
    this.message.set("Draft saved on this device · Publishing in 8 seconds");
    this.persist();
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => void this.publish(), 8000);
  }
  resolve(keep: boolean) {
    const day = this.conflict();
    const d = { ...this.drafts() };
    if (keep) d[day] = { ...d[day], base: this.notes()[day] || "" };
    else delete d[day];
    this.drafts.set(d);
    this.conflict.set("");
    this.persist();
    this.message.set("Review and publish remaining drafts.");
  }
  private resume() {
    if (this.pending) {
      this.pending = false;
      void this.publish();
    }
  }
  async publish() {
    if (!this.editor() || !this.loaded() || !this.unsent || this.conflict())
      return;
    if (this.working()) {
      this.pending = true;
      return;
    }
    clearTimeout(this.timer);
    const drafts = this.drafts(),
      out = { ...this.notes() };
    for (const [key, d] of Object.entries(drafts)) {
      if ((out[key] || "") !== d.base && (out[key] || "") !== d.text) {
        this.conflict.set(key);
        this.message.set(
          "Another device changed day " + key + ". Resolve in Settings.",
        );
        return;
      }
      if (d.text) out[key] = d.text;
      else delete out[key];
    }
    const bytes = new TextEncoder().encode(JSON.stringify(parse(out)));
    if (bytes.length > 990000) {
      this.message.set("Public notes are full. Shorten the text.");
      return;
    }
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192)
      binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    this.working.set(true);
    this.message.set("Publishing…");
    try {
      const r = await this.request({
        sha: this.hash,
        message: "Update public daily quick notes",
        content: btoa(binary),
      });
      this.hash = r.content.sha;
      this.notes.set(out);
      this.last = Date.now();
      const remaining = { ...this.drafts() };
      for (const [k, d] of Object.entries(drafts)) {
        if (remaining[k]?.text === d.text) delete remaining[k];
        else if (remaining[k]) remaining[k] = { ...remaining[k], base: d.text };
      }
      this.drafts.set(remaining);
      this.persist();
      this.message.set(this.unsent ? "Pending edits" : "Published to everyone");
    } catch (e) {
      this.error(e);
    } finally {
      this.working.set(false);
      this.resume();
    }
  }
}
