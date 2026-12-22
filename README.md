<p align="center">
  <img src="frontend/public/sparta-shield.svg" alt="S.P.A.R.T.A. shield" width="84" />
</p>

# S.P.A.R.T.A.

**Smart Platform for Adversarial Readiness & Technical Assessment**

S.P.A.R.T.A. compares a resume with a job description and available GitHub repository evidence. It produces a review, runs a voice interview, and suggests resume improvements.

Repository evidence helps the interviewer ask specific technical questions. It does not prove who wrote the code or that every resume claim is true.

## What the application does

- **Resume review:** Extract PDF text, identify claims, compare skills with the job description, and calculate a readiness score.
- **GitHub ingestion:** Read supported repository files through GitHub's API, then include that evidence in the review and interview.
- **Voice interview:** Ask one question per turn, transcribe spoken answers, and follow the interview's topic progression.
- **Interview feedback:** Compare the spoken answers with the resume, job description, and available code evidence.
- **Resume reconstruction:** Generate editable replacements for existing bullets (from the review dashboard or directly at the end of the interview using spoken defense + JD/code context). Save selected replacements into a PDF copy without adding a summary page.
- **Themes:** Minimal brutalist styling, silver-and-crimson light/dark themes, animated headlines, and retro button feedback.

Dashboard reconstruction, interview feedback, and post-interview resume reconstruction are separate actions. Interview feedback does not automatically alter the uploaded PDF unless the user triggers **Rebuild resume** and saves a reconstructed copy.

### Resume PDF support

`/analyze` reads every page, in order, for PDFs of up to **20 pages**, **10 MB**, and **60,000 extracted characters**. These limits support ordinary resumes and longer CVs while bounding OCR work and model input.

Native text pages use PyMuPDF. Pages that need OCR use NVIDIA Nemotron individually. Mixed digital/scanned documents are supported, and empty pages are skipped. Digital PDFs do not require an NVIDIA key.

Oversized, unreadable, and password-protected documents return clear errors. An OCR failure identifies the affected page. The endpoint never returns a successful partial extraction after a page fails or a limit is exceeded.

The resume review and interview both receive the accepted document's complete extracted text, up to the same 60,000-character limit. OCR quality still depends on scan clarity.

## Main flow

```text
Resume PDF + job description
  → /analyze: extract text and find a repository URL
  → GitHub API: default branch → file tree → selected text blobs
  → Groq: compare resume claims, repository evidence, and job requirements
  → Dashboard: review results and choose the next action
      ├─ Resume reconstruction → edit/select replacements → download PDF copy
      └─ Interview → spoken answers → interview feedback & post-interview reconstruction → download PDF copy
```

### How GitHub evidence reaches the interview

1. `backend/main.py` accepts a repository URL or finds the first repository URL in the extracted resume text. Profile-only links are skipped.
2. `backend/ingest_github.py` detects the default branch unless the URL specifies a `/tree/...` branch. It downloads a bounded sample of text files.
3. `/analyze` includes `resume_text`, `code`, `repo_url`, `job_description`, `has_github`, interview metadata, `repository_coverage`, and checked source quotes in its JSON result.
4. The frontend saves that analysis in browser `sessionStorage` when the user opens the interview.
5. The interview sends the analysis as the `context` field through `/api/interrogation` to backend `/chat`.
6. `/chat` builds the model prompt from that request's snapshot. It does not read a shared last-upload record.

This handoff works after an unrelated upload or a backend worker restart. Missing or outdated context produces a request to analyze the resume again.

`has_github` is true only after a successful fetch supplies usable evidence. A failed fetch produces `github_error`, leaves `code` empty, and uses resume-only interview mode. Failed fetches are not cached.

### Post-interview reconstruction and caller-owned endpoints

There are no shared `current_user` or `pending_resume` globals on the backend. Every interview and reconstruction call carries its own snapshot/transcript payload so interleaved uploads and multi-worker restarts cannot leak another candidate's resume.

| Endpoint | Purpose | Inputs |
| --- | --- | --- |
| `POST /analyze` | Extract PDF text, fetch GitHub sample, audit & return snapshot JSON | Multipart `file`, optional `github_url`, `project_name`, `job_description` |
| `POST /chat` | Programmatic two-phase interview turn | JSON `{ message, history, context }` |
| `POST /rebuild` | Generate interview report (`mode="interview"`) or bullet rewrites (`mode="resume"`, optionally incorporating `spoken_transcript` and `context`) | JSON `{ resume_text, spoken_transcript, context, mode }` |
| `POST /export_resume` | In-place PDF redaction and replacement | Multipart `file` + JSON `bullets` list |
| `WS /ws/sparta-interview` | Separate Pipecat streaming VAD/STT/TTS + async judge prototype (no frontend caller) | WebSocket audio frames |

