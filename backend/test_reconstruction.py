import asyncio
import json
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from fastapi import HTTPException

import brain
import main
from model_output import ModelOutputError


class ReconstructionTests(unittest.TestCase):
    def completion(self, payload):
        return SimpleNamespace(choices=[SimpleNamespace(finish_reason='stop',
            message=SimpleNamespace(content=json.dumps(payload))
        )])

    def test_rewrite_returns_original_and_enhanced_bullets(self):
        payload = {"bullets": [{"original": "Built an API", "enhanced": "Developed an API"}]}
        client = SimpleNamespace(chat=SimpleNamespace(completions=SimpleNamespace(
            create=lambda **kwargs: self.completion(payload)
        )))
        with patch.object(brain, "groq_client", client):
            self.assertEqual(brain.rewrite_resume_bullets("Built an API"), payload)

    def test_rewrite_incorporates_interview_transcript_and_context(self):
        payload = {"bullets": [{"original": "Built an API", "enhanced": "Developed a Python REST API with Redis caching"}]}
        captured = {}

        def fake_create(**kwargs):
            captured["messages"] = kwargs["messages"]
            return self.completion(payload)

        client = SimpleNamespace(chat=SimpleNamespace(completions=SimpleNamespace(create=fake_create)))
        context = json.dumps({
            "job_description": "Backend Engineer requiring Redis caching",
            "code": "--- FILE: app.py ---\ndef cache(): pass",
        })
        transcript = "Agent: How did you handle scaling?\nCandidate: I added Redis caching in Python."
        with patch.object(brain, "groq_client", client):
            result = brain.rewrite_resume_bullets("Built an API", transcript, context)
        self.assertEqual(result, payload)
        user_msg = captured["messages"][1]["content"]
        sys_msg = captured["messages"][0]["content"]
        self.assertIn("MOCK INTERVIEW TRANSCRIPT", user_msg)
        self.assertIn("I added Redis caching in Python.", user_msg)
        self.assertIn("Backend Engineer requiring Redis caching", user_msg)
        self.assertIn("app.py", user_msg)
        self.assertIn("interview transcript is provided", sys_msg)

    def test_rewrite_rejects_oversized_transcript_or_malformed_context(self):
        with self.assertRaises(ModelOutputError):
            brain.rewrite_resume_bullets("Built an API", "x" * 60001)
        with self.assertRaises(ModelOutputError):
            brain.rewrite_resume_bullets("Built an API", "Candidate: Answer.", "{broken")

    def test_rewrite_matches_hyphenated_and_smart_quote_pdf_text(self):
        resume = "Created RW’s automated framework for high-\nperforming REST services."
        payload = {"bullets": [{"original": "Created RW's automated framework for high-performing REST services.", "enhanced": "Built RW's automated test framework."}]}
        client = SimpleNamespace(chat=SimpleNamespace(completions=SimpleNamespace(
            create=lambda **kwargs: self.completion(payload)
        )))
        with patch.object(brain, "groq_client", client):
            self.assertEqual(brain.rewrite_resume_bullets(resume), payload)

    def test_rewrite_rejects_report_and_malformed_bullets(self):
        for payload in ({"phase2_corrections": []}, {"bullets": []},
                        {"bullets": [{"original": "Built an API", "enhanced": None}]}):
            with self.subTest(payload=payload):
                client = SimpleNamespace(chat=SimpleNamespace(completions=SimpleNamespace(
                    create=lambda **kwargs: self.completion(payload)
                )))
                with patch.object(brain, "groq_client", client), self.assertRaises(ValueError):
                    brain.rewrite_resume_bullets("Built an API")

    def test_resume_mode_uses_rewrite_and_forwards_interview_context(self):
        payload = {"bullets": [{"original": "Built an API", "enhanced": "Developed an API"}]}
        with patch.object(brain, "rewrite_resume_bullets", return_value=payload) as rewrite:
            result = asyncio.run(main.rebuild_endpoint(main.RebuildRequest(
                resume_text="Built an API",
                spoken_transcript="Candidate: Used Redis.",
                context='{"job_description":"Backend"}',
                mode="resume",
            )))
        self.assertEqual(result, payload)
        rewrite.assert_called_once_with("Built an API", "Candidate: Used Redis.", '{"job_description":"Backend"}')

    def test_existing_interview_request_preserves_report(self):
        report = {"overall_defense_score": 82, "phase2_corrections": []}
        with patch.object(main, "reconstruct_resume", return_value=report) as reconstruct:
            result = asyncio.run(main.rebuild_endpoint(main.RebuildRequest(
                resume_text="Built an API", spoken_transcript="I used Python"
            )))
        self.assertEqual(result, report)
        reconstruct.assert_called_once_with("Built an API", "I used Python", "")

    def test_empty_resume_is_rejected_before_ai_request(self):
        with patch.object(brain, "rewrite_resume_bullets") as rewrite:
            with self.assertRaises(HTTPException) as failure:
                asyncio.run(main.rebuild_endpoint(main.RebuildRequest(resume_text=" ", mode="resume")))
        self.assertEqual(failure.exception.status_code, 400)
        rewrite.assert_not_called()

    def test_ai_failure_returns_error_instead_of_success_report(self):
        with patch.object(brain, "rewrite_resume_bullets", side_effect=ValueError("invalid output")):
            with self.assertLogs(main.logger, level="ERROR"), self.assertRaises(HTTPException) as failure:
                asyncio.run(main.rebuild_endpoint(main.RebuildRequest(resume_text="Built an API", mode="resume")))
        self.assertEqual(failure.exception.status_code, 502)


if __name__ == "__main__":
    unittest.main()
