// ── SCROLL REVEAL & ACTIVE NAVIGATION ──────────────────────────────
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.05 });
revealEls.forEach((el) => {
  const rect = el.getBoundingClientRect();
  if (rect.top < window.innerHeight * 0.95) {
    el.classList.add('visible');
  } else {
    revealObserver.observe(el);
  }
});

const pageSections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('#desktopNav a');
window.addEventListener('scroll', () => {
  let activeId = '';
  pageSections.forEach((sec) => {
    if (window.scrollY >= sec.offsetTop - 130) activeId = sec.id;
  });
  navAnchors.forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + activeId);
  });
}, { passive: true });

// ── MOBILE DRAWER ──────────────────────────────────────────────────
function toggleMobileMenu() {
  const drawer = document.getElementById('mobileDrawer');
  const btn = document.getElementById('hamburgerBtn');
  if (!drawer || !btn) return;
  const open = drawer.classList.toggle('open');
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  document.body.style.overflow = open ? 'hidden' : '';
}

function closeMobileMenu() {
  const drawer = document.getElementById('mobileDrawer');
  const btn = document.getElementById('hamburgerBtn');
  if (drawer) drawer.classList.remove('open');
  if (btn) btn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

// ── HERO QA VERIFICATION CONSOLE ───────────────────────────────────
const HERO_SMOKE_TESTS = [
  { id: 'TC-RC-01', name: 'Load valid public GitHub repository URL', expected: 'File tree & metadata render', status: 'passed' },
  { id: 'TC-RC-02', name: 'Reject invalid / malformed repository URL', expected: 'Validation error displayed', status: 'passed' },
  { id: 'TC-RC-03', name: 'Block empty chat prompt & empty URL submit', expected: 'Input guard prevents request', status: 'passed' },
  { id: 'TC-RC-04', name: 'Verify intent classification & chat response', expected: 'Accurate context-aware reply', status: 'passed' }
];

let activeConsoleTab = 'suite';
let heroSuiteRunning = false;
let heroStepStates = ['notrun', 'notrun', 'notrun', 'notrun'];

const CONSOLE_SNIPPETS = {
  postman: `{
  "request": "POST https://repochat-api.onrender.com/api/repo/load",
  "test_case": "TC-API-05 · Invalid URL Negative Check",
  "payload": { "repoUrl": "https://invalid-domain.test/bad-repo" },
  "assertions": [
    "pm.response.to.have.status(400)",
    "pm.expect(json.error).to.include('Invalid GitHub repository URL')",
    "pm.expect(pm.response.responseTime).to.be.below(1500)"
  ],
  "result": "PASSED (400 Bad Request returned cleanly)"
}`,
  sql: `-- Oracle SQL Data Integrity Check (Placement Cell QA Sample)
SELECT s.student_id, s.full_name, a.job_id, a.application_status
FROM   students s
JOIN   job_applications a ON s.student_id = a.student_id
WHERE  s.cgpa >= 7.0
  AND  a.application_status IN ('APPLIED', 'SHORTLISTED')
ORDER BY a.applied_at DESC;

-- Verification Checks:
-- 1. Primary & Foreign Key constraint prevents orphan applications
-- 2. Eligibility filter matches UI table count (Expected = Actual)`
};

function renderHeroConsole() {
  const body = document.getElementById('heroConsoleBody');
  const summary = document.getElementById('heroConsoleSummary');
  if (!body) return;

  if (activeConsoleTab === 'suite') {
    const rowsHtml = HERO_SMOKE_TESTS.map((tc, i) => {
      const state = heroStepStates[i];
      let pillClass = 'status-notrun';
      let label = 'NOT RUN';
      if (state === 'running') { pillClass = 'status-progress'; label = 'IN PROGRESS'; }
      if (state === 'passed') { pillClass = 'status-pass'; label = 'PASSED'; }
      if (state === 'failed') { pillClass = 'status-fail'; label = 'FAILED'; }

      return `
        <div class="suite-row ${state}">
          <div class="suite-tc">
            <span><strong>${tc.id}</strong> · ${tc.name}</span>
            <small>Expected: ${tc.expected}</small>
          </div>
          <span class="status-pill ${pillClass}">${label}</span>
        </div>
      `;
    }).join('');
    body.innerHTML = `<div class="console-suite-list">${rowsHtml}</div>`;
    const passedCount = heroStepStates.filter((s) => s === 'passed').length;
    if (summary) {
      summary.textContent = heroSuiteRunning
        ? 'Executing smoke checks...'
        : passedCount === HERO_SMOKE_TESTS.length
          ? `Sample Smoke Check Complete: ${passedCount}/${HERO_SMOKE_TESTS.length} Passed`
          : 'Sample Verification Suite · Click "Run Smoke Check" to animate';
    }
  } else {
    body.innerHTML = `<pre class="console-code">${CONSOLE_SNIPPETS[activeConsoleTab]}</pre>`;
    if (summary) {
      summary.textContent = activeConsoleTab === 'postman'
        ? 'Postman API Verification Snippet (Sample)'
        : 'Oracle SQL Relational Integrity Query (Sample)';
    }
  }
}

function switchConsoleTab(tabKey) {
  activeConsoleTab = tabKey;
  document.querySelectorAll('.console-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.console === tabKey);
  });
  renderHeroConsole();
}

