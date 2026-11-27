"""Offline tests: fake Meta/TikTok servers, a temp data folder, no network, nothing posted.

  D:\\QuantumReels\\venv\\Scripts\\python.exe -m unittest tools/autopilot/test_autopilot.py -v"""
import datetime as dt
import json
import os
import sys
import tempfile
import types
import unittest
from pathlib import Path

TMP = tempfile.mkdtemp(prefix="autopilot-test-")
os.environ["AUTOPILOT_DATA_DIR"] = os.path.join(TMP, "data")
os.environ["AUTOPILOT_PRIVATE_DIR"] = os.path.join(TMP, "private")
os.environ.update(META_PAGE_TOKEN="test-token", IG_USER_ID="1789", FB_PAGE_ID="555",
                  TIKTOK_CLIENT_KEY="k", TIKTOK_CLIENT_SECRET="s")
os.environ.pop("TG_API_ID", None)
sys.path.insert(0, os.path.dirname(__file__))

import common  # noqa: E402
import lessons  # noqa: E402
import analytics  # noqa: E402
import poster  # noqa: E402
import research  # noqa: E402
from meta_api import Meta  # noqa: E402
import tiktok_api  # noqa: E402

IST = common.IST


class Resp:
    def __init__(self, body, status=200):
        self.body, self.status_code = body, status
        self.text = json.dumps(body)

    def json(self):
        return self.body


class FakeHTTP:
    """Routes (method, url-substring) -> body or callable; records every call."""

    def __init__(self, routes):
        self.routes, self.calls = routes, []

    def request(self, method, url, **kw):
        self.calls.append((method, url, kw))
        for (m, frag), body in self.routes:
            if m == method and frag in url:
                b = body(url, kw) if callable(body) else body
                return Resp(b)
        return Resp({"error": {"message": f"no route {method} {url}", "code": 100}}, 400)


def write_config(**over):
    cfg = dict(common.DEFAULT_CONFIG)
    cfg.update(over)
    common.save_json(common.DATA / "config.json", cfg)


class CaptionTests(unittest.TestCase):
    def test_real_caption(self):
        text = (common.CAPTIONS / "day106-en.txt").read_text(encoding="utf-8")
        f = common.parse_caption(text)
        self.assertEqual(f["day"], 106)
        self.assertEqual(f["series"], "Why we do what we do")
        self.assertEqual(f["cta_word"], "ANNAM")
        self.assertEqual(f["hook_type"], "question")
        self.assertTrue(f["share_ask"])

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


class ResearchTests(unittest.TestCase):
    def setUp(self):
        write_config(research_accounts=["templeA", "private_acc"])

    def test_outliers_and_bank(self):
        path = research.run(meta=FakeMetaResearch())
        text = path.read_text(encoding="utf-8")
        self.assertIn("Why did Krishna laugh?", text)
        self.assertIn("skipped", text)
        bank = research.BANK.read_text(encoding="utf-8")
        self.assertEqual(bank.count("Why did Krishna laugh?"), 1)
        research.run(meta=FakeMetaResearch())      # second run must not bank the same hook twice
        self.assertEqual(research.BANK.read_text(encoding="utf-8").count("Why did Krishna laugh?"), 1)


class LessonsTests(unittest.TestCase):
    def test_patterns_hits_flops(self):
        write_config()
        db = {}
        t0 = common.now() - dt.timedelta(days=40)
        for i in range(24):
            q = i % 2 == 0
            hook = "Why did Krishna cry?" if q else "Krishna met a king"
            views = 3000 if q else 1500
            if i == 20:
                views = 12000      # a hit
            if i == 21:
                views = 300        # a flop (statement hook)
            posted = t0 + dt.timedelta(days=i)
            cap = f"{hook}\n\nbody\nDay {100 + i} · Why we do what we do #{i} · follow\n#krishna"
            analytics.record(db, "instagram", f"m{i}", cap, common.iso(posted), f"https://ig/p/{i}",
                             {"views": views, "shares": 5, "saves": 3, "avg_watch_s": 12.5},
                             t=posted + dt.timedelta(hours=80))
        common.save_json(lessons.METRICS, db)
        out = lessons.run()["instagram"]
        md = lessons.OUT.read_text(encoding="utf-8")
        self.assertIn("**Question** (hook type) does", md)
        self.assertIn("better", md)
        self.assertIn("Day 120 hit", md)
        self.assertIn("Day 121 got", md)
        self.assertEqual({r["verdict"] for r in out if r["day"] == 120}, {"hit"})
        log1 = lessons.LOG.read_text(encoding="utf-8")
        lessons.run()      # judged reels are logged once only
        self.assertEqual(lessons.LOG.read_text(encoding="utf-8"), log1)


