# Autopilot: 3 brands, Telegram in, 4 platforms out

| Brand | Instagram | Language | Posts at (IST) | Telegram channel |
|---|---|---|---|---|
| temple | @lordsrikrishnatemple | English | 19:00 | Autopilot · Lord Sri Krishna Temple |
| indane | @chidambaravallindanegaservice | Tamil | 09:00 | Autopilot · Chidambaravalli Indane |
| clinic | @krishnaaclinic | Tamil + English | 13:00 | Autopilot · Krishnaa Clinic |

The brand profiles are in `content/autopilot/accounts.json`. Each one sets the voice, CTA, disclaimer, hashtags, rules,
posting slots, platforms and research accounts. Edit that file to change any of them.

## How it works
1. **Drop a video** in a brand's private Telegram channel, from your phone or your team's. If you add a message with it,
   that becomes the brief, for example "Bujji explains the regulator knob".
2. **Within 5 minutes** the free local AI (Ollama `gemma3:4b` on `D:\QuantumReels\ollama`) works on it. It looks at
   4 frames, transcribes the audio with Whisper, and writes the Instagram caption, Facebook text, TikTok caption, and
   YouTube title, description and tags. Each one includes the hook, the story, the CTA, the disclaimer, an SEO keyword
   line and hashtags. The captions are posted in the channel as a reply.
3. The video takes the **brand's next free slot**, one video per slot, so a batch is spread over the next days.
4. **To change a video's plan,** reply to it in the channel with one of these:
   - `skip` to not post it
   - `now` to post it immediately
   - `time 20:30` to post it at another time
   - `ok` to approve a reel from our pipeline
5. **At the slot,** the video posts to every connected platform. Platforms that aren't connected yet are skipped and
   listed in the channel. The links come back as a reply.

**Reels from our pipeline:** run `poster.py add day107-en --brand temple`. This sends the reel to the channel and
**waits for your `ok`**. Its finished caption file is kept as is, and only the YouTube title and tags are written.

While `content/autopilot/config.json` has `"live": false`, everything runs except the actual upload (a dry run).

## Jobs (Task Scheduler, installed by `install_tasks.ps1`)
| Job | When | Output |
|---|---|---|
| `poster.py run` | every 5 min | `content/autopilot/queue.json`, replies in the channels |
| `research.py` | 06:00 | `content/autopilot/<brand>/research/<date>.md`, `<brand>/hook-bank.md` |
| `analytics.py` | 09:00 | `<brand>/metrics.json`, then `<brand>/lessons.md` and `<brand>/lessons-log.md` |

The research job reads Instagram and YouTube. Facebook and TikTok don't let apps read other accounts' posts
(Meta needs a "Page Public Content Access" review, and TikTok's research API is for academics only), so those rows
are skipped. The captioner reads each brand's lessons and hook bank, so what works feeds the next caption.

## Connecting the platforms (each brand's own login; none of these can be done for you)
All keys are environment variables or files in `D:\QuantumReels\.cache\autopilot\`, never in this repo.

**Instagram + Facebook.** Each brand needs its Instagram set to a Professional account and linked to a Facebook Page.
1. Create the Pages for the brands first if they don't exist.
2. Create one Meta developer app (type Business) with "Instagram API with Facebook Login".
3. `setx META_APP_ID ...` and `setx META_APP_SECRET ...`.
4. In Graph API Explorer, create a user token with: `instagram_basic`, `instagram_content_publish`,
   `instagram_manage_insights`, `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `read_insights`,
   `business_management`.
5. Run `python tools\autopilot\meta_token.py` and paste the token. It finds all three brands' Pages and saves the keys.

**YouTube.** Create a channel per brand (a Brand Account is fine).
1. In one Google Cloud project, enable "YouTube Data API v3".
2. Create an OAuth client (Desktop app) and save its JSON as `D:\QuantumReels\.cache\autopilot\google_client.json`.
3. For each brand, run `python tools\autopilot\youtube_login.py <brand>` and pick that brand's channel.
4. Optionally `setx YOUTUBE_API_KEY ...` for research.

**TikTok.** Create a TikTok account per brand.
1. Create one developer app with Login Kit (Desktop, redirect `http://localhost:8723/callback/`) and the Content
   Posting API.
2. `setx TIKTOK_CLIENT_KEY ...` and `setx TIKTOK_CLIENT_SECRET ...`.
3. For each brand, run `python tools\autopilot\tiktok_login.py <brand>`.

Until TikTok audits the app, videos go to the TikTok inbox as drafts (`"tiktok_mode": "inbox"`), and you tap Post.

## Limits
- Cover images can't be set through the APIs from a local file. Instagram and Facebook use the first frame.
- Caption quality is what a free 4B model can do, and its Tamil is weaker than its English. Every caption is posted in
  the channel before its slot, so you can `skip` a bad one.
- Logs are in `D:\QuantumReels\.cache\autopilot\autopilot.log`.
- Offline tests: `python -m unittest tools/autopilot/test_autopilot.py`
