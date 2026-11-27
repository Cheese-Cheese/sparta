"""Caller-owned context tests across active endpoints; no network or live models required."""
import json
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

import brain
import ingest_github
import main
from analysis_context import MAX_CODE_CONTEXT_CHARS
from resume_limits import MAX_RESUME_CHARS
from test_fixtures import audit_fixture


def snapshot(candidate):
    return {
        'resume_text': f'{candidate}: Experience building Python services. Skills: Python.',
        'code': f'--- FILE: {candidate}.py ---\ndef {candidate}_service(): pass',
        'has_github': True, 'repo_url': f'https://github.com/reader/{candidate}',
        'job_description': f'{candidate} job requirements',
        'interview_metadata': {'target_seniority': f'{candidate} Engineer'},
    }


class AnalysisIsolationTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(main.app)
        main.REPO_CACHE.clear()
        self.addCleanup(main.REPO_CACHE.clear)
        network = patch.object(ingest_github.requests, 'get', side_effect=AssertionError('Unexpected live GitHub request'))
        network.start()
        self.addCleanup(network.stop)

    def post(self, endpoint, context, **fields):
        return self.client.post(endpoint, json={'context': json.dumps(context), **fields})

    def test_interleaved_uploads_keep_chat_and_rebuild_with_their_caller(self):
        saved = []
        for candidate in ('alice', 'bob'):
            data = snapshot(candidate)
            with patch.object(main, 'extract_text_intelligently', return_value=data['resume_text']), patch.object(
                brain, 'validate_is_resume', return_value=(True, '')
            ), patch.object(brain, 'analyze_resume_vs_code', return_value=json.dumps(audit_fixture())), patch.object(
                ingest_github, 'fetch_repo_content', return_value=data['code']
            ):
                result = self.client.post('/analyze', files={'file': ('resume.pdf', b'fixture', 'application/pdf')},
                                          data={'github_url': data['repo_url'], 'job_description': data['job_description']})
            self.assertEqual(result.status_code, 200)
            saved.append(json.loads(result.json()['data']))
        for index in (0, 1, 0):
            data = saved[index]
            with patch.object(brain, 'get_chat_response', return_value='Question') as chat:
                self.assertEqual(self.post('/chat', data, message='Answer').status_code, 200)
            self.assertIn(data['resume_text'], chat.call_args.args[3])
            self.assertIn(data['code'], chat.call_args.args[3])

    def test_chat_works_without_a_previous_upload_or_cache_record(self):
        data = snapshot('alice')
        main.REPO_CACHE.clear()
        with patch.object(brain, 'get_chat_response', return_value='Question') as chat:
            result = self.post('/chat', data, message='Answer')
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.json()['response'], 'Question')
        self.assertIn('alice', chat.call_args.args[3])

    def test_resume_only_snapshots_work_without_repository_evidence(self):
        data = snapshot('alice')
        data.update(code='', has_github=False, repo_url=None)
        with patch.object(brain, 'get_chat_response', return_value='Question') as chat:
            self.assertEqual(self.post('/chat', data, message='Answer').status_code, 200)
        self.assertIn('NO CODE PROVIDED', chat.call_args.args[3])
        self.assertIn('alice', chat.call_args.args[3])

    def test_shared_repository_cache_never_reuses_candidate_resume_data(self):
        shared_url = 'https://github.com/reader/shared'
        code = '--- FILE: shared.py ---\ndef shared_service(): pass'
        results = []
        with patch.object(ingest_github, 'fetch_repo_content', return_value=code) as fetch, patch.object(
            brain, 'validate_is_resume', return_value=(True, '')
        ), patch.object(brain, 'analyze_resume_vs_code', return_value=json.dumps(audit_fixture())):
            for candidate in ('alice', 'bob'):
                with patch.object(main, 'extract_text_intelligently', return_value=snapshot(candidate)['resume_text']):
                    res = self.client.post('/analyze', files={'file': ('resume.pdf', b'fixture', 'application/pdf')},
                                           data={'github_url': shared_url, 'job_description': f'{candidate} JD'})
                results.append(json.loads(res.json()['data']))
        self.assertEqual(fetch.call_count, 1)
        self.assertIn('alice', results[0]['resume_text'])
        self.assertIn('bob', results[1]['resume_text'])
        self.assertNotIn('alice', results[1]['resume_text'])
        self.assertNotIn('bob', results[0]['resume_text'])

    def test_chat_rejects_missing_malformed_and_oversized_context_before_work(self):
        cases = [('', 400), ('{broken', 400), ('[]', 409), ('{}', 409),
                 (json.dumps({'resume_text': 'Resume', 'has_github': True}), 409),
                 (json.dumps({'resume_text': 'Resume', 'job_description': []}), 400),
                 (json.dumps({'resume_text': 'Resume', 'interview_metadata': []}), 400),
                 (json.dumps({'resume_text': 'x' * (MAX_RESUME_CHARS + 1)}), 413),
                 (json.dumps({'resume_text': 'Resume', 'code': 'x' * (MAX_CODE_CONTEXT_CHARS + 1)}), 413)]
        with patch.object(brain, 'get_chat_response') as chat:
            for context, status in cases:
                with self.subTest(status=status):
                    result = self.client.post('/chat', json={'context': context, 'message': 'Answer'})
                    self.assertEqual(result.status_code, status)
            chat.assert_not_called()

    def test_legacy_unwired_routes_are_removed(self):
        for route in ('/upload', '/validate_resume', '/extract_projects', '/add_repo', '/interview_start', '/generate_resume'):
            self.assertEqual(self.client.post(route).status_code, 404)


if __name__ == '__main__':
    unittest.main()
