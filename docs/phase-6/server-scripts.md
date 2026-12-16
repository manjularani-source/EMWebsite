# Server scripts

Setup for the test address, installation, backup and restore have run on the real server since 16 December 2026. `-Setup live` has not, and needs the school's approval.

Everything starts from [deploy/deploy.ps1](../../deploy/deploy.ps1) on the school's PC:

| Command | What it does |
|---|---|
| `.\deploy\deploy.ps1 -Check` | Shows the server's memory, disk and versions. Changes nothing |
| `.\deploy\deploy.ps1 -Setup test` | Once. Prepares the private test address. Asks for the `root` password |
| `.\deploy\deploy.ps1` | Installs the latest version saved in Git |
| `.\deploy\deploy.ps1 -FirstOwner` | Once. Opens sign-up until the owner account exists, then closes it. Closes after 15 minutes regardless. Asks for the `root` password |
| `.\deploy\deploy.ps1 -ConnectCrm` | Backs up the CRM, blocks its enquiry entrance from the internet, gives both programs a new key and checks it. The CRM restarts. If a step fails, the earlier settings return. Asks for the `root` password |
| `.\deploy\deploy.ps1 -DisconnectCrm` | Removes the key, so the form tells parents to call. Asks for the `root` password |
| `.\deploy\deploy.ps1 -SetupEmail` | Sets up email alerts: asks for the Gmail app password (hidden), then the `root` password, and sends a test email. The settings are kept only if Gmail accepts it. Run it again whenever the app password changes |
| `.\deploy\deploy.ps1 -DownloadBackups` | Makes a backup and copies all of them to `D:\ExtraMileBackups\website` |
| `.\deploy\deploy.ps1 -ListBackups` | Lists the server's backups |
| `.\deploy\deploy.ps1 -Restore NAME` | Puts one back |
| `.\deploy\deploy.ps1 -Setup live` | Launch day. Prepares the public address. Run `deploy.ps1` again afterwards |

## Kept apart from the CRM

| | Website | CRM |
|---|---|---|
| User | `extramile-web` | `extramile` |
| Program | `/opt/extramile-website` | `/opt/extramile-crm` |
| Data and backups | `/var/lib/extramile-website` | `/var/lib/extramile` |
| Settings | `/etc/extramile-website.env` | `/opt/extramile-crm/.env.production` |

- The website's service cannot open the CRM's folders and is limited to 1 GB of memory.
- Setup adds one line to the shared web server's settings. If they are refused, the old settings return.
- Setup never updates Node.js, which the CRM also uses.

## What happens if something goes wrong

- **The new version cannot be built:** nothing changes. It is built beside the running one, against a copy of the content.
- **It builds but does not start:** the previous version and content return.
- **Unfinished items remain:** the public site refuses the update. The test site only lists them.
- **Too little free memory:** the update stops before building, so the CRM does not run short.
- **A restore fails:** the content from before it returns.
- **The website is not answering:** visitors see a page with the phone, WhatsApp and email details.

An update pauses the website for a few seconds. A restore takes a minute or two, because the pages are built again. Visitors see the phone and WhatsApp page meanwhile.

Avoid publishing changes in `/admin` during an update. They are kept, but a page may show the older text for up to an hour.

## Backups

Daily at 21:30 server time, 30 kept, each checked when it is made. One file holds the text, accounts and photos. They sit on the same server, so run `-DownloadBackups` weekly.

The settings file is not in the backups, because it holds passwords. After losing the server, setup makes a new one: everyone signs in again, and the CRM key and email password are entered again.

## Rehearsal

Run on 16 December 2026 on the school's PC, in a throwaway folder:

| Tried | Result |
|---|---|
| First installation | Running in about a minute and a half |
| Update after the school changed text and a photo | Both kept |
| Version that cannot be built | Refused, old version kept running |
| Version that changes content and does not start | Old version and old content returned |
| Public launch with unfinished items | Refused |
| Restoring an older backup | Text and photo returned |
| Damaged backup | Refused |
| Backup that does not fit | Previous content returned |
| Two updates at once | Second refused |
| Setup, with imitation system commands: first run, repeat, live, web server refusing the settings | As expected. The CRM's web settings stayed as they were after a refusal |

On the real server the same day: the service manager, web server, HTTPS certificate, user permissions, backup and restore all worked. So did the phone and WhatsApp page. The first nightly backup ran at 21:30. **Not yet seen there:** a failed update.