class MetaTests(unittest.TestCase):
    def setUp(self):
        write_config()
        self.video = Path(TMP) / "v.mp4"
        self.video.write_bytes(b"0" * 1000)

    def test_instagram_reel_flow(self):
        fake = FakeHTTP([
            (("POST", "/1789/media_publish"), {"id": "IGMEDIA"}),
            (("POST", "/1789/media"), {"id": "CONT", "uri": "https://rupload.facebook.com/ig-api-upload/v24.0/CONT"}),
            (("POST", "rupload.facebook.com"), {"success": True}),
            (("GET", "/CONT"), {"status_code": "FINISHED"}),
            (("GET", "/IGMEDIA"), {"permalink": "https://instagram.com/reel/x", "timestamp": "2026-11-28T13:30:00+0000"}),
        ])
        res = Meta(session=fake).ig_post_reel(str(self.video), "caption")
        self.assertEqual(res["id"], "IGMEDIA")
        up = [c for c in fake.calls if "rupload" in c[1]][0]
        self.assertEqual(up[2]["headers"]["file_size"], "1000")
        self.assertEqual(up[2]["headers"]["Authorization"], "OAuth test-token")
        first = fake.calls[0][2]["data"]
        self.assertEqual((first["media_type"], first["upload_type"]), ("REELS", "resumable"))

    def test_facebook_reel_flow(self):
        fake = FakeHTTP([
            (("POST", "/555/video_reels"), lambda u, kw: {"video_id": "V1", "upload_url": "https://rupload.facebook.com/video-upload/v24.0/V1"}
             if kw["data"]["upload_phase"] == "start" else {"success": True}),
            (("POST", "rupload.facebook.com"), {"success": True}),
            (("GET", "/V1"), {"status": {"video_status": "ready"}, "permalink_url": "/reel/V1"}),
        ])
        res = Meta(session=fake).fb_post_reel(str(self.video), "caption")
        self.assertEqual(res["permalink"], "https://www.facebook.com/reel/V1")
        finish = [c for c in fake.calls if c[0] == "POST" and isinstance(c[2].get("data"), dict) and c[2]["data"].get("upload_phase") == "finish"]
        self.assertEqual(finish[0][2]["data"]["description"], "caption")

    def test_insights_skip_bad_metrics(self):
        def ins(u, kw):
            m = kw["params"]["metric"]
            if m == "follows":
                return {"error": {"message": "invalid metric"}}
            return {"data": [{"name": m, "values": [{"value": 42000 if m == "ig_reels_avg_watch_time" else 7}]}]}
        fake = FakeHTTP([(("GET", "/M1/insights"), ins)])
        out = Meta(session=fake).ig_insights("M1")
        self.assertEqual(out["views"], 7)
        self.assertIsNone(out["follows"])
        self.assertEqual(out["avg_watch_s"], 42.0)


class TikTokTests(unittest.TestCase):
    def setUp(self):
        common.save_json(tiktok_api.TOKEN_FILE, {"access_token": "a", "refresh_token": "r",
                                                 "expires_at": int(common.now().timestamp()) + 9999})
        self.video = Path(TMP) / "t.mp4"
        self.video.write_bytes(b"1" * 2048)

    def test_chunk_plan(self):
        self.assertEqual(tiktok_api.chunk_plan(2048), (2048, 1))
        size = 150 * 1024 * 1024
        chunk, n = tiktok_api.chunk_plan(size)
        self.assertEqual(n, 15)
        self.assertTrue(5 * 2**20 <= size - chunk * (n - 1) <= 128 * 2**20)

    def test_inbox_upload(self):
        fake = FakeHTTP([
            (("POST", "/inbox/video/init/"), {"data": {"publish_id": "P1", "upload_url": "https://up.tiktok/x"},
                                              "error": {"code": "ok"}}),
            (("PUT", "up.tiktok"), {}),
            (("POST", "/status/fetch/"), {"data": {"status": "SEND_TO_USER_INBOX"}, "error": {"code": "ok"}}),
        ])
        res = tiktok_api.TikTok(session=fake).post_video(str(self.video), "cap", mode="inbox")
        self.assertEqual(res["status"], "SEND_TO_USER_INBOX")
        put = [c for c in fake.calls if c[0] == "PUT"][0]
        self.assertEqual(put[2]["headers"]["Content-Range"], "bytes 0-2047/2048")

    def test_direct_refuses_disallowed_privacy(self):
        fake = FakeHTTP([(("POST", "/creator_info/query/"), {"data": {"privacy_level_options": ["SELF_ONLY"]},
                                                              "error": {"code": "ok"}})])
        with self.assertRaises(common.ApiError):
            tiktok_api.TikTok(session=fake).post_video(str(self.video), "cap", mode="direct",
                                                       privacy="PUBLIC_TO_EVERYONE")


