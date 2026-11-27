# Autopilot: research, analytics, lessons and auto-posting

This is the loop from the @shanepduggan reel (KB-28), built for our reels.

| Job | When | What it does | Output |
|---|---|---|---|
| `research.py` | 06:00 daily | Scans the last 30 reels of each niche account and keeps the outliers (3× that account's median or more) | `content/autopilot/research/<date>.md`, `hook-bank.md` |
| `analytics.py` | 09:00 daily | Takes a snapshot of every post from the last 14 days on Instagram, Facebook and TikTok, including reels posted by hand | `content/autopilot/metrics.json` |
| `lessons.py` | after analytics | Judges each reel at 72 h against our previous 15. A hit goes on the remake list with 3 new hooks; a flop gets one lesson. Patterns such as "question hooks do 64% better" show up too. | `content/autopilot/lessons.md`, `lessons-log.md` |
| `poster.py run` | every 15 min | Reads your Telegram replies, then posts approved reels when they are due | `content/autopilot/queue.json` |

**Nothing is posted without your yes.** While `content/autopilot/config.json` has `"live": false`, every post is a
dry run: the files are checked and the run is logged, but no API is called.

## Daily use

```powershell
D:\QuantumReels\venv\Scripts\python.exe tools\autopilot\poster.py add day107-en --at 19:00
```
The video, cover and caption come to your Telegram Saved Messages. Reply there with one of:
- `yes day107` to post at the set time
- `no day107` to skip it
- `time day107 20:30` to move it

When it's done, a message tells you where it went. You can also type `poster.py approve day107-en` on the PC, or run `poster.py status`.

## One-time setup (you do these steps; keys go in environment variables, never in this repo)

### 1. Instagram + Facebook (Meta Graph API)
1. The Instagram account must be a **Professional (Business or Creator)** account **linked to a Facebook Page**.
2. At developers.facebook.com, create an app (type "Business") and add the **Instagram Graph API** product
   ("Instagram API with Facebook Login"). You are the app's admin, so development mode is enough for your own accounts.
3. In Graph API Explorer, pick the app and generate a user token with: `instagram_basic`,
   `instagram_content_publish`, `instagram_manage_insights`, `pages_show_list`, `pages_read_engagement`,
   `pages_manage_posts`, `read_insights`, `business_management`.
4. In PowerShell, set `setx META_APP_ID "..."` and `setx META_APP_SECRET "..."` (from App settings > Basic), then open a new terminal and run:
   ```powershell
   D:\QuantumReels\venv\Scripts\python.exe tools\autopilot\meta_token.py
   ```
   Paste the Explorer token when it asks. It prints the `setx` lines for `FB_PAGE_ID`, `IG_USER_ID` and
   `META_PAGE_TOKEN`, a Page token that does not expire. Run those lines.

### 2. TikTok
1. At developers.tiktok.com, create an app and add **Login Kit** (platform: Desktop) and **Content Posting API**.
   Set the redirect URI to `http://localhost:8723/callback/`. Ask for the scopes `user.info.basic`, `video.upload`,
   `video.publish` and `video.list`.
2. `setx TIKTOK_CLIENT_KEY "..."` and `setx TIKTOK_CLIENT_SECRET "..."`, then open a new terminal and run:
   ```powershell
   D:\QuantumReels\venv\Scripts\python.exe tools\autopilot\tiktok_login.py
   ```
3. **How it posts:** `"tiktok_mode": "inbox"` (the default) sends the video to your TikTok inbox as a draft, and you
   tap Post in the app. This works without TikTok's review. Real auto-posting (`"direct"`) needs TikTok to audit the
   app. Until then, TikTok only allows `SELF_ONLY` (private) posts.

### 3. Telegram (already set up for send_telegram.py)
The poster uses the same login (`TG_API_ID`, `TG_API_HASH`, and the session in `D:\QuantumReels\.cache\telegram`).

### 4. Research accounts
Put 10 Instagram usernames from our niche (Business or Creator accounts only) in `content/autopilot/config.json` under
`"research_accounts"`.

### 5. Turn it on
```powershell
powershell -ExecutionPolicy Bypass -File tools\autopilot\install_tasks.ps1
```
Do one dry run first, then set `"live": true` in `config.json`.

## Limits worth knowing
- **Cover image:** the API can't upload our separate `*-cover.jpg` without a public URL. Instagram and Facebook use
  the first frame unless `thumb_offset` is set. Change the cover in the app after posting if needed.
- **Instagram:** at most 2200 characters and 30 hashtags (checked by `add`), and 25 API posts a day.
- **Numbers:** Meta and TikTok return slightly different metrics. A metric a platform doesn't give shows as "-".
- **Logs:** everything goes to `D:\QuantumReels\.cache\autopilot\autopilot.log`, and tokens are stored in the same folder.
- **Tests (offline, nothing posted):**
  ```powershell
  D:\QuantumReels\venv\Scripts\python.exe -m unittest tools/autopilot/test_autopilot.py
  ```
