# Graph Report - S.P.A.R.T.A  (2026-11-23)

## Corpus Check
- 52 files · ~31,167 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .ico 1, .css 1)

## Summary
- 541 nodes · 1069 edges · 43 communities (26 shown, 17 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 25 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `02497ba2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- add_repo_context
- brain.py
- evidence-quality.test.cjs
- main.py
- extract_text_intelligently
- replace_resume_bullets
- Project Setup History
- sparta-backend
- app/page.tsx
- fetch_repo_content
- ingest_pdf.py
- C2PA Manifest
- test_evidence_quality.py
- websocket_endpoint
- compilerOptions
- AnalysisIsolationTests
- SpeechRecorder
- package.json
- dependencies
- analyze_portfolio
- services
- next
- GitReal
- morpheus
- RepositoryEvidence
- rebuild_endpoint
- react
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
1. `extract_text_intelligently()` - 19 edges
2. `analyze_portfolio()` - 17 edges
3. `ModelOutputError` - 16 edges
4. `AnalysisIsolationTests` - 16 edges
5. `validate_audit()` - 16 edges
6. `compilerOptions` - 16 edges
7. `ModelContractTests` - 15 edges
8. `completion_text()` - 15 edges
9. `fetch_repo_content()` - 15 edges
10. `model_call()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `analyze_portfolio()` --uses--> `ResumeExtractionError`  [INFERRED]
  backend/main.py → backend/pipeline.py
- `validate_resume()` --calls--> `validate_is_resume()`  [EXTRACTED]
  backend/main.py → backend/brain.py
- `validate_resume()` --calls--> `extract_text_intelligently()`  [EXTRACTED]
  backend/main.py → backend/pipeline.py
- `extract_projects()` --calls--> `analyze_with_groq()`  [EXTRACTED]
  backend/main.py → backend/pipeline.py
- `extract_projects()` --calls--> `extract_text_intelligently()`  [EXTRACTED]
  backend/main.py → backend/pipeline.py

## Import Cycles
- None detected.

## Communities (43 total, 17 thin omitted)

### Community 0 - "add_repo_context"
Cohesion: 0.25
Nodes (4): AnalysisContextRequest, ChatRequest, extract_github_details(), RepoRequest

### Community 1 - "brain.py"
Cohesion: 0.08
Nodes (34): parse_analysis_context(), analyze_resume_vs_code(), clean_tts_text(), evaluate_answer_fast(), extract_projects_from_resume(), generate_ats_resume(), generate_interview_challenge(), generate_star_bullets() (+26 more)

### Community 2 - "evidence-quality.test.cjs"
Cohesion: 0.07
Nodes (25): typescript@^5, assert, fs, path, React, { renderToStaticMarkup }, report, { test } (+17 more)

### Community 3 - "main.py"
Cohesion: 0.07
Nodes (4): health_check(), model_output_error_handler(), Deepgram, FastAPI

### Community 4 - "extract_text_intelligently"
Cohesion: 0.15
Nodes (6): analyze_with_groq(), _extract_page_text(), extract_text_intelligently(), ResumeExtractionError, strip_ocr_metadata(), PdfExtractionTests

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
Cohesion: 0.06
Nodes (56): Next.js 15, EvidenceCheck, EvidenceNotice(), RepositoryCoverage, SpartaLogo(), getServerSnapshot(), getSnapshot(), subscribe() (+48 more)

### Community 9 - "fetch_repo_content"
Cohesion: 0.08
Nodes (11): fetch_repo_content(), get_json(), GitHubFetchError, RepositoryEvidence, run_simulation(), blob(), GitHubIngestionTests, InterviewContextTests (+3 more)

### Community 15 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 16 - "AnalysisIsolationTests"
Cohesion: 0.19
Nodes (3): AnalysisIsolationTests, snapshot(), SamplingCoverageTests

### Community 17 - "SpeechRecorder"
Cohesion: 0.30
Nodes (4): Callbacks, microphoneError(), RecordingState, SpeechRecorder

### Community 18 - "package.json"
Cohesion: 0.18
Nodes (14): devDependencies, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19, name, private (+6 more)

### Community 19 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, @chenglou/pretext@^0.0.5, clsx@^2.1.1, @deepgram/sdk@^3.13.0, react@19.2.0, react-dom@19.2.0, tailwind-merge@^3.4.0, @chenglou/pretext (+4 more)

### Community 20 - "analyze_portfolio"
Cohesion: 0.35
Nodes (6): analyze_portfolio(), export_resume(), extract_projects(), upload_resume(), validate_file_upload(), validate_resume()

### Community 21 - "services"
Cohesion: 0.17
Nodes (11): key, sync, value, services, buildCommand, env, envVars, name (+3 more)

### Community 22 - "next"
Cohesion: 0.18
Nodes (4): dynamic, nextConfig, next@16.2.4, next

### Community 30 - "rebuild_endpoint"
Cohesion: 0.40
Nodes (3): rebuild_endpoint(), RebuildRequest, ReconstructionTests

### Community 31 - "react"
Cohesion: 0.33
Nodes (4): TextTypeProps, VariableSpeed, gsap@^3.15.0, gsap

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

### Community 40 - "LRUCache"
Cohesion: 0.25
Nodes (3): evidence_coverage(), add_repo_context(), LRUCache

## Knowledge Gaps
- **17 isolated node(s):** `GitReal`, `Google Gemini 2.5`, `Google Generative AI`, `morpheus`, `Deepgram` (+12 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 206 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `app/page.tsx` to `evidence-quality.test.cjs`, `package.json`, `dependencies`, `react`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `analyze_portfolio()` (e.g. with `.get()` and `.set()`) actually correct?**
  _`analyze_portfolio()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `GitReal`, `Google Gemini 2.5`, `Google Generative AI` to the rest of the system?**
  _17 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `brain.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08384547848990342 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `app/page.tsx`, `layout.tsx`, `package.json`, `axios`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `evidence-quality.test.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `axios` connect `axios` to `app/page.tsx`, `package.json`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._