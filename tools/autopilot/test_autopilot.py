"""Offline tests: fake Telegram, fake Meta/YouTube/TikTok servers, a fake local AI, a temp data folder.
No network, nothing posted.

  D:\\QuantumReels\\venv\\Scripts\\python.exe -m unittest tools/autopilot/test_autopilot.py -v"""
import datetime as dt
import json
import os
import shutil
import sys
import tempfile
import types
import unittest
from pathlib import Path

TMP = tempfile.mkdtemp(prefix="autopilot-test-")
REAL_DATA = Path(__file__).resolve().parents[2] / "content" / "autopilot"
os.environ["AUTOPILOT_DATA_DIR"] = os.path.join(TMP, "data")
os.environ["AUTOPILOT_PRIVATE_DIR"] = os.path.join(TMP, "private")
os.makedirs(os.environ["AUTOPILOT_DATA_DIR"])
shutil.copy(REAL_DATA / "accounts.json", os.environ["AUTOPILOT_DATA_DIR"])
os.environ.update(META_PAGE_TOKEN_TEMPLE="test-token", IG_USER_ID_TEMPLE="1789", FB_PAGE_ID_TEMPLE="555",
                  TIKTOK_CLIENT_KEY="k", TIKTOK_CLIENT_SECRET="s")
sys.path.insert(0, os.path.dirname(__file__))

import common  # noqa: E402
common._user_env = lambda name: None   # never read the real registry in tests
import analytics  # noqa: E402
import captioner  # noqa: E402
import lessons  # noqa: E402
import poster  # noqa: E402
import research  # noqa: E402
import tiktok_api  # noqa: E402
import youtube_api  # noqa: E402
from meta_api import Meta  # noqa: E402

IST = common.IST


class Resp:
    def __init__(self, body, status=200, headers=None):
        self.body, self.status_code, self.headers = body, status, headers or {}
        self.text = json.dumps(body)

    def json(self):
        return self.body


class FakeHTTP:
    """Routes (method, url-substring) -> body | callable | Resp; records every call."""

    def __init__(self, routes):
        self.routes, self.calls = routes, []

    def request(self, method, url, **kw):
        self.calls.append((method, url, kw))
        for (m, frag), body in self.routes:
            if m == method and frag in url:
                b = body(url, kw) if callable(body) else body
                return b if isinstance(b, Resp) else Resp(b)
        return Resp({"error": {"message": f"no route {method} {url}", "code": 100}}, 400)


def write_config(**over):
    cfg = dict(common.DEFAULT_CONFIG)
    cfg.update(over)
    common.save_json(common.DATA / "config.json", cfg)


def video_file(name="v.mp4", size=1000):
    p = Path(TMP) / name
    p.write_bytes(b"0" * size)
    return p


class CaptionParseTests(unittest.TestCase):
    def test_real_caption(self):
        f = common.parse_caption((common.CAPTIONS / "day106-en.txt").read_text(encoding="utf-8"))
        self.assertEqual((f["day"], f["series"], f["cta_word"], f["hook_type"]),
                         (106, "Why we do what we do", "ANNAM", "question"))

    def test_hook_types(self):
        self.assertEqual(common.hook_type("Nobody expected this"), "negation")
        self.assertEqual(common.hook_type("Your prayer works like this"), "you")
        self.assertEqual(common.hook_type("16,000 wives"), "number")
        self.assertEqual(common.hook_type("Krishna smiled"), "statement")


class FakeMetaResearch:
    def business_discovery(self, name, n):
        if name == "private_acc":
            raise common.ApiError("not a business account")
        media = [{"id": str(i), "caption": f"Reel {i}\nmore", "like_count": 100, "comments_count": 10,
                  "media_product_type": "REELS", "permalink": f"https://ig/{name}/{i}", "timestamp": "2026-11-20"}
                 for i in range(10)]
        media[3].update(caption="Why did Krishna laugh?\n...", like_count=2000)
        return {"username": name, "followers": 5000, "media": media}


