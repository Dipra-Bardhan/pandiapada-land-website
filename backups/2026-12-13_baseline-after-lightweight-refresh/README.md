# Website backup archive

## Backup: 2026-12-13 — baseline after lightweight refresh

This folder preserves the website source and deployment configuration as they existed immediately after the lightweight frontend refresh.

### Included
- `index.html`
- `css/style.css`
- `js/script.js`
- `_worker.js`
- `wrangler.jsonc`
- `robots.txt`
- `sitemap.xml`
- `googled9655c4e6ed83970.html`

The six property image assets remain tracked in the repository's `images/` directory and are preserved by the Git commit history. They were not duplicated in this source snapshot because no image assets were changed for this upgrade.

### Restore guidance
To restore this snapshot, copy the archived files back to their matching repository paths and commit the restoration. Review deployment configuration before restoring any environment-specific settings.

### Backup naming convention for future upgrades
Create one new folder before every requested website upgrade:

`backups/YYYY-MM-DD_pre-upgrade_short-description/`

Use the local calendar date (Asia/Kolkata), lowercase kebab-case description and preserve the complete pre-change versions of every file that the upgrade may modify. Never overwrite an older backup. Add a README in each backup folder listing the archived files and the source commit SHA.

### Source commit
`781c2b30e96f7bcc14230ba25193eda39a9a8936`
