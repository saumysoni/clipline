"""Hosted transcription (pipeline/transcribe_hosted.py, TRANSCRIBE_PROVIDER): the sound in pieces cut at quiet moments,
words moved onto the vlog's clock with their punctuation, Pause keeping what's fully heard (a resume asks only for the
rest), the speech model here carrying on when the service fails, and the privacy policy naming the service only while
it's used."""
from tests import _env  # noqa: F401  (first: clean settings)

import importlib
import json
import os
import tempfile
import types
import unittest
from pathlib import Path
from unittest import mock

import numpy as np

from tests import fakes as F

T = importlib.import_module("pipeline.transcribe")
H = importlib.import_module("pipeline.transcribe_hosted")
SR = T.SAMPLE_RATE


class Halt(Exception):
    pass


class FakeService:
    """Answers like Groq's verbose_json: a word every 10 s of the piece, without punctuation; the segments have it."""

    def __init__(self, fail_on=None):
        self.asked, self.fail_on = [], fail_on

    def __call__(self, name, data, language):
        secs = int(data.decode()) / SR
        self.asked.append(round(secs))
        if self.fail_on is not None and len(self.asked) - 1 == self.fail_on:
            raise RuntimeError("Groq answered 503: busy")
        words = [{"word": f"w{t}", "start": t + 1.0, "end": t + 1.5} for t in range(0, int(secs) - 1, 10)]
        return {"text": " ".join(w["word"] for w in words), "words": words,
                "segments": [{"text": " " + " ".join(f"W{t}." for t in range(0, int(secs) - 1, 10))}]}


class Batched:  # the speech model here (faster-whisper), for the fallback
    calls = []

    def __init__(self, model):
        pass

    def transcribe(self, audio, **kw):
        Batched.calls.append(round(len(audio) / SR))
        segs = [types.SimpleNamespace(start=t, end=t + 10, words=[types.SimpleNamespace(word=f" local{t}", start=t, end=t + 1)])
                for t in range(0, int(len(audio) / SR), 10)]
        return iter(segs), types.SimpleNamespace(language="en")


class Hosted(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.dir.cleanup)
        self.out = Path(self.dir.name) / "transcript.json"
        self.service = FakeService()
        Batched.calls = []
        for p in (mock.patch.dict(os.environ, {"TRANSCRIBE_PROVIDER": "groq", "GROQ_API_KEY": "k",
                                               "TRANSCRIBE_CHUNK_SECONDS": "600"}),
                  mock.patch.object(T, "load_audio", lambda v: np.zeros(1300 * SR, dtype=np.float32)),
                  mock.patch.object(H, "flac", lambda s: str(len(s)).encode()),
                  mock.patch.object(H, "_ask", self.service),
                  mock.patch.object(T, "whisper_model", lambda n: object()),
                  mock.patch.dict("sys.modules", {"faster_whisper": types.SimpleNamespace(BatchedInferencePipeline=Batched)})):
            p.start()
            self.addCleanup(p.stop)

    def test_only_with_a_provider_and_its_key(self):
        with mock.patch.dict(os.environ, {"TRANSCRIBE_PROVIDER": ""}):
            self.assertIsNone(H.provider())
        with mock.patch.dict(os.environ, {"GROQ_API_KEY": ""}):
            self.assertIsNone(H.provider())
        with mock.patch.dict(os.environ, {"TRANSCRIBE_PROVIDER": "openai", "OPENAI_API_KEY": "o"}):
            self.assertEqual((H.provider(), H.model_of("openai")), ("openai", "whisper-1"))
        self.assertEqual((H.provider(), H.model_of("groq")), ("groq", "whisper-large-v3-turbo"))

    def test_pieces_cover_the_sound_and_are_cut_at_a_quiet_moment(self):
        rng = np.random.default_rng(1)
        audio = rng.uniform(-0.5, 0.5, 1300 * SR).astype(np.float32)
        audio[int(603 * SR):int(603.5 * SR)] = 0  # a pause 3 s after the 10-minute mark
        ranges = H.pieces(audio, 600)
        self.assertEqual(ranges[0][0], 0)
        self.assertEqual(ranges[-1][1], len(audio))
        self.assertTrue(all(a[1] == b[0] for a, b in zip(ranges, ranges[1:])))  # no gap, no overlap
        self.assertTrue(603 <= ranges[0][1] / SR <= 603.5, ranges[0][1] / SR)
        self.assertEqual(len(ranges), 3)

    def test_words_land_on_the_vlogs_clock_with_punctuation_and_no_speech_model(self):
        with mock.patch.object(T, "whisper_model", side_effect=AssertionError("the speech model isn't needed")):
            data = T.transcribe("v.mp4", self.out)
        self.assertEqual(sorted(self.service.asked), [100, 600, 600])
        starts = [w["s"] for w in data["words"]]
        self.assertEqual(starts, sorted(starts))
        self.assertEqual(starts[:2], [1.0, 11.0])
        self.assertIn(601.0, starts)  # the second piece's first word, moved on by 600 s
        self.assertEqual(data["words"][0]["w"], "W0.")  # spelling and full stop from the segment text
        self.assertTrue(data["engine"].startswith("groq:"))
        self.assertTrue(data["segments"])

    def test_a_pause_keeps_whats_fully_heard_and_the_resume_asks_only_for_the_rest(self):
        def pause_after_first_piece(pct, msg):
            if "Transcribed 10:00" in msg:
                raise Halt()
        H_par = mock.patch.dict(os.environ, {"TRANSCRIBE_PARALLEL": "1"})
        with H_par, self.assertRaises(Halt):
            T.transcribe("v.mp4", self.out, pause_after_first_piece)
        self.assertFalse(self.out.exists())
        part = json.loads(T._partial_path(self.out).read_text())
        self.assertEqual(part["upto"], 600)
        self.service.asked.clear()
        data = T.transcribe("v.mp4", self.out)
        self.assertEqual(sorted(self.service.asked), [100, 600])  # only what was left
        self.assertEqual([w["s"] for w in data["words"]][-1], 1291.0)
        self.assertFalse(T._partial_path(self.out).exists())

    def test_when_the_service_fails_the_speech_model_here_carries_on(self):
        self.service.fail_on = 1
        with mock.patch.dict(os.environ, {"TRANSCRIBE_PARALLEL": "1"}), mock.patch.object(T, "print", create=True) as said:
            data = T.transcribe("v.mp4", self.out)
        self.assertTrue(any("couldn't transcribe" in str(c) for c in said.call_args_list))
        self.assertEqual(Batched.calls, [700])  # from the end of the piece Groq did hear
        texts = [w["w"] for w in data["words"]]
        self.assertIn("W0.", texts)
        self.assertIn("local0", texts)
        self.assertEqual([w["s"] for w in data["words"] if w["w"] == "local0"], [600])


class Policy(unittest.TestCase):
    def test_the_privacy_policy_names_the_service_only_while_its_used(self):
        c = F.client()
        self.assertNotIn("speech to text", c.get("/privacy").get_data(as_text=True))
        with mock.patch.dict(os.environ, {"TRANSCRIBE_PROVIDER": "groq", "GROQ_API_KEY": "k"}):
            page = c.get("/privacy").get_data(as_text=True)
        self.assertIn("<td>Groq (speech to text)</td>", page)


if __name__ == "__main__":
    unittest.main()
