/* eslint-disable @typescript-eslint/no-require-imports -- Offline regression tests for post-interview resume rebuild. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function transpile(relativePath) {
  const source = fs.readFileSync(path.join(__dirname, relativePath), 'utf8');
  return ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
}

function loadRebuildRoute(fetchImpl, backendUrl = 'https://backend.example') {
  const compiled = transpile('../app/api/rebuild/route.ts');
  const context = {
    exports: {},
    fetch: fetchImpl,
    console,
    process: { env: { NEXT_PUBLIC_BACKEND_URL: backendUrl } },
    require(name) {
      if (name === 'next/server') {
        return {
          NextResponse: {
            json: (body, options = {}) => ({ body, status: options.status || 200 }),
          },
        };
      }
      throw new Error(`Unexpected dependency: ${name}`);
    },
  };
  vm.runInNewContext(compiled, context);
  return context.exports.POST;
}

function loadRebuildModal() {
  const compiled = transpile('../app/components/RebuildModal.tsx');
  const iconStub = () => null;
  const context = {
    exports: {},
    fetch: async () => ({ ok: true, json: async () => ({ bullets: [] }) }),
    navigator: { clipboard: { writeText: async () => {} } },
    setTimeout,
    URL,
    FormData,
    document: {},
    require(name) {
      if (name === 'react') return React;
      if (name === 'react/jsx-runtime') return require('react/jsx-runtime');
      if (name === 'framer-motion') {
        return {
          motion: {
            div: ({ children, ...rest }) => React.createElement('div', rest, children),
          },
        };
      }
      if (name === 'lucide-react') {
        return {
          CheckCircle2: iconStub,
          Copy: iconStub,
          FileUp: iconStub,
          RefreshCcw: iconStub,
          Wrench: iconStub,
        };
      }
      throw new Error(`Unexpected dependency: ${name}`);
    },
  };
  vm.runInNewContext(compiled, context);
  return context.exports.default;
}

test('/api/rebuild forwards resumeText, spokenTranscript, context, and mode=resume', async () => {
  let captured;
  const post = loadRebuildRoute(async (url, init) => {
    captured = { url, body: JSON.parse(init.body) };
    return {
      ok: true,
      json: async () => ({
        bullets: [{ original: 'Built REST API', enhanced: 'Built FastAPI service with Redis cache' }],
      }),
    };
  });

  const payload = {
    resumeText: 'Built REST API for telemetry',
    spokenTranscript: 'Agent: Explain caching\nCandidate: I added Redis caching.',
    context: '{"job_description":"Backend Python Engineer"}',
    mode: 'resume',
  };
  const res = await post({ json: async () => payload });
  assert.equal(captured.url, 'https://backend.example/rebuild');
  assert.deepEqual(captured.body, {
    resume_text: payload.resumeText,
    spoken_transcript: payload.spokenTranscript,
    context: payload.context,
    mode: 'resume',
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.bullets[0].enhanced, 'Built FastAPI service with Redis cache');
});

test('RebuildModal displays interview-grounded badge when interview transcript is provided', () => {
  const RebuildModal = loadRebuildModal();
  const withInterview = renderToStaticMarkup(
    React.createElement(RebuildModal, {
      onClose: () => {},
      rawResumeText: 'Built REST API',
      uploadedFile: null,
      spokenTranscript: 'Candidate: Added Redis caching.',
      context: '{"job_description":"Backend"}',
    }),
  );
  assert.match(withInterview, /Interview-grounded/);
  assert.match(withInterview, /interview context/i);

  const withoutInterview = renderToStaticMarkup(
    React.createElement(RebuildModal, {
      onClose: () => {},
      rawResumeText: 'Built REST API',
      uploadedFile: null,
    }),
  );
  assert.doesNotMatch(withoutInterview, /Interview-grounded/);
});

test('interrogation page exposes post-interview Rebuild resume buttons wired to RebuildModal', () => {
  const source = fs.readFileSync(path.join(__dirname, '../app/interrogation/page.tsx'), 'utf8');
  assert.match(source, /import RebuildModal from "\.\.\/components\/RebuildModal"/);
  assert.match(source, /import \{ loadUploadedResumeFile \} from "\.\.\/lib\/resume-storage"/);
  assert.match(source, /chatHistoryRef\.current/);
  assert.match(source, /Rebuild resume/);
  assert.match(source, /Rebuild resume with interview context/);
  assert.match(source, /spokenTranscript=\{interviewTranscript \|\| reportTranscript\.current\}/);
});
