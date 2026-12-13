# Deployment and account setup

## Supabase

1. Create a Supabase project you control. In SQL Editor execute supabase/migrations/001_academy.sql once in a fresh project, then execute supabase/migrations/002_records.sql. For a project with the original schema apply only 002_records.sql. Back up existing records before upgrading. The migration expects auth.users, auth.uid(), authenticated and anon. It creates 17 owner-scoped tables, update triggers and delete_self(). Do not rerun on top of an existing installation.
2. Enable email authentication in Authentication providers. Configure the site URL as the actual application root, including the trailing slash. Allow the exact root for the production site and http://127.0.0.1:4173/ for local verification. Use email confirmation and configure outbound email as appropriate.
3. Set public/config.json to a JSON object with url equal to your project HTTPS URL and key equal to its publishable client key. Never use a service role key, database password or model token. The entire public folder will be published.
4. Rebuild and open Settings. Register, confirm email, log in, and explicitly merge guest data only if desired. For recovery use Recover, follow the email link, open Settings and update the password.
5. Use two browser profiles and disposable data. Sign in with the same account in both, save a note on one and sync on the other. Change the note offline, edit remotely and reconnect. Verify both versions survive and resolve in Settings. Then sign in with a different test account and verify isolation, logout, and deletion on expendable data. Confirm account deletion removes owned rows in the project. These are live acceptance checks still to run.

The academy_sync RPC migrates legacy snapshots on sync. Test the upgrade using disposable data first. To offer Google sign-in configure the Google provider and its callback in Supabase and Google Cloud, allow the app redirect URL, set google to true in public/config.json and rebuild. Keep the provider secret in Supabase. Verify OAuth return, logout and login with a separate browser profile.

## GitHub Pages

No remote was configured in the supplied workspace. Create an empty GitHub repository in your account. Review the tracked files and public config first. Keep personal exports outside the repository. A public Pages site exposes its static files.

From D:\AIRoadMap in PowerShell replace OWNER and REPOSITORY with your actual values.

```powershell
$env:Path = "$PWD\runtime\git\cmd;$env:Path"
git status
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
```

Authenticate using a Git installation or credential manager linked to your account. In repository Settings → Pages choose GitHub Actions as the source. Trigger Verify and publish DevPath from Actions on main if needed. Pull requests run verification without publication. The workflow runs the database harness, example checks, unit tests, audit, production build and browser suite, then uploads only dist/devpath/browser.

A relative base href and hash navigation support repository subpaths. Open https://OWNER.github.io/REPOSITORY/#/Lesson/1 and reload. Verify deep links, worker installation, guest persistence and offline navigation. If this URL changes update Supabase redirects. GitHub Actions and Pages eligibility depend on the account. Publication has not been attempted.
