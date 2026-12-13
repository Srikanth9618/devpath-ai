import { GitHubSync } from "./github";
import { delta, reconcile } from "./reconcile";
import { get, set, update } from "idb-keyval";
import { signal } from "@angular/core";
import { date, Data, valid, merge } from "./model";
import type { SupabaseClient } from "@supabase/supabase-js";
export class Storage {
  github = new GitHubSync(this);
  data = signal<Data>({});
  status = signal("Opening storage…");
  ready = signal(false);
  cloud?: SupabaseClient;
  owner = "guest";
  version = 0;
  base: Data = {};
  local: Data = {};
  google = false;
  saving = Promise.resolve();
  channel?: BroadcastChannel;
  closed = false;
  close() {
    this.github.stop();
    this.channel?.close();
    clearTimeout(this.timer);
    this.closed = true;
  }
  async signInGoogle() {
    const result = await this.cloud?.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: location.href.split("#")[0] },
    });
    if (result?.error) alert("Google sign-in unavailable");
  }
  dirty = false;
  busy = false;
  serial = 0;
  timer = 0;
  read(k: string, f = "") {
    return this.data()[k] ?? f;
  }
  async init() {
    try {
      const cfg = await (await fetch("config.json")).json();
      if (cfg.url && cfg.key) {
        const { createClient } = await import("@supabase/supabase-js");
        this.google = cfg.google === true;
        this.cloud = createClient(cfg.url, cfg.key);
        this.owner =
          (await this.cloud.auth.getSession()).data.session?.user.id || "guest";
        this.cloud.auth.onAuthStateChange((event, session) => {
          if (event === "PASSWORD_RECOVERY") location.hash = "/Settings";
          if (
            (event === "SIGNED_OUT" && this.owner !== "guest") ||
            (session && session.user.id !== this.owner)
          )
            location.reload();
        });
      }
    } catch {
      this.status.set("Cloud unavailable");
    }
    try {
      const local = await get(this.owner);
      this.version = local?.version || 0;
      this.dirty = !!local?.dirty;
      this.local = local?.data || {};
      this.base = local?.base || (!local?.dirty ? this.local : {});
      this.data.set(this.local);
      if (typeof BroadcastChannel !== "undefined") {
        this.channel = new BroadcastChannel("devpath-" + this.owner);
        this.channel.onmessage = async () => {
          await this.saving;
          const latest = await get(this.owner);
          if (!latest || this.closed || this.local !== this.data()) return;
          this.data.set((this.local = latest.data));
          this.version = latest.version;
          this.base = latest.base || {};
          this.dirty = latest.dirty;
        };
      }
      if (this.owner === "guest" && local?.gitTime)
        this.github.last.set(new Date(local.gitTime).toLocaleString());
      this.ready.set(true);
      this.status.set("Local storage ready");
      if (this.owner !== "guest") await this.sync();
      if (!this.read("start") && (this.owner === "guest" || this.version > 0))
        this.write({ start: date() });
    } catch {
      this.status.set(
        "Storage unavailable. Enable browser storage and reload.",
      );
    }
  }
  write(p: Data) {
    this.data.update((d) => ({ ...d, ...p }));
    this.save();
  }
  put(k: string, v: string) {
    this.write({ [k]: v });
  }
  toggle(k: string) {
    this.put(k, this.read(k) ? "" : "yes");
  }
  save(change = true) {
    if (change) {
      this.serial++;
      this.dirty = true;
    }
    const ticket = this.serial;
    this.status.set("Saving…");
    this.saving = this.saving
      .then(async () => {
        if (this.closed || ticket !== this.serial) return;
        const snapshot = this.data();
        let merged = snapshot;
        await update(this.owner, (prior: any) => {
          if (prior) {
            merged = reconcile(this.local, snapshot, prior.data);
            if (prior.version > this.version) {
              this.version = prior.version;
              this.base = prior.base || {};
            }
            if (
              this.owner !== "guest" &&
              Object.keys(delta(this.base, merged)).length
            )
              this.dirty = true;
          }
          return {
            ...prior,
            data: merged,
            base: this.base,
            version: this.version,
            dirty: this.dirty,
          };
        });
        this.local = merged;
        if (change) this.github.changed();
        if (ticket !== this.serial) return;
        this.data.set(merged);
        this.channel?.postMessage("updated");
        this.status.set(
          this.owner === "guest"
            ? "Saved locally"
            : this.dirty
              ? "Sync pending"
              : "Synced",
        );
        if (this.dirty && this.owner !== "guest") {
          clearTimeout(this.timer);
          this.timer = window.setTimeout(() => this.sync(), 1200);
        }
      })
      .catch(() => {
        this.status.set("Save failed · export now");
      });
    return this.saving;
  }
  async sync() {
    if (!this.cloud || this.owner === "guest" || this.busy || this.closed)
      return;
    this.busy = true;
    try {
      await this.saving;
      const { data, error } = await this.cloud.rpc("academy_sync");
      if (error || !valid(data?.payload) || !Number.isInteger(data.version))
        throw Error();
      if (data.version !== this.version) {
        if (
          this.dirty &&
          !confirm(
            "Merge changes from the other device? Independent edits are combined. Conflicting notes are kept in Settings. Other simultaneous changes use local values.",
          )
        ) {
          this.status.set("Conflict pending");
          return;
        }
        this.data.set(
          this.dirty
            ? reconcile(this.base, this.data(), data.payload)
            : data.payload,
        );
        this.version = data.version;
      }
      this.base = data.payload;
      if (!this.read("start")) {
        this.data.update((d) => ({ ...d, start: date() }));
        this.dirty = true;
      }
      const snapshot = this.data();
      const changes = delta(this.base, snapshot);
      if (Object.keys(changes).length) {
        if (!valid(snapshot)) throw Error();
        const ticket = this.serial;
        const result = await this.cloud.rpc("academy_sync", {
          expected: this.version,
          changes,
        });
        if (result.error || !valid(result.data?.payload)) throw Error();
        this.version = result.data.version;
        this.base = result.data.payload;
        this.dirty = ticket !== this.serial;
      } else this.dirty = false;
      await this.save(false);
    } catch {
      this.status.set("Cloud unavailable · retry sync");
    } finally {
      this.busy = false;
    }
  }
  async migrate() {
    const guest = await get("guest");
    if (
      guest &&
      confirm(
        "Merge guest records into this account? Guest fields take priority.",
      )
    ) {
      this.data.set(merge(this.data(), guest.data));
      this.save();
    }
  }
  async auth(action: string, email = "", password = "") {
    if (!this.cloud) return;
    if (
      action === "Logout" &&
      this.dirty &&
      !confirm(
        "Unsynced edits will stay in this browser until you sign in again. Continue?",
      )
    )
      return;
    const a = this.cloud.auth;
    try {
      let result =
        action === "Register"
          ? await a.signUp({ email, password })
          : action === "Login"
            ? await a.signInWithPassword({ email, password })
            : action === "Recover"
              ? await a.resetPasswordForEmail(email, {
                  redirectTo: location.href.split("#")[0],
                })
              : action === "Password"
                ? await a.updateUser({ password })
                : action === "Delete"
                  ? confirm("Permanently delete your account and cloud data?")
                    ? await this.cloud.rpc("delete_self")
                    : null
                  : await a.signOut();
      if (!result) return;
      if (result.error) throw result.error;
      if (action === "Delete") {
        this.close();
        await this.saving;
        await set(this.owner, undefined);
        await a.signOut({ scope: "local" });
      }
      if (["Recover", "Register"].includes(action))
        alert("Check your email for any required confirmation.");
      location.replace(location.href.split("#")[0] + "#/Settings");
      location.reload();
    } catch {
      alert(
        "Account request failed. Check your connection, credentials and email verification.",
      );
    }
  }
}