function runHeroSmokeSuite() {
  if (heroSuiteRunning) return;
  if (activeConsoleTab !== 'suite') switchConsoleTab('suite');

  heroSuiteRunning = true;
  heroStepStates = ['notrun', 'notrun', 'notrun', 'notrun'];
  renderHeroConsole();

  const btn = document.getElementById('heroRunBtn');
  if (btn) btn.textContent = '⏳ Running...';

  HERO_SMOKE_TESTS.forEach((tc, idx) => {
    setTimeout(() => {
      heroStepStates[idx] = 'running';
      renderHeroConsole();
    }, idx * 550);

    setTimeout(() => {
      heroStepStates[idx] = tc.status;
      if (idx === HERO_SMOKE_TESTS.length - 1) {
        heroSuiteRunning = false;
        if (btn) btn.textContent = '↻ Re-Run Smoke Check';
      }
      renderHeroConsole();
    }, idx * 550 + 380);
  });
}

// ── BUG LIFECYCLE ANIMATION ────────────────────────────────────────
const LIFECYCLE_STAGES = [
  {
    name: 'New',
    owner: 'QA Tester',
    desc: 'Tester discovers a defect during execution and logs a bug report with environment details, severity, and reproduction steps.',
    example: 'Logged BUG-QA-101: RepoChat misclassified a code-explanation question as a repository search intent.'
  },
  {
    name: 'Open',
    owner: 'QA Lead / Triage',
    desc: 'Bug is reviewed for validity, completeness, and non-duplication before being accepted into the active triage queue.',
    example: 'Confirmed reproducible across 3 consecutive runs on Chrome + Render backend.'
  },
  {
    name: 'Assigned',
    owner: 'Developer',
    desc: 'Defect is prioritized and assigned to the responsible developer for root-cause investigation and code fix.',
    example: 'Assigned with Priority P1 to inspect the prompt intent classification router.'
  },
  {
    name: 'Fixed',
    owner: 'Developer',
    desc: 'Root cause is resolved, changes are committed, and the updated build is deployed to the test environment for QA verification.',
    example: 'Updated intent routing conditions and redeployed API build to Render.'
  },
  {
    name: 'Retesting',
    owner: 'QA Tester',
    desc: 'Tester re-executes the exact failed test steps on the new build to confirm the reported defect no longer occurs.',
    example: 'Re-ran TC-RC-04 with 5 follow-up codebase prompts; intent classification matched expected behavior.'
  },
  {
    name: 'Verified',
    owner: 'QA Tester',
    desc: 'Fix passes retesting and surrounding smoke/regression checks pass with no newly introduced side effects.',
    example: 'Confirmed file explorer and standard chat queries remain unaffected after the fix.'
  },
  {
    name: 'Closed',
    owner: 'QA Tester / Lead',
    desc: 'Defect is formally marked Closed in the tracker and documented in the cycle Test Summary Report.',
    example: 'BUG-QA-101 archived with verification evidence.'
  }
];

let lcIndex = 0;
let lcTimer = null;

function renderLifecycle() {
  const track = document.getElementById('lifecycleTrack');
  const detail = document.getElementById('lifecycleDetail');
  if (!track || !detail) return;

  track.innerHTML = LIFECYCLE_STAGES.map((stage, i) => {
    const cls = i === lcIndex ? 'active' : i < lcIndex ? 'visited' : '';
    return `
      <button type="button" class="lc-node ${cls}" onclick="selectLifecycleStage(${i})">
        <div class="lc-step-num">0${i + 1}</div>
        <div class="lc-name">${stage.name}</div>
      </button>
    `;
  }).join('');

  const cur = LIFECYCLE_STAGES[lcIndex];
  detail.innerHTML = `
    <div class="lc-detail-main">
      <h4>STATE 0${lcIndex + 1}: ${cur.name.toUpperCase()}</h4>
      <p>${cur.desc}</p>
      <p style="margin-top:6px; font-family:var(--font-mono); font-size:12px; color:var(--qa-info);">Example: ${cur.example}</p>
    </div>
    <div class="lc-owner-badge">Owner: <strong>${cur.owner}</strong></div>
  `;
}

function selectLifecycleStage(idx) {
  lcIndex = idx;
  renderLifecycle();
}

function stepLifecycle() {
  lcIndex = (lcIndex + 1) % LIFECYCLE_STAGES.length;
  renderLifecycle();
}

function resetLifecycle() {
  if (lcTimer) {
    clearInterval(lcTimer);
    lcTimer = null;
    const btn = document.getElementById('lcPlayBtn');
    if (btn) btn.textContent = '▶ Auto-Play';
  }
  lcIndex = 0;
  renderLifecycle();
}

function toggleLifecyclePlay() {
  const btn = document.getElementById('lcPlayBtn');
  if (lcTimer) {
    clearInterval(lcTimer);
    lcTimer = null;
    if (btn) btn.textContent = '▶ Auto-Play';
  } else {
    if (btn) btn.textContent = '⏸ Pause';
    lcTimer = setInterval(stepLifecycle, 1500);
  }
}