class FakeYT:
    def channel(self, h):
        return {"contentDetails": {"relatedPlaylists": {"uploads": "UU1"}}}

    def uploads(self, pl, n):
        vids = [{"id": f"v{i}", "statistics": {"viewCount": "1000"}, "snippet": {"title": f"Video {i}",
                                                                                "publishedAt": "2026-11-20T00:00Z"}}
                for i in range(10)]
        vids[2]["statistics"]["viewCount"] = "50000"
        vids[2]["snippet"]["title"] = "Gas leak at night: do THIS first"
        return vids


class ResearchTests(unittest.TestCase):
    def test_all_platforms(self):
        write_config()
        accs = common.load_json(common.DATA / "accounts.json", {})
        accs["indane"]["research"] = {"instagram": ["shopA", "private_acc"], "youtube": ["@gaschannel"],
                                      "facebook": ["somepage"], "tiktok": ["sometok"]}
        common.save_json(common.DATA / "accounts.json", accs)
        path = research.run_brand("indane", meta=FakeMetaResearch(), yt=FakeYT())
        text = path.read_text(encoding="utf-8")
        self.assertIn("Why did Krishna laugh?", text)
        self.assertIn("Gas leak at night", text)
        self.assertIn("Page Public Content Access", text)
        self.assertIn("academic", text)
        bank = common.brand_dir("indane") / "hook-bank.md"
        research.run_brand("indane", meta=FakeMetaResearch(), yt=FakeYT())
        self.assertEqual(bank.read_text(encoding="utf-8").count("Gas leak at night"), 1)


class LessonsTests(unittest.TestCase):
    def test_patterns_hits_flops(self):
        write_config()
        db = {}
        t0 = common.now() - dt.timedelta(days=40)
        for i in range(24):
            q = i % 2 == 0
            hook = "Why did Krishna cry?" if q else "Krishna met a king"
            views = 3000 if q else 1500
            views = 12000 if i == 20 else 300 if i == 21 else views
            posted = t0 + dt.timedelta(days=i)
            cap = f"{hook}\n\nbody\nDay {100 + i} · Why we do what we do #{i} · follow\n#krishna"
            analytics.record(db, "instagram", f"m{i}", cap, common.iso(posted), f"https://ig/p/{i}",
                             {"views": views, "shares": 5}, t=posted + dt.timedelta(hours=80))
        P = lessons.paths("temple")
        common.save_json(P["metrics"], db)
        out = lessons.run("temple")["instagram"]
        md = P["out"].read_text(encoding="utf-8")
        self.assertIn("**Question** (hook type) does", md)
        self.assertIn("Day 120 hit", md)
        self.assertIn("Day 121 got", md)
        self.assertEqual({r["verdict"] for r in out if r["day"] == 120}, {"hit"})
        log1 = P["log"].read_text(encoding="utf-8")
        lessons.run("temple")
        self.assertEqual(P["log"].read_text(encoding="utf-8"), log1)


class MetaTests(unittest.TestCase):
    def setUp(self):
        write_config()
        self.video = video_file()

    def test_instagram_reel_flow(self):
        fake = FakeHTTP([
            (("POST", "/1789/media_publish"), {"id": "IGMEDIA"}),
            (("POST", "/1789/media"), {"id": "CONT", "uri": "https://rupload.facebook.com/ig-api-upload/v24.0/CONT"}),
            (("POST", "rupload.facebook.com"), {"success": True}),
            (("GET", "/CONT"), {"status_code": "FINISHED"}),
            (("GET", "/IGMEDIA"), {"permalink": "https://instagram.com/reel/x"}),
        ])
        res = Meta("temple", session=fake).ig_post_reel(str(self.video), "caption")
        self.assertEqual(res["id"], "IGMEDIA")
        up = [c for c in fake.calls if "rupload" in c[1]][0]
        self.assertEqual(up[2]["headers"]["Authorization"], "OAuth test-token")

    def test_facebook_reel_flow(self):
        fake = FakeHTTP([
            (("POST", "/555/video_reels"), lambda u, kw: {"video_id": "V1"} if kw["data"]["upload_phase"] == "start"
             else {"success": True}),
            (("POST", "rupload.facebook.com"), {"success": True}),
            (("GET", "/V1"), {"status": {"video_status": "ready"}, "permalink_url": "/reel/V1"}),
        ])
        res = Meta("temple", session=fake).fb_post_reel(str(self.video), "caption")
        self.assertEqual(res["permalink"], "https://www.facebook.com/reel/V1")

    def test_unconnected_brand(self):
        with self.assertRaises(common.MissingSecret):
            Meta("clinic")


