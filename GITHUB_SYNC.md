# DevPath AI private sync

Open [Settings](https://srikanth9618.github.io/devpath-ai/#/Settings) on a personal device. Export a JSON backup first. Progress saved on localhost is separate from the hosted site. Transfer it through JSON export and merge if needed.

1. Create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) in your own GitHub account. Give it a recognizable device name and a short expiry. Choose only Srikanth9618/devpath-data and grant Contents read and write. Leave other permissions at their defaults. Use a separate token per device for easier revocation.
2. Enter it only in Private GitHub sync on the trusted app. Never paste it into messages, source files, backups or public issues. The app holds it in tab memory. Reconnect after reload. Revoke lost tokens through GitHub settings.
3. Connect your primary device first. Wait for Synced with GitHub. Then repeat on mobile. Check that your notes appeared. Sync now before switching devices and wait for confirmation. Changes upload after ten seconds of inactivity. The open visible page also checks every minute. Closing a tab before the next upload leaves unsent data in that browser.
4. Offline edits remain local until reconnection. Settings shows conflicting notes. Pick the version you want. Independent changes merge. Simultaneous edits to other fields favor the syncing device. First connection takes the existing remote start date. Avoid running timers simultaneously on multiple devices.
5. To recover an older version, disconnect, export your current data, open learning.json in the private repository, select History and download the desired revision as raw JSON. Import in Settings. Review the restored data before reconnecting.

## Boundaries

The private repository contains a plain JSON backup including notes, applications and pay fields. Anyone with read access can view previous revisions. Keep it private. Disconnecting does not erase local or remote records. Only guest records sync through GitHub. A Supabase account uses its own storage. Browser notifications and device preferences outside the study records remain local.

Sync verifies the expected repository ID and private visibility before reading the file, rejects redirects, validates the version 1 schema and limits uploads to 10 MB. It checks the current file SHA on updates. A failed write preserves local changes. Retry after checking connectivity, token permissions or API limits. GitHub history retains old data even after an edit.

The repository and file are specific to this installation. Forks must use their own private repository, numeric repository ID and an initial learning.json containing {"version":1,"data":{}}. Never place a token in the build or GitHub Pages configuration.
