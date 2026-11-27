# Graph Report - S.P.A.R.T.A  (2026-11-27)

## Corpus Check
- 50 files · ~28,321 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .ico 1, .css 1)

## Summary
- 525 nodes · 991 edges · 39 communities (17 shown, 22 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dcc2a39a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AnalysisContextRequest
- brain.py
- evidence-quality.test.cjs
- main.py
- extract_text_intelligently
- replace_resume_bullets
- Project Setup History
- sparta-backend
- app/page.tsx
- fetch_repo_content
- ingest_github.py
- C2PA Manifest
- health_check
- websocket_endpoint
- compilerOptions
- AnalysisIsolationTests
- SpeechRecorder
- package.json
- analyze_portfolio
- services
- next
- GitReal
- morpheus
- RepositoryEvidence
- rebuild_endpoint
- model_output_error_handler
- Local setup
- allowBuilds
- postcss.config.mjs
- BaseModel
- LRUCache
- AGENTS.md
- configuration.md

## God Nodes (most connected - your core abstractions)
1. `analyze_portfolio()` - 17 edges
2. `extract_text_intelligently()` - 17 edges
3. `rewrite_resume_bullets()` - 16 edges
4. `ModelOutputError` - 16 edges
5. `validate_audit()` - 16 edges
6. `compilerOptions` - 16 edges
7. `audit_fixture()` - 15 edges
8. `ModelContractTests` - 14 edges
9. `replace_resume_bullets()` - 14 edges
10. `fetch_repo_content()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `analyze_portfolio()` --uses--> `ResumeExtractionError`  [INFERRED]
  backend/main.py → backend/pipeline.py
- `completion()` --calls--> `audit_fixture()`  [EXTRACTED]
  backend/test_pdf_extraction.py → backend/test_fixtures.py
- `analyze_portfolio()` --calls--> `validate_is_resume()`  [EXTRACTED]
  backend/main.py → backend/brain.py
- `analyze_portfolio()` --calls--> `analyze_resume_vs_code()`  [EXTRACTED]
  backend/main.py → backend/brain.py
- `rewrite_resume_bullets()` --calls--> `completion_text()`  [EXTRACTED]
  backend/brain.py → backend/model_output.py

## Import Cycles
- None detected.

## Communities (39 total, 22 thin omitted)

### Community 1 - "brain.py"
Cohesion: 0.07
Nodes (27): parse_analysis_context(), analyze_resume_vs_code(), clean_tts_text(), evaluate_answer_fast(), get_chat_response(), reconstruct_resume(), validate_is_resume(), evidence_coverage() (+19 more)

### Community 2 - "evidence-quality.test.cjs"
Cohesion: 0.05
Nodes (38): react-dom@19.2.0, typescript@^5, assert, fs, path, React, { renderToStaticMarkup }, report (+30 more)

### Community 4 - "extract_text_intelligently"
Cohesion: 0.16
Nodes (5): _extract_page_text(), extract_text_intelligently(), ResumeExtractionError, strip_ocr_metadata(), PdfExtractionTests

### Community 5 - "replace_resume_bullets"
Cohesion: 0.11
Nodes (8): has_placeholder(), normalized(), page_characters(), replace_resume_bullets(), AnalyzeMultipageTests, completion(), pdf_bytes(), ResumePdfTests

### Community 6 - "Project Setup History"
Cohesion: 0.29
Nodes (6): Deepgram, FastAPI Backend, Groq, Next.js Frontend, NVIDIA, Project Setup History

### Community 7 - "sparta-backend"
Cohesion: 0.50
Nodes (3): main:app, sparta-backend, sparta-frontend

### Community 8 - "app/page.tsx"
Cohesion: 0.05
Nodes (63): Next.js 15, EvidenceCheck, EvidenceNotice(), RepositoryCoverage, RebuildModal(), RebuildModalProps, SpartaLogo(), getServerSnapshot() (+55 more)

### Community 9 - "fetch_repo_content"
Cohesion: 0.12
Nodes (8): fetch_repo_content(), get_json(), GitHubFetchError, SamplingCoverageTests, blob(), GitHubIngestionTests, InterviewContextTests, response()

### Community 15 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 17 - "SpeechRecorder"
Cohesion: 0.30
Nodes (4): Callbacks, microphoneError(), RecordingState, SpeechRecorder

### Community 18 - "package.json"
Cohesion: 0.07
Nodes (36): eslintConfig, dependencies, @chenglou/pretext@^0.0.5, clsx@^2.1.1, @deepgram/sdk@^3.13.0, gsap@^3.15.0, react@19.2.0, tailwind-merge@^3.4.0 (+28 more)

### Community 20 - "analyze_portfolio"
Cohesion: 0.43
Nodes (4): analyze_portfolio(), export_resume(), extract_github_details(), validate_file_upload()

### Community 21 - "services"
Cohesion: 0.17
Nodes (11): key, sync, value, services, buildCommand, env, envVars, name (+3 more)

### Community 22 - "next"
Cohesion: 0.11
Nodes (7): dynamic, geistMono, geistSans, metadata, nextConfig, next@16.2.4, next

### Community 30 - "rebuild_endpoint"
Cohesion: 0.26
Nodes (5): rewrite_resume_bullets(), rebuild_endpoint(), RebuildRequest, ReconstructionTests, fake_create()

### Community 34 - "Local setup"
Cohesion: 0.33
Nodes (5): Backend, Frontend, Local setup, Reinstall dependencies, Save reconstruction bullets

### Community 37 - "allowBuilds"
Cohesion: 0.50
Nodes (3): allowBuilds, sharp, unrs-resolver

## Knowledge Gaps
- **17 isolated node(s):** `GitReal`, `Google Gemini 2.5`, `GitHub API`, `Google Generative AI`, `morpheus` (+12 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 210 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `app/page.tsx` to `package.json`, `evidence-quality.test.cjs`?**
  _High betweenness centrality (0.190) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `analyze_portfolio()` (e.g. with `.get()` and `.set()`) actually correct?**
  _`analyze_portfolio()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `GitReal`, `Google Gemini 2.5`, `GitHub API` to the rest of the system?**
  _17 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `brain.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07017543859649122 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `app/page.tsx`, `package.json`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `evidence-quality.test.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.054693877551020405 - nodes in this community are weakly interconnected._
- **Why does `axios` connect `app/page.tsx` to `package.json`, `next`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._