class YouTubeTests(unittest.TestCase):
    def test_upload_short(self):
        common.save_json(youtube_api.token_file("temple"), {"access_token": "a", "refresh_token": "r",
                                                            "expires_at": int(common.now().timestamp()) + 9999})
        fake = FakeHTTP([
            (("POST", "/upload/youtube/v3/videos"), Resp({}, 200, {"Location": "https://up.youtube/session1"})),
            (("PUT", "up.youtube/session1"), {"id": "YT1"}),
        ])
        res = youtube_api.YouTube("temple", session=fake).upload_short(str(video_file()), "Title #Shorts", "d", ["t"])
        self.assertEqual(res["permalink"], "https://www.youtube.com/shorts/YT1")
        meta = json.loads(fake.calls[0][2]["data"])
        self.assertEqual(meta["status"]["privacyStatus"], "public")
        self.assertFalse(meta["status"]["selfDeclaredMadeForKids"])


class TikTokTests(unittest.TestCase):
    def setUp(self):
        common.save_json(tiktok_api.token_file("temple"), {"access_token": "a", "refresh_token": "r",
                                                           "expires_at": int(common.now().timestamp()) + 9999})

    def test_chunk_plan(self):
        self.assertEqual(tiktok_api.chunk_plan(2048), (2048, 1))
        size = 150 * 1024 * 1024
        chunk, n = tiktok_api.chunk_plan(size)
        self.assertTrue(5 * 2**20 <= size - chunk * (n - 1) <= 128 * 2**20)

    def test_inbox_upload(self):
        fake = FakeHTTP([
            (("POST", "/inbox/video/init/"), {"data": {"publish_id": "P1", "upload_url": "https://up.tiktok/x"},
                                              "error": {"code": "ok"}}),
            (("PUT", "up.tiktok"), {}),
            (("POST", "/status/fetch/"), {"data": {"status": "SEND_TO_USER_INBOX"}, "error": {"code": "ok"}}),
        ])
        res = tiktok_api.TikTok("temple", session=fake).post_video(str(video_file(size=2048)), "cap", mode="inbox")
        self.assertEqual(res["status"], "SEND_TO_USER_INBOX")

    def test_not_logged_in(self):
        with self.assertRaises(common.MissingSecret):
            tiktok_api.TikTok("indane")


AI_ANSWER = {"hook": "Why did the gas smell at midnight?", "story": "Meena smelled gas. She opened the windows. "
             "Then she called the agency.", "keyword": "safe", "share_line": "cooks for the family",
             "seo_line": "gas leak what to do, LPG safety tips", "keywords": ["gas leak", "lpg safety"],
             "hashtags": ["gas safety", "#TamilNadu", "kitchen tips"], "youtube_title": "What to do when you smell gas",
             "youtube_tags": ["gas leak", "LPG", "safety"] + [f"tag{i}" for i in range(80)]}