During navigation from `/` to `/interrogation`, the uploaded PDF is persisted locally in browser IndexedDB (`resume-storage.ts`, with an inline file-attachment fallback inside `RebuildModal`) so candidates can click **Rebuild resume with interview context** and export a modified PDF directly after finishing the interview.

### GitHub coverage and limits

- Public repositories can be read without a token. A backend `GITHUB_TOKEN` provides authenticated access, subject to its permissions and API limits. If a configured token returns HTTP `401`, the fetcher retries once unauthenticated for public access.
- GitHub is the only supported code host today. The app does not search all repositories belonging to a profile.
- A `/tree/...` URL treats the whole suffix as the branch name. Repository subfolder links are not resolved separately.
- Supported text types include Python, JavaScript, TypeScript, Java, C/C++, C#, Go, Rust, SQL, Markdown, JSON, and notebooks.
- The scraper skips configured dependency, build, asset, and test directories, lockfiles (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, etc.), minified/source-map assets, `*base64*` blobs, and individual files larger than 150,000 bytes.
- Files are prioritized by path: core source directories (`src/`, `app/`, `lib/`, `backend/`, `frontend/`, etc.) first, then other code files, `.json` manifests, and `.md` docs.
- Each fetch includes at most 80 files and **9,000 characters** total (`3,000` chars per code file, `1,200` chars per Markdown file) to stay within Groq `on_demand`'s 8,000 TPM limit on `openai/gpt-oss-120b` alongside the resume and job description. Truncated files are listed in `repository_coverage.truncated_files`. This is a sample, not a complete repository audit.
- `repository_coverage` reports included paths, skipped-file counts by reason, truncated paths, the selected branch, and the Git tree SHA. Counts cover file blobs in the returned tree, not external dependencies or submodule contents.
- Coverage is `partial` when any file is skipped or cut short. `complete` means all listed file text fits within the sample limits; it does not prove correctness. Older snapshots without coverage report `unknown`.
- Requests have a 20-second timeout. An incomplete GitHub file tree, unreadable-only repository, or failed blob request produces an explicit error.
- Successful repository samples use an in-memory cache with a one-hour lifetime and a 50-entry limit. Branch changes can remain cached until expiry.
- Interview prompts include at most 60,000 resume characters, 12,000 job-description characters, and 50,000 code characters.
- Resume URLs can appear either as visible `github.com/owner/repo` text (with or without `https://`) or as embedded PDF hyperlink annotations (`page.get_links()`). Profile-only links are skipped, and the first valid repository URL is selected.