// ── TEST EXECUTION ANIMATION ───────────────────────────────────────
let execAnimBusy = false;

function runExecutionAnim(outcome) {
  if (execAnimBusy) return;
  execAnimBusy = true;

  const container = document.getElementById('execStates');
  const logBox = document.getElementById('execLogBox');
  if (!container || !logBox) return;

  const notrunEl = container.querySelector('[data-exec="notrun"]');
  const progEl = container.querySelector('[data-exec="progress"]');
  const verdEl = container.querySelector('[data-exec="verdict"]');

  const clearClasses = () => {
    notrunEl.className = 'exec-state-node';
    progEl.className = 'exec-state-node';
    verdEl.className = 'exec-state-node';
    verdEl.textContent = 'Passed / Failed';
  };

  clearClasses();
  notrunEl.classList.add('active-notrun');
  logBox.textContent = '[STEP 1/3 · NOT RUN] Preconditions verified. Test Case queued for manual execution...';

  setTimeout(() => {
    clearClasses();
    progEl.classList.add('active-progress');
    logBox.textContent = '[STEP 2/3 · IN PROGRESS] Executing test steps, checking UI state & API response...';
  }, 600);

  setTimeout(() => {
    clearClasses();
    if (outcome === 'pass') {
      verdEl.classList.add('active-pass');
      verdEl.textContent = 'Passed ✓';
      logBox.innerHTML = '<span style="color:var(--qa-pass);">[STEP 3/3 · PASSED]</span> Actual result matches Expected result. Execution marked Passed.';
    } else {
      verdEl.classList.add('active-fail');
      verdEl.textContent = 'Failed ✕';
      logBox.innerHTML = '<span style="color:var(--qa-fail);">[STEP 3/3 · FAILED]</span> Mismatch detected between Expected & Actual result → Transitioning to Bug Lifecycle (New).';
    }
    execAnimBusy = false;
  }, 1500);
}

// ── INTERACTIVE BVA & EQUIVALENCE PARTITIONING ─────────────────────
const BVA_DESCRIPTIONS = {
  0: '<strong>[BELOW MIN · 0 chars — INVALID PARTITION]</strong> Empty input should be blocked by form validation before firing an API call. Prevents unnecessary server load.',
  1: '<strong>[MIN BOUNDARY · 1 char — VALID PARTITION]</strong> System must accept minimum valid input length (1 character) without throwing false empty-field errors.',
  50: '<strong>[NOMINAL · 50 chars — EQUIVALENCE PARTITION]</strong> Representative mid-range valid query; verifies standard processing and response rendering.',
  100: '<strong>[MAX BOUNDARY · 100 chars — VALID PARTITION]</strong> Upper allowed boundary; verifies no truncation or layout overflow occurs at max limit.',
  101: '<strong>[ABOVE MAX · 101 chars — INVALID PARTITION]</strong> Exceeds upper bound; system should enforce character cap or return a clear length validation message.'
};

function selectBva(val, btn) {
  document.querySelectorAll('#bvaBar .bva-cell').forEach((c) => c.classList.remove('selected'));
  if (btn) btn.classList.add('selected');
  const fb = document.getElementById('bvaFeedback');
  if (fb && BVA_DESCRIPTIONS[val]) fb.innerHTML = BVA_DESCRIPTIONS[val];
}