class CaptionerTests(unittest.TestCase):
    def setUp(self):
        sys.modules["llm"] = types.SimpleNamespace(chat_json=lambda *a, **k: dict(AI_ANSWER))
        captioner.frames = lambda video, outdir, n=4: []
        captioner.transcribe = lambda video, cache: "some speech"

    def tearDown(self):
        sys.modules.pop("llm", None)

    def test_new_video_all_platforms(self):
        item = {"id": "indane-tg5", "brand": "indane", "video": str(video_file()), "note": "night leak story"}
        caps = captioner.write(item)
        ig = caps["instagram"]["caption"]
        self.assertTrue(ig.startswith("Why did the gas smell at midnight?"))
        self.assertIn("#Indane", ig)
        self.assertIn("#gassafety", ig)
        self.assertIn("WhatsApp", ig)                      # brand CTA
        self.assertTrue(caps["youtube"]["title"].endswith("#Shorts"))
        self.assertLessEqual(sum(len(t) + 2 for t in caps["youtube"]["tags"]), 450)
        self.assertEqual(item["captions_by"], "local-ai")

    def test_keyword_cta_and_disclaimer(self):
        t = captioner.write({"id": "temple-tg1", "brand": "temple", "video": str(video_file()), "note": ""})
        self.assertIn('Comment "SAFE" and send this to someone who cooks for the family', t["instagram"]["caption"])
        c = captioner.write({"id": "clinic-tg1", "brand": "clinic", "video": str(video_file()), "note": ""})
        self.assertIn("Educational only", c["instagram"]["caption"])

    def test_pipeline_caption_kept(self):
        cap = common.CAPTIONS / "day106-en.txt"
        item = {"id": "temple-day106-en", "brand": "temple", "video": str(video_file()), "caption_file": str(cap)}
        caps = captioner.write(item)
        self.assertEqual(caps["instagram"]["caption"], cap.read_text(encoding="utf-8").strip())
        self.assertIn("#Shorts", caps["youtube"]["title"])

    def test_ai_down_uses_fallback(self):
        def boom(*a, **k):
            raise common.ApiError("ollama down")
        sys.modules["llm"] = types.SimpleNamespace(chat_json=boom)
        caps = captioner.write({"id": "x", "brand": "indane", "video": str(video_file()), "note": "Bujji says hi"})
        self.assertIn("Bujji says hi", caps["instagram"]["caption"])


class FakeTelegram:
    def __init__(self):
        self.videos = {"temple": [], "indane": [], "clinic": []}
        self.texts = {"temple": [], "indane": [], "clinic": []}
        self.sent = []
        self.next_id = 1000

    def new_videos(self, brand, after_id=0):
        return [v for v in self.videos[brand] if v["id"] > after_id]

    def download(self, brand, msg_id, dest):
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        Path(dest).write_bytes(b"v" * 100)
        return dest

    def messages(self, brand, after_id=0):
        return [m for m in self.texts[brand] if m[0] > after_id]

    def send(self, brand, text, files=(), reply_to=None):
        self.next_id += 1
        self.sent.append((brand, text, reply_to))
        return [self.next_id]


class FakePlatforms:
    def __init__(self, fail=()):
        self.fail, self.posted = set(fail), []

    def ig_post_reel(self, video, cap):
        return self._go("instagram")

    def fb_post_reel(self, video, cap):
        return self._go("facebook")

    def upload_short(self, video, title, desc, tags):
        return self._go("youtube")

    def post_video(self, video, cap, mode, privacy):
        return self._go("tiktok")

    def _go(self, p):
        if p in self.fail:
            raise common.ApiError(f"{p} down")
        self.posted.append(p)
        return {"id": p + "1", "permalink": f"https://{p}/1"}