GitHub documents the recursive tree limits and public-access rules in its [Git trees API reference](https://docs.github.com/en/rest/git/trees).

### Evidence and AI response checks

The dashboard shows repository coverage and the reasons for omitted files. That coverage travels with the caller-owned snapshot into interview prompts. Missing code is treated as unverified evidence, rather than automatic proof of a false claim. Selecting a project without code no longer produces a fixed zero-point “PHANTOMWARE” result.

Analysis results must contain all four scored sections, ATS metrics, interview metadata, and an `evidence_checks` list. Scores must be finite numbers from 0 to 100. The backend calculates the weighted score itself, including when all section scores are zero.

Each `evidence_checks` item contains a model observation, `source_file`, and `excerpt`. The backend checks that the file exists in the supplied sample and that the quoted text (at least 12 characters) occurs in that file. Whitespace differences are allowed. Malformed entries, invented file paths, and unverified quotes are logged and dropped rather than rejecting the whole analysis, so every displayed quote matches the sampled source. The dashboard lets readers expand these source quotes. An empty list means no checked source quotes accompany the analysis.

These are quote-consistency checks, not proof that an observation follows from a quote. Repository text cannot establish who wrote code, whether the code runs, or whether claimed production metrics are true. Review those claims independently.

Empty, truncated, filtered, malformed, and structurally invalid AI results produce retry errors. Provider failures no longer become fabricated audit scores, a default 70-point interview report, generic interview questions, or error text presented as a generated resume. Invalid follow-up classifications also fail instead of silently advancing the interview. The classifier still uses the current light model; JEV remains a future milestone.

Interview reports require a transcript and validate question scores, feedback fields, and suggestion structure. The backend averages only answered questions and chooses the evaluation mode from actual code text. Reports retain up to 60,000 transcript characters and the bounded repository context; they no longer silently cut these inputs at 10,000 and 4,000 characters. Oversized transcripts return an error. The interview screen shows failed reports as unavailable and supports retry with the same transcript, retained while the page remains open.

Resume bullet reconstruction also checks that each original passage occurs in the source resume. Duplicate originals and more than six rewrites are rejected. Bullet generation uses `max_completion_tokens=4096` without strict JSON-mode forcing (with optional markdown-fence stripping during parsing) to avoid Groq `400 json_validate_failed` errors under heavy reasoning load. PDF export still performs its separate unique-match and layout checks. These checks do not verify every fact in generated wording.

## Technology and models

| Part | Technology | Role |
| --- | --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 | Upload, review, interview, and PDF download screens. |
| Backend | FastAPI, Python | Analysis, interview, reconstruction, and PDF endpoints. |
| Analysis and generation | Groq `openai/gpt-oss-120b` | Resume review, interview questions, and resume suggestions. |
| Validation and follow-up classification | Groq `openai/gpt-oss-20b` | Resume validation and follow-up answer classification. |
| PDF text | PyMuPDF | Native text extraction and targeted PDF replacements. |
| Scanned-page fallback | NVIDIA Nemotron OCR | Extract text from a rendered PDF page when native text is insufficient. |
| Speech input | Deepgram Nova-2 | Stream microphone audio and return transcripts. |
| Speech output | Deepgram Aura Athena | Read interview questions aloud. |

The follow-up classifier currently returns `FOLLOW_UP_REQUIRED`, `SUFFICIENT`, or `SURRENDER`. Python selects the next interview topic from those results and the question history. JEV is a future milestone; the current classifier is unchanged.

The readiness score uses validated section scores:

```text
round(0.40 × experience + 0.30 × skills + 0.15 × formatting + 0.15 × ATS compatibility)
```

The score is AI-assisted feedback, not a hiring decision or an independent verification result.

## Local setup

Use Python 3.11, Node.js 20.9 or newer, pnpm, and uv. The Render Blueprint specifies Python 3.11.8.

### Backend

From the repository root:

```bash
cd backend
uv venv venv --python 3.11
source venv/bin/activate
uv pip install -r requirements.txt
```

On Windows, activate the environment with `venv\Scripts\activate`.

Create `backend/.env` with your own values:

```dotenv
GROQ_API_KEY=your_groq_key
NVIDIA_API_KEY=your_nvidia_key
DEEPGRAM_API_KEY=your_deepgram_key
# Optional: authenticated GitHub access
GITHUB_TOKEN=your_github_token
```

Keep credentials out of source control. Revoke any token exposed in a chat, log, or public file.

```bash
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend: `http://127.0.0.1:8000`. API documentation: `http://127.0.0.1:8000/docs`.

### Frontend

In a second terminal, from the repository root:

```bash
cd frontend
pnpm install
```

Create `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_BACKEND_URL=http://127.0.0.1:8000
DEEPGRAM_API_KEY=your_deepgram_key
```

```bash
pnpm dev
```

Open `http://localhost:3000`. Upload a resume and job description before opening `/interrogation`.

Microphone access needs browser permission. The recorder chooses a supported format, including MP4 when WebM is unavailable. It waits for the final transcript before submitting an answer.

The current `/api/deepgram` implementation returns the configured key to the browser for speech requests. It does not mint a temporary token. Restrict that key's permissions; replacing this mechanism is a future milestone.

## Deployment

`render.yaml` defines separate backend and frontend web services.

| Setting | Backend | Frontend |
| --- | --- | --- |
| Root directory | `backend` | `frontend` |
| Build command | `pip install -r requirements.txt` | `pnpm install && pnpm build` |
| Start command | `uvicorn main:app --host 0.0.0.0 --port $PORT` | `pnpm start` |

Set service credentials in the hosting provider's environment settings. The frontend requires `DEEPGRAM_API_KEY` and `NEXT_PUBLIC_BACKEND_URL`.

The current default backend URL is `https://sparta-1l4n.onrender.com`. Set `NEXT_PUBLIC_BACKEND_URL` to override it. Rebuild the frontend after changing a public environment variable.

## Automated checks

The deterministic tests below use generated fixtures and mocked service responses. They do not need real API keys, a running server, or paid model calls.

From `backend/`, with its environment activated:

```bash
python -m unittest -v test_analysis_isolation test_pdf_extraction test_github_context test_evidence_quality test_reconstruction test_resume_pdf
```

`test_github_context.py` checks public access, authenticated requests, branch selection, file filters, HTTP failures, timeouts, cache behavior, and missing evidence. It follows an analysis result into the real interview prompt and checks that another upload cannot replace its evidence.

`test_pdf_extraction.py` uses generated PDFs to check all 20 pages, mixed digital/scanned content, short and empty pages, limits, OCR failures, and invalid documents. It verifies that a later-page GitHub URL and text beyond the old prompt limits reach analysis and interview context.

`test_analysis_isolation.py` interleaves candidate uploads and `/chat` calls, checks independent caller-owned snapshots, shared repository cache isolation, missing/malformed/oversized context rejection, and verifies removed legacy routes return HTTP 404.

The `test_reconstruction.py` and `test_resume_pdf.py` suites check bullet rewrite validation (including interview transcript/context injection and PDF hyphen/smart-quote matching) and targeted PDF replacements, including page preservation and rejection of ambiguous or oversized matches.

`test_evidence_quality.py` checks sampling counts, truncation, coverage handoff, source-quote matching, finite scores, response structure, provider failures, transcript limits, and rejection of fabricated fallback reports. It also checks full bounded code input and the server-calculated scores.

From `frontend/`:

```bash
node --test tests/*.test.cjs
pnpm exec tsc --noEmit
```

`interview-context.test.cjs` exercises the actual Next.js proxy with a mocked backend. `rebuild-interview.test.cjs` checks `/api/rebuild` forwarding of `spokenTranscript` and `context`, `RebuildModal` interview-grounded rendering, and post-interview button wiring on `/interrogation`. `speech-recorder.test.cjs` checks format fallback, transcript finalization, failures, and resource cleanup.

`evidence-quality.test.cjs` checks rendered coverage notices, checked source quotes, report request contents, and rejection of failed or incomplete reports before display.

Mocked tests establish the application contract. They do not measure model quality, prove private-repository permissions, or verify a user's physical microphone.

## Repository map

```text
backend/
  main.py                    FastAPI routes, Pipecat WS pipeline, and analysis/interview handoff
  analysis_context.py        Shared validation for caller-owned snapshots
  brain.py                   Groq prompts, scoring, interview progression, and bullet rebuilds
  model_output.py            Model completion, schema, score, and source-quote checks
  ingest_github.py           GitHub tree and blob ingestion
  pipeline.py                Native PDF extraction and NVIDIA OCR fallback
  resume_limits.py           Shared page, file-size, and text budgets
  resume_pdf.py              Targeted bullet replacement in PDF copies
  test_github_context.py     GitHub and interview-context regression tests
  test_reconstruction.py     Reconstruction response and interview-context forwarding tests
  test_resume_pdf.py         PDF replacement tests
  test_pdf_extraction.py     Multi-page extraction and analysis tests
  test_analysis_isolation.py Candidate isolation and removed-route tests
  test_evidence_quality.py   Evidence coverage and model-response regression tests
  test_fixtures.py           Complete synthetic analysis results for offline tests
frontend/
  app/page.tsx               Upload, dashboard, and reconstruction entry screen
  app/interrogation/page.tsx Voice interview, feedback report, and post-interview rebuild trigger
  app/api/                   Backend proxies and speech credential route
  app/components/            Logo, theme switch, evidence notice, RebuildModal, and animated text
  app/hooks/                 Shared microphone hook
  app/lib/                   SpeechRecorder lifecycle, interview report client, IndexedDB PDF store
  tests/                     Offline Node tests for proxy, recorder, evidence, and post-interview rebuild
  public/                    Website assets
render.yaml                  Render service configuration
```

## Current boundaries

- Resume PDF support is bounded to 20 pages, 10 MB, and 60,000 extracted characters. Larger documents are rejected rather than partly analyzed.
- Interview evidence lives in the browser's analysis snapshot. Source text therefore reaches the browser and session storage.
- Analysis and interview context is caller-owned. Clients must retain snapshots and send them with each request; the backend does not restore the last upload from process memory.
- Repository sampling gaps are reported, source quotes are checked, and invalid AI results are rejected. Valid-looking responses can still contain incorrect conclusions. Review suggestions and independently verify factual claims.
- PDF replacements need a unique original match and enough space. They can be rejected when a replacement cannot fit. Exact source-font matching is not guaranteed.

## Future scope and milestones

These items are planned, not implemented:

- [ ] **More code hosts:** Add GitLab, Codeberg, and other Git hosting providers, including Forgejo/Gitea and self-hosted services. Use a shared provider interface for URL parsing, permissions, branches, file trees, and evidence errors.
- [ ] **JEV follow-up evaluation:** Define JEV's provider/model or evaluation contract, then compare it with the current light-model classifier before replacing it. Add classification and interview-progression regression tests.
- [ ] **Broader repository evidence:** Support multiple project URLs, explicit repository selection, full-tree pagination, and commit history. Sampling coverage and source-quote consistency checks are implemented; semantic verification remains future work.
- [ ] **PDF improvements:** Improve font preservation and preview replacements before download.
- [ ] **Persistent sessions:** Add authenticated server-side storage, expiry controls, and cross-device recovery for the current caller-owned snapshots. Shared legacy resume state has been removed.
- [ ] **Speech access:** Replace browser delivery of the configured Deepgram key with scoped temporary access or a server-mediated speech connection.
- [ ] **Evaluation and CI:** Add optional live integration checks, model-quality datasets, and automated checks in continuous integration.