class FakePoster:
    def __init__(self, fail=()):
        self.fail, self.posted = set(fail), []

    def ig_post_reel(self, video, cap):
        return self._go("instagram")

    def fb_post_reel(self, video, cap):
        return self._go("facebook")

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
        self.reel = "day106-en"
        common.find_reel(self.reel)   # needs the real rendered reel in the repo

    def due_item(self):
        q = poster.load()
        q[-1]["post_at"] = common.iso(common.now() - dt.timedelta(minutes=1))
        poster.save(q)

    def test_needs_approval_then_dry_run(self):
        write_config(live=False)
        poster.add(self.reel, at="19:00", telegram=False)
        self.due_item()
        poster.run()
        self.assertEqual(poster.load()[-1]["status"], "awaiting_approval")   # no yes, no post
        poster.set_status("day106", "approved")
        poster.run()
        item = poster.load()[-1]
        self.assertEqual(item["status"], "dry_run_done")
        self.assertTrue(all(r["dry_run"] for r in item["results"].values()))

    def test_live_posts_once_and_retries_failures(self):
        write_config(live=True)
        poster.add(self.reel, telegram=False)
        poster.set_status(self.reel, "approved")
        self.due_item()
        fake = FakePoster(fail={"tiktok"})
        poster.run(clients={"meta": fake, "tiktok": fake})
        item = poster.load()[-1]
        self.assertEqual(item["status"], "approved")              # tiktok still to do
        self.assertEqual(sorted(item["results"]), ["facebook", "instagram"])
        fake.fail.clear()
        poster.run(clients={"meta": fake, "tiktok": fake})
        self.assertEqual(poster.load()[-1]["status"], "posted")
        self.assertEqual(sorted(fake.posted), ["facebook", "instagram", "tiktok"])   # never twice

    def test_gives_up_after_three_tries(self):
        write_config(live=True, platforms=["tiktok"])
        poster.add(self.reel, telegram=False)
        poster.set_status(self.reel, "approved")
        self.due_item()
        fake = FakePoster(fail={"tiktok"})
        for _ in range(3):
            poster.run(clients={"tiktok": fake})
        self.assertEqual(poster.load()[-1]["status"], "failed")

    def test_telegram_replies(self):
        write_config(live=False)
        sent = []
        fake_tg = types.SimpleNamespace(
            send=lambda text, files=(): sent.append(text) or [100 + len(sent)],
            replies=lambda after: [(150, "Reel ready: yes day106 ... (our own text)"), (151, "time day106 20:30"),
                                   (152, "yes day106")])
        sys.modules["telegram_bridge"] = fake_tg
        try:
            poster.add(self.reel)
            q = poster.load()
            poster.read_replies(q)
            item = q[-1]
            self.assertEqual(item["status"], "approved")
            self.assertEqual(common.parse_time(item["post_at"]).astimezone(IST).strftime("%H:%M"), "20:30")
            self.assertIn("Reel ready: day106-en", sent[0])
        finally:
            del sys.modules["telegram_bridge"]

    def test_caption_limits(self):
        self.assertTrue(poster.check_caption("x" * 2300))
        self.assertTrue(poster.check_caption(" ".join(f"#t{i}" for i in range(31))))
        self.assertFalse(poster.check_caption("fine #a #b"))


if __name__ == "__main__":
    unittest.main()