class PosterTests(unittest.TestCase):
    def setUp(self):
        common.save_json(poster.QUEUE, [])
        common.save_json(poster.CURSORS, {})
        self.tg = FakeTelegram()
        sys.modules["telegram_bridge"] = self.tg
        sys.modules["llm"] = types.SimpleNamespace(chat_json=lambda *a, **k: dict(AI_ANSWER))
        captioner.frames = lambda video, outdir, n=4: []
        captioner.transcribe = lambda video, cache: ""

    def tearDown(self):
        sys.modules.pop("telegram_bridge", None)
        sys.modules.pop("llm", None)

    def make_due(self, iid):
        q = poster.load()
        poster.find(q, iid)["post_at"] = common.iso(common.now() - dt.timedelta(minutes=1))
        poster.save(q)

    def test_channel_drop_to_dry_run(self):
        write_config(live=False)
        self.tg.videos["indane"].append({"id": 7, "text": "Bujji gas leak tip", "file_name": "a.mp4", "size": 100})
        poster.run()
        item = poster.find(poster.load(), "indane-tg7")
        self.assertEqual(item["status"], "scheduled")
        t = common.parse_time(item["post_at"]).astimezone(IST)
        self.assertEqual(t.strftime("%H:%M"), "09:00")                  # Indane's slot
        self.assertTrue(any("Captions ready" in s[1] and s[2] == 7 for s in self.tg.sent))
        self.make_due("indane-tg7")
        poster.run()
        self.assertEqual(poster.find(poster.load(), "indane-tg7")["status"], "dry_run_done")
        poster.run()                                                    # no duplicate item from the same video
        self.assertEqual(len(poster.load()), 1)

    def test_two_drops_take_two_days(self):
        write_config(live=False)
        self.tg.videos["temple"] += [{"id": 1, "text": "a", "file_name": "a.mp4"},
                                     {"id": 2, "text": "b", "file_name": "b.mp4"}]
        poster.run()
        q = poster.load()
        t1, t2 = (common.parse_time(poster.find(q, f"temple-tg{i}")["post_at"]) for i in (1, 2))
        self.assertEqual((t2 - t1).days, 1)

    def test_live_posts_skips_unconnected_and_retries(self):
        write_config(live=True)
        self.tg.videos["temple"].append({"id": 3, "text": "x", "file_name": "a.mp4"})
        poster.run(clients={})
        self.make_due("temple-tg3")
        fake = FakePlatforms(fail={"youtube"})
        clients = {("meta", "temple"): fake, ("youtube", "temple"): fake}   # tiktok: not connected
        poster.run(clients=clients)
        item = poster.find(poster.load(), "temple-tg3")
        self.assertEqual(item["status"], "scheduled")                   # youtube to retry
        self.assertIn("skipped", item["results"]["tiktok"])
        fake.fail.clear()
        poster.run(clients=clients)
        item = poster.find(poster.load(), "temple-tg3")
        self.assertEqual(item["status"], "posted")
        self.assertEqual(sorted(fake.posted), ["facebook", "instagram", "youtube"])

    def test_replies_skip_and_time(self):
        write_config(live=False)
        self.tg.videos["clinic"] += [{"id": 10, "text": "x", "file_name": "a.mp4"},
                                     {"id": 11, "text": "y", "file_name": "b.mp4"}]
        poster.run()
        self.tg.texts["clinic"] += [(20, "skip", 10), (21, "time 20:30", 11), (22, "skip", None)]
        poster.run()
        q = poster.load()
        self.assertEqual(poster.find(q, "clinic-tg10")["status"], "skipped")
        t = common.parse_time(poster.find(q, "clinic-tg11")["post_at"]).astimezone(IST)
        self.assertEqual(t.strftime("%H:%M"), "20:30")

    def test_pipeline_needs_ok(self):
        write_config(live=False)
        item = poster.add("day106-en", "temple")
        poster.run()
        self.assertEqual(poster.find(poster.load(), "temple-day106-en")["status"], "captioned")   # waits
        self.tg.texts["temple"].append((50, "ok", item["tg_msg"]))
        poster.run()
        self.assertEqual(poster.find(poster.load(), "temple-day106-en")["status"], "scheduled")


if __name__ == "__main__":
    unittest.main()
