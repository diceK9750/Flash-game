import os
import runpy
import sys
import unittest
from pathlib import Path
from unittest.mock import patch


class VoiceGenerationGuardTest(unittest.TestCase):
    def test_shipped_voice_is_rejected_before_request(self):
        script = Path(__file__).resolve().parents[1] / "scripts/gemini_tts_generate.py"
        with patch.object(sys, "argv", [str(script), "--keys", "hero_launch"]), \
             patch.dict(os.environ, {"GEMINI_API_KEY": "test-only"}), \
             patch("urllib.request.urlopen", side_effect=AssertionError("unexpected network call")) as request:
            with self.assertRaisesRegex(SystemExit, "Refusing to regenerate shipped voice assets"):
                runpy.run_path(str(script), run_name="__main__")
            request.assert_not_called()


if __name__ == "__main__":
    unittest.main()
