import { get, set } from "idb-keyval";
import { signal } from "@angular/core";
import { date, Data, valid, merge } from "./model";
import type { SupabaseClient } from "@supabase/supabase-js";
export class Storage {
  data = signal<Data>({});
  status = signal("Opening storage…");
  ready = signal(false);
  cloud?: SupabaseClient;
  owner = "guest";
  version = 0;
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
      this.data.set(local?.data || {});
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
  async save(change = true) {
    if (change) {
      this.serial++;
      this.dirty = true;
    }
    const ticket = this.serial;
    this.status.set("Saving…");
    try {
      await set(this.owner, {
        data: this.data(),
        version: this.version,
        dirty: this.dirty,
      });
      if (ticket === this.serial)
        this.status.set(
          this.owner === "guest"
            ? "Saved locally"
            : this.dirty
              ? "Sync pending"
              : "Synced",
        );
      if (change && this.owner !== "guest") {
        clearTimeout(this.timer);
        this.timer = window.setTimeout(() => this.sync(), 1200);
      }
    } catch {
      this.status.set("Save failed · export now");
    }
  }
  async sync() {
    if (!this.cloud || this.owner === "guest" || this.busy) return;
    this.busy = true;
    try {
      const table = this.cloud.from("learning_progress");
      const { data, error } = await table
        .select("version,payload")
        .eq("item", "academy")
        .maybeSingle();
      if (error) throw error;
      if (data && data.version !== this.version) {
        if (!valid(data.payload)) throw Error();
        if (
          this.dirty &&
          !confirm(
            "Remote changes found. Merge both copies? Local progress takes priority. Remote notes stay active and different drafts are kept in Settings. Cancel to stay local.",
          )
        ) {
          this.status.set("Conflict pending");
          return;
        }
        this.data.set(
          this.dirty ? merge(data.payload, this.data()) : data.payload,
        );
        this.version = data.version;
      }
      if (!this.read("start")) {
        this.data.update((d) => ({ ...d, start: date() }));
        this.dirty = true;
      }
      if (this.dirty) {
        const ticket = this.serial;
        const row = { payload: this.data(), version: this.version + 1 };
        const result = await (
          data
            ? table
                .update(row)
                .eq("item", "academy")
                .eq("version", this.version)
            : table.insert({ ...row, item: "academy", user_id: this.owner })
        )
          .select()
          .single();
        if (result.error) throw result.error;
        this.version = row.version;
        this.dirty = ticket !== this.serial;
      }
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
        clearTimeout(this.timer);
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