// ── INTERACTIVE TEST CASE EXPLORER (SAMPLE DATA) ───────────────────
const TEST_CASES = [
  {
    id: 'TC-RC-01',
    category: 'functional',
    title: 'Load valid public GitHub repository into RepoChat workspace',
    scenario: 'Verify that entering a valid public GitHub repository URL loads the repository file tree and enables chat interaction.',
    preconditions: 'User is on https://repochat-ai.vercel.app; valid public GitHub URL is available; internet connection is active.',
    steps: [
      'Open RepoChat home workspace.',
      'Paste a valid public GitHub repository URL (e.g., https://github.com/octocat/Hello-World).',
      'Click the Load / Submit Repository button.',
      'Observe the File Explorer panel and status indicator.'
    ],
    expected: 'Repository ingests successfully; file explorer displays directory/file structure and chat prompt input becomes enabled.',
    actual: 'Repository loaded cleanly, file tree rendered in left panel, and chat interface accepted follow-up questions.',
    status: 'Passed'
  },
  {
    id: 'TC-RC-02',
    category: 'functional',
    title: 'File explorer navigation & code viewer synchronization',
    scenario: 'Verify clicking a source file in the File Explorer renders the accurate file content in the viewer panel.',
    preconditions: 'A public GitHub repository is already loaded in RepoChat.',
    steps: [
      'Expand a folder inside the File Explorer sidebar.',
      'Click on a source code file (e.g., package.json or index.js).',
      'Inspect the Code Viewer panel header and file contents.'
    ],
    expected: 'Selected file opens in the viewer with matching filename and readable syntax formatting without UI freeze.',
    actual: 'Selected file content rendered accurately in the Code Viewer panel with zero console errors.',
    status: 'Passed'
  },
  {
    id: 'TC-RC-03',
    category: 'negative',
    title: 'Reject invalid or non-GitHub repository URL',
    scenario: 'Verify negative input handling when a user submits a malformed string or non-GitHub URL.',
    preconditions: 'User is on the RepoChat repository URL input screen.',
    steps: [
      'Enter an invalid URL such as "not-a-valid-url" or "https://example.com/test".',
      'Click the Load Repository button.',
      'Observe error feedback and application state.'
    ],
    expected: 'Application prevents backend ingestion, displays a clear inline validation message, and remains responsive.',
    actual: 'Validation error displayed cleanly without crashing the UI or initiating an invalid repository parse.',
    status: 'Passed'
  },
  {
    id: 'TC-RC-04',
    category: 'negative',
    title: 'Empty input validation on repository URL & chat prompt (BVA 0-char)',
    scenario: 'Verify boundary handling when submitting blank spaces or empty input in URL and chat fields.',
    preconditions: 'RepoChat workspace is open; chat or URL field is empty or contains only whitespace ("   ").',
    steps: [
      'Leave repository URL field empty and click Submit.',
      'Load a valid repository, then enter spaces only ("   ") into the chat box.',
      'Press Enter or click Send.'
    ],
    expected: 'Submit action is blocked or shows a required-field warning; no blank message bubble or empty API request is sent.',
    actual: 'Empty submissions were blocked cleanly with no blank API calls dispatched.',
    status: 'Passed'
  },
  {
    id: 'TC-API-05',
    category: 'api',
    title: 'Postman API validation for non-existent GitHub repository endpoint',
    scenario: 'Verify backend REST endpoint returns appropriate 4xx status and structured JSON error for a 404 repository.',
    preconditions: 'Postman is configured with the RepoChat backend endpoint; test payload uses a non-existent GitHub repo URL.',
    steps: [
      'Open Postman and select POST /api/repo/load.',
      'Set JSON body with a non-existent repository URL.',
      'Send request and inspect HTTP status code, headers, and JSON body.'
    ],
    expected: 'API returns HTTP 400/404 with a descriptive JSON error message and does not expose stack traces.',
    actual: 'API returned structured JSON error status cleanly within expected timeout.',
    status: 'Passed'
  },
  {
    id: 'TC-SQL-06',
    category: 'sql',
    title: 'Oracle SQL constraint & eligibility query verification (Placement Cell)',
    scenario: 'Verify Oracle SQL foreign key constraint prevents orphan job applications and eligibility query matches UI records.',
    preconditions: 'Oracle Database tables STUDENTS and JOB_APPLICATIONS are populated with sample test rows.',
    steps: [
      'Attempt an INSERT into JOB_APPLICATIONS with a non-existent STUDENT_ID.',
      'Execute SELECT query filtering students with CGPA >= 7.0.',
      'Compare SQL row count against the Placement UI filtered table.'
    ],
    expected: 'Invalid INSERT fails with ORA-02291 integrity constraint error; valid SELECT count matches UI display.',
    actual: 'Foreign key constraint enforced properly and SQL query counts matched UI output.',
    status: 'Passed'
  }
];

let activeTcFilter = 'all';
let selectedTcId = TEST_CASES[0].id;
let tcRuntimeStatus = {};

function renderTestCaseExplorer() {
  const listEl = document.getElementById('tcList');
  const detailEl = document.getElementById('tcDetail');
  if (!listEl || !detailEl) return;

  const filtered = activeTcFilter === 'all'
    ? TEST_CASES
    : TEST_CASES.filter((t) => t.category === activeTcFilter);

  if (!filtered.some((t) => t.id === selectedTcId) && filtered.length > 0) {
    selectedTcId = filtered[0].id;
  }

  listEl.innerHTML = filtered.map((tc) => {
    const st = tcRuntimeStatus[tc.id] || tc.status;
    const badgeClass = st === 'In Progress' ? 'status-progress' : st === 'Failed' ? 'status-fail' : st === 'Not Run' ? 'status-notrun' : 'status-pass';
    return `
      <button type="button" class="explorer-item ${tc.id === selectedTcId ? 'selected' : ''}" onclick="selectTestCase('${tc.id}')">
        <div class="explorer-item-top">
          <span class="item-id">${tc.id}</span>
          <span class="status-pill ${badgeClass}">${st}</span>
        </div>
        <div class="item-title">${tc.title}</div>
        <div class="item-meta">Category: ${tc.category.toUpperCase()} · Sample QA Test Case</div>
      </button>
    `;
  }).join('');

  const cur = TEST_CASES.find((t) => t.id === selectedTcId) || filtered[0];
  if (!cur) return;

  const curStatus = tcRuntimeStatus[cur.id] || cur.status;
  const curBadge = curStatus === 'In Progress' ? 'status-progress' : curStatus === 'Failed' ? 'status-fail' : curStatus === 'Not Run' ? 'status-notrun' : 'status-pass';

  detailEl.innerHTML = `
    <div class="detail-header">
      <div>
        <span class="item-id">${cur.id} · SAMPLE TEST CASE</span>
        <h3 style="font-family:var(--font-display); font-size:19px; margin-top:4px;">${cur.title}</h3>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="status-pill ${curBadge}">${curStatus}</span>
        <button type="button" class="btn-neon btn-neon-sm" onclick="simulateSingleTestCase('${cur.id}')">▶ Re-Run Check</button>
      </div>
    </div>

    <div class="detail-field">
      <div class="detail-label">Test Scenario</div>
      <div class="detail-val">${cur.scenario}</div>
    </div>

    <div class="detail-field">
      <div class="detail-label">Preconditions</div>
      <div class="detail-val">${cur.preconditions}</div>
    </div>

    <div class="detail-field">
      <div class="detail-label">Test Steps</div>
      <div class="detail-val">
        <ol class="detail-steps">${cur.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
      </div>
    </div>

    <div class="detail-two-col">
      <div class="detail-field">
        <div class="detail-label">Expected Result</div>
        <div class="detail-val" style="border-color:rgba(34,255,136,0.28);">${cur.expected}</div>
      </div>
      <div class="detail-field">
        <div class="detail-label">Actual Result</div>
        <div class="detail-val">${cur.actual}</div>
      </div>
    </div>
  `;
}

