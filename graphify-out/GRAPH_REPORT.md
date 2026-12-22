# Graph Report - S.P.A.R.T.A  (2026-12-22)

## Corpus Check
- 51 files · ~29,658 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .ico 1, .css 1)

## Summary
- 546 nodes · 1040 edges · 45 communities (25 shown, 20 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a1333448`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- brain.py
- evidence-quality.test.cjs
- main.py
- extract_text_intelligently
- replace_resume_bullets
- Project Setup History
- sparta-backend
- app/page.tsx
- fetch_repo_content
- InterviewContextTests
- C2PA Manifest
- brain.py
- websocket_endpoint
- compilerOptions
- RepositoryEvidence
- SpeechRecorder
- package.json
- dependencies
- analyze_portfolio
- services
- next
- GitReal
- morpheus
- audit_fixture
- rebuild_endpoint
- layout.tsx
- eslint.config.mjs
- Local setup
- scripts
- axios
- allowBuilds
- postcss.config.mjs
- BaseModel
- LRUCache
- AGENTS.md
- configuration.md

## God Nodes (most connected - your core abstractions)
1. `audit_fixture()` - 19 edges
2. `fetch_repo_content()` - 19 edges
3. `analyze_portfolio()` - 18 edges
4. `rewrite_resume_bullets()` - 17 edges
5. `ModelOutputError` - 17 edges
6. `extract_text_intelligently()` - 17 edges
7. `validate_audit()` - 16 edges
8. `compilerOptions` - 16 edges
9. `ModelContractTests` - 15 edges
10. `replace_resume_bullets()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `3. `50,000`-Char Repository Payloads Exceed Groq On-Demand `8,000` TPM Limit (`HTTP 413`)` --references--> `analyze_resume_vs_code()`  [INFERRED]
  found_bugs.md → backend/brain.py
- `2. Groq `400 json_validate_failed` in `rewrite_resume_bullets()` (`backend/brain.py`)` --references--> `json_object()`  [INFERRED]
  found_bugs.md → backend/model_output.py
- `2. Groq `400 json_validate_failed` in `rewrite_resume_bullets()` (`backend/brain.py`)` --references--> `rewrite_resume_bullets()`  [INFERRED]
  found_bugs.md → backend/brain.py
- `analyze_portfolio()` --calls--> `validate_is_resume()`  [EXTRACTED]
  backend/main.py → backend/brain.py
- `analyze_resume_vs_code()` --calls--> `evidence_coverage()`  [EXTRACTED]
  backend/brain.py → backend/ingest_github.py

## Import Cycles
- None detected.

## Communities (45 total, 20 thin omitted)

### Community 1 - "brain.py"
Cohesion: 0.11
Nodes (22): analyze_resume_vs_code(), clean_tts_text(), evaluate_answer_fast(), get_chat_response(), reconstruct_resume(), validate_is_resume(), completion_text(), json_object() (+14 more)

### Community 2 - "evidence-quality.test.cjs"
Cohesion: 0.06
Nodes (36): typescript@^5, assert, fs, path, React, { renderToStaticMarkup }, report, { test } (+28 more)

### Community 3 - "main.py"
Cohesion: 0.07
Nodes (6): AnalysisContextRequest, ChatRequest, health_check(), model_output_error_handler(), Deepgram, FastAPI

### Community 4 - "extract_text_intelligently"
Cohesion: 0.16
Nodes (6): _extract_page_text(), extract_pdf_links(), extract_text_intelligently(), ResumeExtractionError, strip_ocr_metadata(), PdfExtractionTests

### Community 5 - "replace_resume_bullets"
Cohesion: 0.24
Nodes (5): has_placeholder(), normalized(), page_characters(), replace_resume_bullets(), ResumePdfTests

### Community 6 - "Project Setup History"
Cohesion: 0.29
Nodes (6): Deepgram, FastAPI Backend, Groq, Next.js Frontend, NVIDIA, Project Setup History

### Community 7 - "sparta-backend"
Cohesion: 0.50
Nodes (3): main:app, sparta-backend, sparta-frontend

### Community 8 - "app/page.tsx"
Cohesion: 0.05
Nodes (62): Next.js 15, EvidenceCheck, EvidenceNotice(), RepositoryCoverage, RebuildModal(), RebuildModalProps, SpartaLogo(), getServerSnapshot() (+54 more)

### Community 9 - "fetch_repo_content"
Cohesion: 0.18
Nodes (10): fetch_repo_content(), get_json(), _file_priority(), GitHubFetchError, _is_noisy_file(), blob(), GitHubIngestionTests, fake_get() (+2 more)

### Community 10 - "InterviewContextTests"
Cohesion: 0.18
Nodes (4): extract_github_details(), find_resume_github_url(), SamplingCoverageTests, InterviewContextTests

### Community 13 - "brain.py"
Cohesion: 0.18
Nodes (3): evidence_coverage(), Google Gemini 2.5, GitHub API

### Community 15 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 17 - "SpeechRecorder"
Cohesion: 0.28
Nodes (4): Callbacks, microphoneError(), RecordingState, SpeechRecorder

### Community 18 - "package.json"
Cohesion: 0.18
Nodes (14): devDependencies, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19, name, private (+6 more)

### Community 19 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, @chenglou/pretext@^0.0.5, clsx@^2.1.1, @deepgram/sdk@^3.13.0, gsap@^3.15.0, next@16.2.4, react-dom@19.2.0, tailwind-merge@^3.4.0 (+6 more)

### Community 20 - "analyze_portfolio"
Cohesion: 0.31
Nodes (5): parse_analysis_context(), analyze_portfolio(), chat_endpoint(), export_resume(), validate_file_upload()

### Community 21 - "services"
Cohesion: 0.17
Nodes (11): key, sync, value, services, buildCommand, env, envVars, name (+3 more)

### Community 22 - "next"
Cohesion: 0.20
Nodes (3): dynamic, nextConfig, next

### Community 29 - "audit_fixture"
Cohesion: 0.11
Nodes (8): AnalysisIsolationTests, snapshot(), audit_fixture(), AnalyzeMultipageTests, completion(), completion(), completion(), pdf_bytes()

### Community 30 - "rebuild_endpoint"
Cohesion: 0.16
Nodes (10): rewrite_resume_bullets(), rebuild_endpoint(), RebuildRequest, ReconstructionTests, fake_create(), 1. Scanned PDF OCR Endpoint & `merge_levels` Mismatch (`backend/pipeline.py`), 2. Groq `400 json_validate_failed` in `rewrite_resume_bullets()` (`backend/brain.py`), 3. `50,000`-Char Repository Payloads Exceed Groq On-Demand `8,000` TPM Limit (`HTTP 413`) (+2 more)

### Community 32 - "layout.tsx"
Cohesion: 0.33
Nodes (3): geistMono, geistSans, metadata

### Community 33 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.0.5, eslint, eslint-config-next

### Community 34 - "Local setup"
Cohesion: 0.33
Nodes (5): Backend, Frontend, Local setup, Reinstall dependencies, Save reconstruction bullets

### Community 35 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 37 - "allowBuilds"
Cohesion: 0.50
Nodes (3): allowBuilds, sharp, unrs-resolver

## Knowledge Gaps
- **17 isolated node(s):** `GitReal`, `Google Gemini 2.5`, `Google Generative AI`, `morpheus`, `Deepgram` (+12 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 214 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `app/page.tsx` to `SpeechRecorder`, `package.json`, `evidence-quality.test.cjs`?**
  _High betweenness centrality (0.185) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `analyze_portfolio()` (e.g. with `.get()` and `.set()`) actually correct?**
  _`analyze_portfolio()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `GitReal`, `Google Gemini 2.5`, `Google Generative AI` to the rest of the system?**
  _17 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `brain.py` be split into smaller, more focused modules?**
  _Cohesion score 0.113107822410148 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `layout.tsx`, `axios`, `app/page.tsx`, `package.json`, `dependencies`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `evidence-quality.test.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.05673758865248227 - nodes in this community are weakly interconnected._
- **Why does `axios` connect `axios` to `app/page.tsx`, `package.json`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._