function selectTestCase(id) {
  selectedTcId = id;
  renderTestCaseExplorer();
}

function filterTestCases(category, btn) {
  activeTcFilter = category;
  document.querySelectorAll('#tcFilterBar .filter-btn').forEach((b) => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderTestCaseExplorer();
}

function simulateSingleTestCase(id) {
  tcRuntimeStatus[id] = 'Not Run';
  renderTestCaseExplorer();
  setTimeout(() => {
    tcRuntimeStatus[id] = 'In Progress';
    renderTestCaseExplorer();
  }, 300);
  setTimeout(() => {
    const orig = TEST_CASES.find((t) => t.id === id);
    tcRuntimeStatus[id] = orig ? orig.status : 'Passed';
    renderTestCaseExplorer();
    showToast(`${id} execution verified: ${tcRuntimeStatus[id]}`);
  }, 1000);
}

// ── INTERACTIVE BUG REPORT EXPLORER (SAMPLE DATA) ──────────────────
const BUG_REPORTS = [
  {
    id: 'BUG-QA-101',
    title: 'Intent classification misroutes codebase explanation prompt as file search',
    severity: 'High',
    priority: 'P1 - Urgent',
    environment: 'Chrome · Windows 11 · RepoChat Prod (Vercel + Render)',
    status: 'Closed',
    steps: [
      'Load a public Node.js GitHub repository into RepoChat.',
      'Enter a conceptual question: "Explain how authentication middleware works in this repo."',
      'Click Send and inspect the generated chat response.'
    ],
    expected: 'System classifies the prompt as an explanation/Q&A intent and returns a contextual summary citing relevant files.',
    actual: 'Intent classifier routed the query to keyword file-listing mode instead of explanation mode, returning raw file paths only.'
  },
  {
    id: 'BUG-QA-102',
    title: 'Whitespace-only chat prompt submits empty request to backend API',
    severity: 'Medium',
    priority: 'P2 - High',
    environment: 'Chrome DevTools · Desktop Viewport · Web UI',
    status: 'Verified',
    steps: [
      'Load any valid GitHub repository.',
      'Click inside the chat prompt textarea and enter 5 space characters ("     ").',
      'Click the Send button and monitor the Network tab.'
    ],
    expected: 'Client-side validation trims whitespace, blocks submission, and displays an inline prompt warning.',
    actual: 'Blank chat bubble rendered in UI and a POST request with empty prompt string was sent to the backend.'
  },
  {
    id: 'BUG-QA-103',
    title: 'Malformed GitHub repository URL triggers generic server error instead of 400 validation',
    severity: 'Critical',
    priority: 'P1 - Urgent',
    environment: 'Postman v11 · Render Node.js API · Staging Build',
    status: 'Retesting',
    steps: [
      'Send POST /api/repo/load via Postman with body {"repoUrl": "github.com/only-owner"}.',
      'Inspect HTTP status code and JSON response payload.'
    ],
    expected: 'API validates GitHub owner/repo pattern early and returns HTTP 400 Bad Request with clear user-friendly message.',
    actual: 'Unhandled split operation caused HTTP 500 Internal Server Error before repository validation check.'
  },
  {
    id: 'BUG-QA-104',
    title: 'Duplicate student email registration accepted when casing differs',
    severity: 'Medium',
    priority: 'P3 - Medium',
    environment: 'Oracle SQL + Web Form · Placement Cell Academic Build',
    status: 'Open',
    steps: [
      'Register student account with "student@cbs.edu".',
      'Attempt second registration using "Student@CBS.edu".',
      'Query STUDENTS table in Oracle SQL to check row count.'
    ],
    expected: 'Case-insensitive uniqueness check rejects duplicate registration with validation message.',
    actual: 'Second record inserted because email comparison was case-sensitive before normalization.'
  }
];

const BUG_LIFECYCLE_ORDER = ['New', 'Open', 'Assigned', 'Fixed', 'Retesting', 'Verified', 'Closed'];
let activeBugFilter = 'all';
let selectedBugId = BUG_REPORTS[0].id;

function renderBugReportExplorer() {
  const listEl = document.getElementById('bugList');
  const detailEl = document.getElementById('bugDetail');
  if (!listEl || !detailEl) return;

  const filtered = activeBugFilter === 'all'
    ? BUG_REPORTS
    : BUG_REPORTS.filter((b) => b.severity === activeBugFilter);

  if (!filtered.some((b) => b.id === selectedBugId) && filtered.length > 0) {
    selectedBugId = filtered[0].id;
  }

  listEl.innerHTML = filtered.map((bug) => {
    const sevClass = `status-${bug.severity.toLowerCase()}`;
    return `
      <button type="button" class="explorer-item ${bug.id === selectedBugId ? 'selected' : ''}" onclick="selectBugReport('${bug.id}')">
        <div class="explorer-item-top">
          <span class="item-id">${bug.id}</span>
          <span class="status-pill ${sevClass}">${bug.severity}</span>
        </div>
        <div class="item-title">${bug.title}</div>
        <div class="item-meta">Priority: ${bug.priority} · Status: ${bug.status}</div>
      </button>
    `;
  }).join('');

  const cur = BUG_REPORTS.find((b) => b.id === selectedBugId) || filtered[0];
  if (!cur) return;

  const sevClass = `status-${cur.severity.toLowerCase()}`;
  const statusClass = `status-${cur.status.toLowerCase()}`;
  const stageIdx = BUG_LIFECYCLE_ORDER.indexOf(cur.status);

  const lcStrip = BUG_LIFECYCLE_ORDER.map((st, idx) => {
    const active = idx === stageIdx ? 'color:var(--neon-green); border-color:var(--neon-green); background:var(--neon-green-dim);' : idx < stageIdx ? 'color:var(--text-primary); border-color:rgba(34,255,136,0.28);' : 'color:var(--text-muted);';
    return `<span style="font-family:var(--font-mono); font-size:11px; padding:4px 8px; border:1px solid var(--border-subtle); border-radius:4px; ${active}">${st}</span>`;
  }).join('');

  detailEl.innerHTML = `
    <div class="detail-header">
      <div>
        <span class="item-id">${cur.id} · SAMPLE DEFECT REPORT</span>
        <h3 style="font-family:var(--font-display); font-size:18.5px; margin-top:4px;">${cur.title}</h3>
      </div>
      <span class="status-pill ${statusClass}">Status: ${cur.status}</span>
    </div>

    <div class="detail-two-col">
      <div class="detail-field">
        <div class="detail-label">Severity</div>
        <div class="detail-val"><span class="status-pill ${sevClass}">${cur.severity}</span></div>
      </div>
      <div class="detail-field">
        <div class="detail-label">Priority</div>
        <div class="detail-val" style="font-family:var(--font-mono);">${cur.priority}</div>
      </div>
    </div>

    <div class="detail-field">
      <div class="detail-label">Environment</div>
      <div class="detail-val" style="font-family:var(--font-mono); font-size:12.5px;">${cur.environment}</div>
    </div>

    <div class="detail-field">
      <div class="detail-label">Steps to Reproduce</div>
      <div class="detail-val">
        <ol class="detail-steps">${cur.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
      </div>
    </div>

    <div class="detail-two-col">
      <div class="detail-field">
        <div class="detail-label">Expected Result</div>
        <div class="detail-val" style="border-color:rgba(34,255,136,0.28);">${cur.expected}</div>
      </div>
      <div class="detail-field">
        <div class="detail-label">Actual Result</div>
        <div class="detail-val" style="border-color:rgba(255,77,109,0.3);">${cur.actual}</div>
      </div>
    </div>

    <div class="detail-field" style="margin-bottom:0;">
      <div class="detail-label">Defect Lifecycle Progress</div>
      <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:6px;">${lcStrip}</div>
    </div>
  `;
}

function selectBugReport(id) {
  selectedBugId = id;
  renderBugReportExplorer();
}

function filterBugReports(severity, btn) {
  activeBugFilter = severity;
  document.querySelectorAll('#bugFilterBar .filter-btn').forEach((b) => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderBugReportExplorer();
}

// ── TESTING WORKFLOW (7 STAGES) ────────────────────────────────────
const WORKFLOW_STAGES = [
  {
    num: '01',
    title: 'Requirement Analysis',
    desc: 'Review user stories, feature expectations, and acceptance criteria to identify testable behaviors, missing edge cases, and requirement gaps before execution begins.',
    focus: 'Identify positive, negative, and boundary conditions early.',
    deliverable: 'Testable Requirement Checklist & Clarification Notes'
  },
  {
    num: '02',
    title: 'Test Planning',
    desc: 'Define what is in scope and out of scope, identify target environments (browser, API endpoints, database), and prioritize high-risk modules.',
    focus: 'Determine Smoke vs Sanity vs Full Functional coverage.',
    deliverable: 'Test Scope & Environment Readiness Checklist'
  },
  {
    num: '03',
    title: 'Test Case Design',
    desc: 'Author structured test scenarios and step-by-step test cases using Black Box techniques—Boundary Value Analysis (BVA) and Equivalence Partitioning (EP).',
    focus: 'Clear preconditions, input values, and unambiguous expected results.',
    deliverable: 'Test Scenarios & Test Case Matrix (Excel / Sheets)'
  },
  {
    num: '04',
    title: 'Test Execution',
    desc: 'Execute smoke checks first to confirm build stability, then run functional UI flows, Postman API payload checks, and Oracle SQL data verification queries.',
    focus: 'Compare Actual Result strictly against Expected Result.',
    deliverable: 'Test Execution Log (Passed / Failed / Blocked)'
  },
  {
    num: '05',
    title: 'Defect Reporting',
    desc: 'Log every mismatch with reproducible numbered steps, environment context, console/network evidence, severity, and priority.',
    focus: 'Eliminate vague reports so developers reproduce bugs on first try.',
    deliverable: 'Structured Bug Report (New → Open → Assigned)'
  },
  {
    num: '06',
    title: 'Retesting',
    desc: 'Once a defect is marked Fixed and deployed to test, re-run the exact failed test case with the original failing inputs to confirm resolution.',
    focus: 'Verify the specific defect is completely resolved.',
    deliverable: 'Defect Verification Update (Retesting → Verified / Closed)'
  },
  {
    num: '07',
    title: 'Regression Testing',
    desc: 'Re-execute core functional and adjacent test cases after fixes or new deployments to ensure no unintended side effects were introduced.',
    focus: 'Safeguard existing stability before release sign-off.',
    deliverable: 'Regression Sign-off & Test Summary Report'
  }
];

let activeWfIdx = 0;

function renderWorkflow() {
  const stepsEl = document.getElementById('workflowSteps');
  const detailEl = document.getElementById('workflowDetail');
  if (!stepsEl || !detailEl) return;

  stepsEl.innerHTML = WORKFLOW_STAGES.map((st, idx) => `
    <button type="button" class="wf-step ${idx === activeWfIdx ? 'active' : ''}" onclick="selectWorkflowStage(${idx})">
      <div class="wf-num">STAGE ${st.num}</div>
      <div class="wf-title">${st.title}</div>
    </button>
  `).join('');

  const cur = WORKFLOW_STAGES[activeWfIdx];
  detailEl.innerHTML = `
    <div>
      <h3>${cur.num}. ${cur.title}</h3>
      <p>${cur.desc}</p>
    </div>
    <div class="wf-deliverable-box">
      <div><span style="color:var(--neon-green);">QA FOCUS:</span> ${cur.focus}</div>
      <div><span style="color:var(--qa-info);">DELIVERABLE:</span> ${cur.deliverable}</div>
    </div>
  `;
}

function selectWorkflowStage(idx) {
  activeWfIdx = idx;
  renderWorkflow();
}

// ── QA PROJECT INSPECTION MODAL ────────────────────────────────────
const QA_PROJECTS = {
  repochat: {
    badge: 'PRIMARY QA CASE STUDY · FINAL YEAR MCA PROJECT',
    title: 'RepoChat — QA Validation & Debugging Report',
    image: 'assets/images/repochat_screenshot.png',
    desc: `<p><strong>Testing Perspective:</strong> Tested core end-to-end user journeys of RepoChat across its React frontend (Vercel), Node.js/Express API (Render), and MongoDB Atlas persistence layer.</p>
           <ul class="qa-checklist" style="margin-top:12px;">
             <li><strong>Repository Loading Validation:</strong> Verified valid public GitHub repos parse properly and sync with backend state.</li>
             <li><strong>Invalid URL &amp; Empty Input Testing:</strong> Tested malformed URLs, non-GitHub links, and blank fields to verify input guards.</li>
             <li><strong>Chat &amp; File Explorer Validation:</strong> Tested multi-file tree navigation, code viewer rendering, and contextual Q&amp;A responses.</li>
             <li><strong>Defect Identification &amp; Resolution:</strong> Caught an intent classification bug causing explanation prompts to misroute, debugged the condition, and verified the fix via retesting.</li>
           </ul>`,
    tags: ['Manual Functional Testing', 'Negative & Boundary Testing', 'Intent Bug Verification', 'UI-to-Backend Sync', 'Vercel & Render Post-Deploy QA'],
    live: 'https://repochat-ai.vercel.app',
    github: 'https://github.com/pramodhadapad'
  },
  smartlock: {
    badge: 'FUNCTIONAL & NEGATIVE ACCESS QA',
    title: 'AI Smart Lock — Recognition & Alert Verification',
    image: '',
    desc: `<p><strong>Testing Perspective:</strong> Verified positive authorization and negative security rejection behaviors on an IoT access system combining ESP32-CAM, PIR sensor, OpenCV face recognition, and Telegram API alerts.</p>
           <ul class="qa-checklist" style="margin-top:12px;">
             <li><strong>Valid User Verification:</strong> Confirmed registered personnel faces reliably triggered the unlock sequence.</li>
             <li><strong>Invalid / Unknown Subject Testing:</strong> Confirmed unrecognized faces remained locked out without false positives.</li>
             <li><strong>Alert Delivery Validation:</strong> Verified Telegram notification triggers and snapshot attachments fired consistently on invalid access attempts.</li>
           </ul>`,
    tags: ['Positive & Negative Testing', 'Access Boundary Verification', 'Alert Trigger Validation', 'Manual QA Scenarios'],
    live: '',
    github: 'https://github.com/pramodhadapad'
  },
  placement: {
    badge: 'ORACLE SQL & ROLE-BASED VALIDATION',
    title: 'Placement Cell System — DB & Workflow QA',
    image: 'assets/images/placement_cell_screenshot.png',
    desc: `<p><strong>Testing Perspective:</strong> Validated relational data integrity and role-based workflows across Admin, Student, and Placement Staff portals.</p>
           <ul class="qa-checklist" style="margin-top:12px;">
             <li><strong>Role Access Testing:</strong> Checked that Students cannot access Admin posting or approval routes.</li>
             <li><strong>Oracle SQL Verification:</strong> Validated primary/foreign key constraints, DML updates, and eligibility query accuracy.</li>
             <li><strong>Form &amp; Boundary Checks:</strong> Tested empty fields, duplicate registration constraints, and application status transitions.</li>
           </ul>`,
    tags: ['Oracle SQL (DDL/DML/DQL)', 'Role-Based Access Testing', 'Data Integrity Validation', 'Form Boundary Checks'],
    live: '',
    github: 'https://github.com/pramodhadapad'
  }
};

function openProjectModal(key) {
  const item = QA_PROJECTS[key];
  if (!item) return;

  const imgEl = document.getElementById('modal-img');
  if (imgEl) {
    if (item.image) {
      imgEl.src = item.image;
      imgEl.style.display = 'block';
    } else {
      imgEl.style.display = 'none';
    }
  }

  document.getElementById('modal-badge').textContent = item.badge;
  document.getElementById('modal-title').textContent = item.title;
  document.getElementById('modal-desc').innerHTML = item.desc;
  document.getElementById('modal-tags').innerHTML = item.tags.map((t) => `<span class="skill-chip">${t}</span>`).join('');

  const links = [];
  if (item.live) links.push(`<a href="${item.live}" target="_blank" rel="noopener noreferrer" class="btn-neon btn-neon-sm">Open Live App ↗</a>`);
  if (item.github) links.push(`<a href="${item.github}" target="_blank" rel="noopener noreferrer" class="btn-ghost btn-ghost-sm">GitHub Profile ↗</a>`);
  document.getElementById('modal-links').innerHTML = links.join('');

  document.getElementById('modalBackdrop').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function forceCloseModal() {
  const bd = document.getElementById('modalBackdrop');
  if (bd) bd.classList.remove('open');
  document.body.style.overflow = '';
}

function closeModal(e) {
  if (e.target && e.target.id === 'modalBackdrop') forceCloseModal();
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    forceCloseModal();
    closeMobileMenu();
  }
});

// ── TOAST, CLIPBOARD & CONTACT FORM ────────────────────────────────
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

function copyEmail(e) {
  if (e) e.preventDefault();
  const addr = 'Pramodhadapad.pramod@gmail.com';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(addr)
      .then(() => showToast(`Copied ${addr}`))
      .catch(() => showToast(addr));
  } else {
    showToast(addr);
  }
}

function handleContactSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById('contact-submit-btn');
  if (!btn) return;

  const nameEl = document.getElementById('contact-name');
  const emailEl = document.getElementById('contact-email');
  const subjectEl = document.getElementById('contact-subject');
  const messageEl = document.getElementById('contact-message');

  const origText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Sending message...';

  const payload = {
    access_key: '15643657-d033-446b-b80d-c2676fb2295c',
    name: nameEl ? nameEl.value : '',
    email: emailEl ? emailEl.value : '',
    subject: subjectEl ? subjectEl.value : 'QA Portfolio Inquiry',
    message: messageEl ? messageEl.value : '',
    from_name: 'Pramod QA Portfolio',
    replyto: emailEl ? emailEl.value : ''
  };

  fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload)
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.success) {
        if (nameEl) nameEl.value = '';
        if (emailEl) emailEl.value = '';
        if (subjectEl) subjectEl.value = '';
        if (messageEl) messageEl.value = '';
        btn.textContent = 'Message Sent ✓';
        showToast('Message delivered! I will respond shortly.');
      } else {
        btn.textContent = 'Failed — Try Again';
        showToast('Could not send form. Please email Pramodhadapad.pramod@gmail.com directly.');
      }
    })
    .catch(() => {
      btn.textContent = 'Failed — Try Again';
      showToast('Network error. Please email Pramodhadapad.pramod@gmail.com directly.');
    })
    .finally(() => {
      setTimeout(() => {
        btn.disabled = false;
        btn.textContent = origText;
      }, 3000);
    });
}

// ── INITIALIZE INTERACTIVE MODULES ─────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderHeroConsole();
  renderLifecycle();
  renderTestCaseExplorer();
  renderBugReportExplorer();
  renderWorkflow();
});
