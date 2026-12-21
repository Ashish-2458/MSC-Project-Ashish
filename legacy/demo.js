// ── SIMULATION COPILOT — INTERACTIVE DEMO ENGINE ──
var demoStep = 0;
var totalSteps = 13; // 0=start, 1-12=steps, done

var stepMeta = [
  { badge: 'START', title: 'Interactive End-to-End Demo', color: '#2563EB' },
  { badge: 'STEP 1', title: 'User Request — Natural Language', color: '#0F766E' },
  { badge: 'STEP 2', title: 'LLM + Structured Output', color: '#7C3AED' },
  { badge: 'STEP 3', title: 'Domain Model + Clarification Policy', color: '#F59E0B' },
  { badge: 'STEP 4', title: 'Knowledge Access / RAG', color: '#2563EB' },
  { badge: 'STEP 5', title: 'Domain Ontology', color: '#0F766E' },
  { badge: 'STEP 6', title: 'Reliability / Hallucination Safeguards', color: '#DC2626' },
  { badge: 'STEP 7', title: 'Assumption Ledger', color: '#16A34A' },
  { badge: 'STEP 8', title: 'Tool Calling', color: '#0F766E' },
  { badge: 'STEP 9', title: 'Simulation Execution', color: '#0F766E' },
  { badge: 'STEP 10', title: 'Results + Visualization', color: '#7C3AED' },
  { badge: 'STEP 11', title: 'Reproducibility & Traceability', color: '#16A34A' },
  { badge: 'STEP 12', title: 'Quantitative Evaluation', color: '#2563EB' }
];

function demoNav(dir) {
  demoStep += dir;
  if (demoStep < 0) demoStep = 0;
  if (demoStep >= totalSteps) demoStep = totalSteps - 1;
  renderDemo();
}

function renderProgress() {
  var el = document.getElementById('demoProgress');
  if (!el) return;
  var html = '';
  for (var i = 1; i <= 12; i++) {
    if (i > 1) html += '<div class="dp-line' + (i - 1 < demoStep ? ' done' : '') + '"></div>';
    var cls = i < demoStep ? 'done' : (i === demoStep ? 'active' : '');
    html += '<div class="dp-dot ' + cls + '">' + i + '</div>';
  }
  el.innerHTML = html;
}

function renderDemo() {
  var meta = stepMeta[demoStep] || stepMeta[0];
  var badge = document.getElementById('demoStepBadge');
  var title = document.getElementById('demoStepTitle');
  var info  = document.getElementById('demoNavInfo');
  var prev  = document.getElementById('demoPrev');
  var next  = document.getElementById('demoNext');

  badge.textContent = meta.badge;
  badge.style.background = meta.color + '18';
  badge.style.color = meta.color;
  title.textContent = meta.title;
  info.textContent = demoStep === 0 ? '' : 'Step ' + demoStep + ' of 12';
  prev.style.display = demoStep === 0 ? 'none' : 'inline-flex';

  if (demoStep === 12) {
    next.textContent = '✓ Finish Demo';
    next.className = 'demo-btn success';
    next.onclick = function() { demoStep = 0; renderDemo(); };
  } else if (demoStep === 0) {
    next.textContent = 'Start Demo →';
    next.className = 'demo-btn primary';
    next.onclick = function() { demoNav(1); };
  } else {
    next.textContent = 'Next →';
    next.className = 'demo-btn primary';
    next.onclick = function() { demoNav(1); };
  }

  renderProgress();
  var content = document.getElementById('demoContent');
  content.innerHTML = getStepHTML(demoStep);
}

function getStepHTML(step) {
  if (step === 0) return html_start();
  if (step === 1)  return html_step1();
  if (step === 2)  return html_step2();
  if (step === 3)  return html_step3();
  if (step === 4)  return html_step4();
  if (step === 5)  return html_step5();
  if (step === 6)  return html_step6();
  if (step === 7)  return html_step7();
  if (step === 8)  return html_step8();
  if (step === 9)  return html_step9();
  if (step === 10) return html_step10();
  if (step === 11) return html_step11();
  if (step === 12) return html_step12();
  return '';
}

function html_start() {
  return '<div class="demo-start">' +
    '<h3>Interactive End-to-End Simulation Copilot</h3>' +
    '<p>One scenario — step through every stage of the proposed workflow and see what happens internally at each step.</p>' +
    '<div class="scenario-box">💬 &ldquo;I want to simulate steel at 100&deg;C under tensile loading.&rdquo;</div>' +
    '<p style="font-size:0.82rem;color:var(--muted)">12 steps · All concepts from the project specification · Mocked simulation output clearly labelled</p>' +
    '</div>';
}

function html_step1() {
  return '<div class="demo-body">' +
    '<div class="demo-left">' +
      '<div class="demo-panel-label">👤 Engineer Input</div>' +
      '<div class="chat-wrap">' +
        '<div class="chat-msg user"><div class="chat-avatar u">👤</div>' +
          '<div class="chat-bubble">I want to simulate steel at 100&deg;C under tensile loading.</div></div>' +
      '</div>' +
      '<div style="margin-top:1.5rem;padding:1rem;background:var(--surface2);border-radius:10px;font-size:0.82rem;color:var(--subtle);">' +
        '<div style="font-weight:800;font-size:0.7rem;letter-spacing:0.08em;text-transform:uppercase;color:var(--accent);margin-bottom:0.5rem;">Why natural language?</div>' +
        'The engineer has domain knowledge — they know what they want to simulate. They should not need to learn complex software syntax just to express that goal.' +
      '</div>' +
    '</div>' +
    '<div class="demo-right">' +
      '<div class="demo-panel-label">⚙️ What happens internally</div>' +
      '<div style="display:flex;flex-direction:column;gap:10px;">' +
        '<div style="padding:10px 14px;background:var(--surface);border:1px solid var(--border);border-radius:8px;font-size:0.82rem;color:var(--subtle);">📥 User input received</div>' +
        '<div style="text-align:center;font-size:0.75rem;color:var(--muted);">↓</div>' +
        '<div style="padding:10px 14px;background:rgba(124,58,237,0.06);border:1px solid rgba(124,58,237,0.2);border-radius:8px;font-size:0.82rem;color:#7C3AED;font-weight:700;">🧠 Sent to LLM for parsing</div>' +
        '<div style="text-align:center;font-size:0.75rem;color:var(--muted);">↓</div>' +
        '<div style="padding:10px 14px;background:rgba(37,99,235,0.06);border:1px solid rgba(37,99,235,0.2);border-radius:8px;font-size:0.82rem;color:var(--accent);font-weight:700;">📐 Parameter extraction begins</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function html_step2() {
  return '<div class="demo-body">' +
    '<div class="demo-left">' +
      '<div class="demo-panel-label">🧠 LLM — Structured Output</div>' +
      '<div style="font-size:0.82rem;color:var(--subtle);margin-bottom:0.75rem;">The LLM parses the natural language request and extracts parameters into a structured JSON schema.</div>' +
      '<div class="schema-box">' +
        '<span class="s-ok">✓</span> <span class="s-key">material</span>: <span class="s-val">"steel"</span><br/>' +
        '<span class="s-ok">✓</span> <span class="s-key">temperature</span>: <span class="s-val">{ value: 100, unit: "°C" }</span><br/>' +
        '<span class="s-ok">✓</span> <span class="s-key">loading</span>: <span class="s-val">"tensile"</span><br/>' +
        '<span class="s-warn">⚠</span> <span class="s-key">grade</span>: <span class="s-miss">null — missing</span><br/>' +
        '<span class="s-warn">⚠</span> <span class="s-key">geometry</span>: <span class="s-miss">null — missing</span><br/>' +
        '<span class="s-warn">⚠</span> <span class="s-key">boundary_conditions</span>: <span class="s-miss">null — missing</span><br/>' +
        '<span class="s-warn">⚠</span> <span class="s-key">target_quantity</span>: <span class="s-miss">null — missing</span>' +
      '</div>' +
    '</div>' +
    '<div class="demo-right">' +
      '<div class="demo-panel-label">⚙️ Internal Pipeline</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:0.82rem;">' +
        '<div style="padding:8px 12px;background:rgba(124,58,237,0.06);border:1px solid rgba(124,58,237,0.2);border-radius:8px;color:#7C3AED;font-weight:700;">🧠 Prompt Engineering applied</div>' +
        '<div style="padding:8px 12px;background:rgba(124,58,237,0.06);border:1px solid rgba(124,58,237,0.2);border-radius:8px;color:#7C3AED;font-weight:700;">📄 Structured Output (JSON Schema)</div>' +
        '<div style="padding:8px 12px;background:rgba(245,158,11,0.06);border:1px solid rgba(245,158,11,0.3);border-radius:8px;color:var(--yellow);font-weight:700;">⚠ 4 required fields missing</div>' +
        '<div style="padding:8px 12px;background:rgba(220,38,38,0.05);border:1px solid rgba(220,38,38,0.2);border-radius:8px;color:var(--red);font-size:0.78rem;">⚠ Without safeguards, LLM might hallucinate a grade — e.g. assume AISI 316 with no basis</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function html_step3() {
  return '<div class="demo-body">' +
    '<div class="demo-left">' +
      '<div class="demo-panel-label">💬 Clarification Dialogue</div>' +
      '<div class="chat-wrap">' +
        '<div class="chat-msg user"><div class="chat-avatar u">👤</div>' +
          '<div class="chat-bubble">I want to simulate steel at 100&deg;C under tensile loading.</div></div>' +
        '<div class="chat-msg copilot"><div class="chat-avatar c">🤖</div>' +
          '<div class="chat-bubble">Which steel grade would you like to use? (e.g. AISI 304, AISI 316)</div></div>' +
        '<div class="chat-msg user"><div class="chat-avatar u">👤</div>' +
          '<div class="chat-bubble">AISI 304</div></div>' +
        '<div class="chat-msg copilot"><div class="chat-avatar c">🤖</div>' +
          '<div class="chat-bubble">What target quantity would you like to investigate — stress, deformation, or another property?</div></div>' +
        '<div class="chat-msg user"><div class="chat-avatar u">👤</div>' +
          '<div class="chat-bubble">Stress</div></div>' +
        '<div class="chat-msg copilot"><div class="chat-avatar c">🤖</div>' +
          '<div class="chat-bubble">I will use a standard uniaxial tensile geometry and fixed boundary conditions as defaults — these are documented in the Assumption Ledger.</div></div>' +
      '</div>' +
    '</div>' +
    '<div class="demo-right">' +
      '<div class="demo-panel-label">⚙️ Clarification Policy</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:0.82rem;margin-bottom:1rem;">' +
        '<div style="padding:8px 12px;background:rgba(245,158,11,0.06);border:1px solid rgba(245,158,11,0.3);border-radius:8px;color:var(--yellow);font-weight:700;">❓ Grade — CRITICAL → Ask user</div>' +
        '<div style="padding:8px 12px;background:rgba(245,158,11,0.06);border:1px solid rgba(245,158,11,0.3);border-radius:8px;color:var(--yellow);font-weight:700;">❓ Target — CRITICAL → Ask user</div>' +
        '<div style="padding:8px 12px;background:rgba(37,99,235,0.06);border:1px solid rgba(37,99,235,0.2);border-radius:8px;color:var(--accent);font-weight:700;">📋 Geometry — Suggest default (documented)</div>' +
        '<div style="padding:8px 12px;background:rgba(37,99,235,0.06);border:1px solid rgba(37,99,235,0.2);border-radius:8px;color:var(--accent);font-weight:700;">📋 Boundary — Suggest default (documented)</div>' +
      '</div>' +
      '<div class="schema-box" style="font-size:0.78rem;">' +
        '<span class="s-ok">✓</span> material: <span class="s-val">AISI 304</span><br/>' +
        '<span class="s-ok">✓</span> temperature: <span class="s-val">100°C</span><br/>' +
        '<span class="s-ok">✓</span> loading: <span class="s-val">tensile</span><br/>' +
        '<span class="s-ok">✓</span> target: <span class="s-val">stress</span><br/>' +
        '<span class="s-ok">✓</span> geometry: <span class="s-val">uniaxial (default)</span><br/>' +
        '<span class="s-ok">✓</span> boundary: <span class="s-val">fixed (default)</span>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function html_step4() {
  return '<div class="demo-body">' +
    '<div class="demo-left">' +
      '<div class="demo-panel-label">📚 RAG — Knowledge Retrieval</div>' +
      '<div style="font-size:0.82rem;color:var(--subtle);margin-bottom:0.75rem;">System queries the trusted knowledge base to ground its recommendations in real documentation.</div>' +
      '<div class="rag-chunk">' +
        '<div class="rc-source">📖 LAMMPS Simulation Manual — Chunk 14</div>' +
        '<div class="rc-text">"For tensile loading simulations of FCC metals, a strain rate of 1×10⁸ s⁻¹ is recommended for MD simulations at elevated temperatures..."</div>' +
      '</div>' +
      '<div class="rag-chunk">' +
        '<div class="rc-source">🔬 AISI 304 Material Datasheet</div>' +
        '<div class="rc-text">"Austenitic stainless steel — Density: 7.93 g/cm³, Melting point: 1400–1455°C. Suitable for tensile simulations up to 600°C..."</div>' +
      '</div>' +
      '<div class="rag-chunk">' +
        '<div class="rc-source">📋 Best-Practice Guideline — Boundary Conditions</div>' +
        '<div class="rc-text">"Fixed boundary conditions on both ends with periodic boundaries in lateral directions are appropriate for uniaxial tensile tests..."</div>' +
      '</div>' +
    '</div>' +
    '<div class="demo-right">' +
      '<div class="demo-panel-label">⚙️ RAG Pipeline</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:0.82rem;">' +
        '<div style="padding:8px 12px;background:rgba(37,99,235,0.06);border:1px solid rgba(37,99,235,0.2);border-radius:8px;color:var(--accent);">🔍 Query: boundary conditions for tensile AISI 304</div>' +
        '<div style="text-align:center;color:var(--muted);">↓ Embeddings + Vector DB</div>' +
        '<div style="padding:8px 12px;background:rgba(22,163,74,0.06);border:1px solid rgba(22,163,74,0.2);border-radius:8px;color:var(--green);font-weight:700;">✓ 3 relevant chunks retrieved</div>' +
        '<div style="padding:8px 12px;background:rgba(37,99,235,0.06);border:1px solid rgba(37,99,235,0.2);border-radius:8px;color:var(--accent);">📤 Context provided to LLM</div>' +
        '<div style="padding:8px 12px;background:rgba(22,163,74,0.06);border:1px solid rgba(22,163,74,0.2);border-radius:8px;color:var(--green);font-weight:700;">✓ Answer grounded in documentation</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function html_step5() {
  return '<div class="demo-body">' +
    '<div class="demo-left">' +
      '<div class="demo-panel-label">🗂️ Domain Ontology</div>' +
      '<div style="font-size:0.82rem;color:var(--subtle);margin-bottom:1rem;">The system uses a domain ontology to understand relationships between materials science concepts — helping validate and structure the simulation specification.</div>' +
      '<div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:14px 18px;font-family:monospace;font-size:0.8rem;line-height:2;color:var(--subtle);">' +
        '<span style="color:var(--accent);font-weight:700;">Material</span><br/>' +
        '&nbsp;&nbsp;└── <span style="color:var(--accent2);">Steel</span><br/>' +
        '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└── <span style="color:var(--green);">AISI 304</span><br/><br/>' +
        '<span style="color:var(--accent);font-weight:700;">Material</span> → has properties<br/>' +
        '<span style="color:var(--accent);font-weight:700;">Simulation</span> → requires boundary_conditions<br/>' +
        '<span style="color:var(--accent);font-weight:700;">Parameter</span> → has value + unit<br/>' +
        '<span style="color:var(--accent);font-weight:700;">Loading</span> → type: tensile | compressive | shear' +
      '</div>' +
    '</div>' +
    '<div class="demo-right">' +
      '<div class="demo-panel-label">⚙️ How ontology helps</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:0.82rem;">' +
        '<div style="padding:8px 12px;background:rgba(15,118,110,0.06);border:1px solid rgba(15,118,110,0.2);border-radius:8px;color:var(--accent2);">✓ Validates that AISI 304 is a valid steel grade</div>' +
        '<div style="padding:8px 12px;background:rgba(15,118,110,0.06);border:1px solid rgba(15,118,110,0.2);border-radius:8px;color:var(--accent2);">✓ Knows temperature must have a unit</div>' +
        '<div style="padding:8px 12px;background:rgba(15,118,110,0.06);border:1px solid rgba(15,118,110,0.2);border-radius:8px;color:var(--accent2);">✓ Knows tensile simulation requires geometry</div>' +
        '<div style="padding:8px 12px;background:rgba(37,99,235,0.06);border:1px solid rgba(37,99,235,0.2);border-radius:8px;color:var(--accent);font-size:0.78rem;">Domain ontologies make the system aware of materials science structure — not just text patterns.</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function html_step6() {
  return '<div class="demo-body">' +
    '<div class="demo-left">' +
      '<div class="demo-panel-label">🛡️ Hallucination Safeguards + Validation</div>' +
      '<div class="hall-compare" style="margin-bottom:1rem;">' +
        '<div class="hall-box bad">' +
          '<div class="hb-label">⚠ LLM Alone</div>' +
          '<p>User asks: "Which boundary condition should I use?"<br/><br/>LLM may generate a confident answer with no source — potentially incorrect or physically inconsistent.</p>' +
        '</div>' +
        '<div class="hall-box good">' +
          '<div class="hb-label">✓ Simulation Copilot</div>' +
          '<p>RAG retrieves verified documentation → LLM answers using that context → answer includes source reference. Grounded and traceable.</p>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="demo-right">' +
      '<div class="demo-panel-label">⚙️ Validation Checks</div>' +
      '<div class="val-check"><span class="vc-icon ok">✓</span> All required parameters present</div>' +
      '<div class="val-check"><span class="vc-icon ok">✓</span> Units checked — temperature: °C ✓</div>' +
      '<div class="val-check"><span class="vc-icon ok">✓</span> AISI 304 is a valid steel grade</div>' +
      '<div class="val-check"><span class="vc-icon ok">✓</span> Boundary conditions specified</div>' +
      '<div class="val-check"><span class="vc-icon ok">✓</span> Target quantity defined</div>' +
      '<div class="val-check"><span class="vc-icon ok">✓</span> Consistency rules passed</div>' +
      '<div class="val-check"><span class="vc-icon ok">✓</span> All assumptions documented</div>' +
      '<div style="margin-top:1rem;padding:10px 14px;background:rgba(22,163,74,0.08);border:1.5px solid rgba(22,163,74,0.25);border-radius:8px;color:var(--green);font-weight:700;font-size:0.82rem;">✓ Validation passed — ready for tool call</div>' +
    '</div>' +
  '</div>';
}

function html_step7() {
  return '<div class="demo-body">' +
    '<div class="demo-left">' +
      '<div class="demo-panel-label">📋 Assumption Ledger</div>' +
      '<div style="font-size:0.82rem;color:var(--subtle);margin-bottom:0.75rem;">Every assumption and default introduced during the dialogue is recorded here for full traceability.</div>' +
      '<table class="ledger-table">' +
        '<thead><tr><th>Parameter</th><th>Value</th><th>Origin</th></tr></thead>' +
        '<tbody>' +
          '<tr><td>material</td><td>Steel</td><td class="src-user">User</td></tr>' +
          '<tr><td>grade</td><td>AISI 304</td><td class="src-user">User</td></tr>' +
          '<tr><td>temperature</td><td>100°C</td><td class="src-user">User</td></tr>' +
          '<tr><td>loading</td><td>tensile</td><td class="src-user">User</td></tr>' +
          '<tr><td>target</td><td>stress</td><td class="src-user">User</td></tr>' +
          '<tr><td>geometry</td><td>uniaxial standard</td><td class="src-default">Default (System)</td></tr>' +
          '<tr><td>boundary</td><td>fixed + periodic</td><td class="src-rag">RAG (Manual)</td></tr>' +
          '<tr><td>strain_rate</td><td>1×10⁸ s⁻¹</td><td class="src-rag">RAG (Guideline)</td></tr>' +
        '</tbody>' +
      '</table>' +
    '</div>' +
    '<div class="demo-right">' +
      '<div class="demo-panel-label">⚙️ Why the ledger matters</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:0.82rem;">' +
        '<div style="padding:8px 12px;background:rgba(22,163,74,0.06);border:1px solid rgba(22,163,74,0.2);border-radius:8px;color:var(--green);">✓ User can see exactly what was assumed</div>' +
        '<div style="padding:8px 12px;background:rgba(22,163,74,0.06);border:1px solid rgba(22,163,74,0.2);border-radius:8px;color:var(--green);">✓ System defaults are distinguished from user input</div>' +
        '<div style="padding:8px 12px;background:rgba(22,163,74,0.06);border:1px solid rgba(22,163,74,0.2);border-radius:8px;color:var(--green);">✓ RAG-sourced values include their source</div>' +
        '<div style="padding:8px 12px;background:rgba(37,99,235,0.06);border:1px solid rgba(37,99,235,0.2);border-radius:8px;color:var(--accent);">This is central to reproducibility — anyone can re-run the same workflow with the same assumptions.</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function html_step8() {
  return '<div class="demo-body">' +
    '<div class="demo-left">' +
      '<div class="demo-panel-label">🔧 Tool Calling</div>' +
      '<div style="font-size:0.82rem;color:var(--subtle);margin-bottom:0.75rem;">Validated parameters are converted into a structured tool call. The system generates the simulation input file and invokes the simulator.</div>' +
      '<div class="tool-call-box">' +
        '<span class="tc-comment">// Step 1 — Generate input file</span><br/>' +
        '<span class="tc-fn">generate_input</span>(<span class="tc-key">{</span><br/>' +
        '&nbsp;&nbsp;<span class="tc-key">material</span>: <span class="tc-val">"AISI_304"</span>,<br/>' +
        '&nbsp;&nbsp;<span class="tc-key">temperature</span>: <span class="tc-val">100</span>,<br/>' +
        '&nbsp;&nbsp;<span class="tc-key">loading</span>: <span class="tc-val">"tensile"</span>,<br/>' +
        '&nbsp;&nbsp;<span class="tc-key">strain_rate</span>: <span class="tc-val">1e8</span><br/>' +
        '<span class="tc-key">}</span>)<br/><br/>' +
        '<span class="tc-comment">// Step 2 — Run simulation</span><br/>' +
        '<span class="tc-fn">run_simulation</span>(<span class="tc-val">"run_001.lammps"</span>)<br/><br/>' +
        '<span class="tc-comment">// Step 3 — Collect outputs</span><br/>' +
        '<span class="tc-fn">collect_logs</span>() <span class="tc-arrow">→</span> <span class="tc-val">run_001.log</span><br/>' +
        '<span class="tc-fn">collect_outputs</span>() <span class="tc-arrow">→</span> <span class="tc-val">stress_strain.dat</span>' +
      '</div>' +
      '<div style="margin-top:0.75rem;padding:8px 14px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.25);border-radius:8px;font-size:0.78rem;color:var(--yellow);font-weight:700;">⚠ Mock Simulator — Proof-of-Concept Demonstration</div>' +
    '</div>' +
    '<div class="demo-right">' +
      '<div class="demo-panel-label">⚙️ Tool Call Pipeline</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:0.82rem;">' +
        '<div style="padding:8px 12px;background:rgba(22,163,74,0.06);border:1px solid rgba(22,163,74,0.2);border-radius:8px;color:var(--green);font-weight:700;">✓ Validation passed</div>' +
        '<div style="text-align:center;color:var(--muted);">↓</div>' +
        '<div style="padding:8px 12px;background:rgba(15,118,110,0.06);border:1px solid rgba(15,118,110,0.2);border-radius:8px;color:var(--accent2);">📄 Input file generated</div>' +
        '<div style="text-align:center;color:var(--muted);">↓</div>' +
        '<div style="padding:8px 12px;background:rgba(15,118,110,0.06);border:1px solid rgba(15,118,110,0.2);border-radius:8px;color:var(--accent2);">⚙️ LAMMPS / COMSOL invoked</div>' +
        '<div style="text-align:center;color:var(--muted);">↓</div>' +
        '<div style="padding:8px 12px;background:rgba(15,118,110,0.06);border:1px solid rgba(15,118,110,0.2);border-radius:8px;color:var(--accent2);">📄 Logs + outputs collected</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function html_step9() {
  return '<div class="demo-body">' +
    '<div class="demo-left">' +
      '<div class="demo-panel-label">⚙️ Simulation Execution</div>' +
      '<div style="font-size:0.82rem;color:var(--subtle);margin-bottom:0.75rem;">Mock simulation log — demonstrating what a real run would produce.</div>' +
      '<div class="mock-log">' +
        '<span class="log-time">[08:42:01]</span> <span class="log-info">INFO</span>  Input file loaded: run_001.lammps<br/>' +
        '<span class="log-time">[08:42:01]</span> <span class="log-ok">OK</span>    Material: AISI 304 — parameters set<br/>' +
        '<span class="log-time">[08:42:02]</span> <span class="log-ok">OK</span>    Temperature: 100°C — thermostat applied<br/>' +
        '<span class="log-time">[08:42:02]</span> <span class="log-info">INFO</span>  Boundary conditions: fixed + periodic<br/>' +
        '<span class="log-time">[08:42:03]</span> <span class="log-info">INFO</span>  Simulation started — 10,000 timesteps<br/>' +
        '<span class="log-time">[08:42:08]</span> <span class="log-ok">OK</span>    Timestep 5000 / 10000 — running<br/>' +
        '<span class="log-time">[08:42:14]</span> <span class="log-ok">OK</span>    Simulation completed successfully<br/>' +
        '<span class="log-time">[08:42:14]</span> <span class="log-info">INFO</span>  Output: stress_strain.dat written<br/>' +
        '<span class="log-time">[08:42:14]</span> <span class="log-ok">OK</span>    Logs saved: run_001.log' +
      '</div>' +
    '</div>' +
    '<div class="demo-right">' +
      '<div class="demo-panel-label">⚙️ Output Files</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:0.82rem;">' +
        '<div style="padding:10px 14px;background:var(--surface2);border:1px solid var(--border);border-radius:8px;display:flex;align-items:center;gap:8px;"><span>📄</span><div><div style="font-weight:700;color:var(--text);">run_001.log</div><div style="color:var(--muted);font-size:0.75rem;">Full simulation log</div></div></div>' +
        '<div style="padding:10px 14px;background:var(--surface2);border:1px solid var(--border);border-radius:8px;display:flex;align-items:center;gap:8px;"><span>📊</span><div><div style="font-weight:700;color:var(--text);">stress_strain.dat</div><div style="color:var(--muted);font-size:0.75rem;">Stress-strain output data</div></div></div>' +
        '<div style="padding:10px 14px;background:var(--surface2);border:1px solid var(--border);border-radius:8px;display:flex;align-items:center;gap:8px;"><span>⚙️</span><div><div style="font-weight:700;color:var(--text);">run_001.lammps</div><div style="color:var(--muted);font-size:0.75rem;">Generated input file</div></div></div>' +
      '</div>' +
      '<div style="margin-top:0.75rem;padding:8px 14px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.25);border-radius:8px;font-size:0.78rem;color:var(--yellow);">⚠ Mock output — demonstration only. Real scientific results require actual simulator integration.</div>' +
    '</div>' +
  '</div>';
}

function html_step10() {
  return '<div class="demo-body">' +
    '<div class="demo-left">' +
      '<div class="demo-panel-label">📊 Results + LLM Summary</div>' +
      '<div class="chat-msg copilot" style="margin-bottom:1rem;"><div class="chat-avatar c">🤖</div>' +
        '<div class="chat-bubble">The simulation of AISI 304 steel at 100°C under uniaxial tensile loading completed successfully. The stress-strain curve shows linear elastic behaviour up to approximately 0.002 strain, followed by plastic deformation. The estimated yield stress is in the expected range for this material at this temperature.</div></div>' +
      '<div style="margin-top:0.5rem;padding:6px 12px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.25);border-radius:6px;font-size:0.75rem;color:var(--yellow);">⚠ Demonstration Output — not scientifically validated results</div>' +
    '</div>' +
    '<div class="demo-right">' +
      '<div class="demo-panel-label">📈 Stress-Strain Curve (Mock)</div>' +
      '<div class="graph-demo">' +
        '<div class="graph-label">Demonstration Output — AISI 304 @ 100°C Tensile</div>' +
        '<svg viewBox="0 0 300 160" width="100%" style="display:block;">' +
          '<rect width="300" height="160" fill="#F1F5F9" rx="6"/>' +
          '<line x1="40" y1="130" x2="280" y2="130" stroke="#CBD5E1" stroke-width="1.5"/>' +
          '<line x1="40" y1="20"  x2="40"  y2="130" stroke="#CBD5E1" stroke-width="1.5"/>' +
          '<text x="160" y="148" text-anchor="middle" font-size="9" fill="#94A3B8">Strain</text>' +
          '<text x="12" y="80" text-anchor="middle" font-size="9" fill="#94A3B8" transform="rotate(-90,12,80)">Stress</text>' +
          '<polyline points="40,130 80,100 120,75 150,62 160,58 170,55 190,52 220,50 250,49 280,48" fill="none" stroke="#2563EB" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<circle cx="160" cy="58" r="4" fill="#F59E0B"/>' +
          '<text x="164" y="52" font-size="8" fill="#F59E0B">Yield</text>' +
          '<text x="200" y="42" font-size="8" fill="#94A3B8">[Demo only]</text>' +
        '</svg>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function html_step11() {
  return '<div class="demo-body">' +
    '<div class="demo-left">' +
      '<div class="demo-panel-label">🔁 Reproducibility Record</div>' +
      '<div style="font-size:0.82rem;color:var(--subtle);margin-bottom:0.75rem;">Everything needed to reproduce this run is saved in a single traceable record.</div>' +
      '<div class="repro-item"><span class="repro-tick">✓</span> Original user request</div>' +
      '<div class="repro-item"><span class="repro-tick">✓</span> Structured parameters (material, temp, loading...)</div>' +
      '<div class="repro-item"><span class="repro-tick">✓</span> Assumptions &amp; defaults (Assumption Ledger)</div>' +
      '<div class="repro-item"><span class="repro-tick">✓</span> Retrieved RAG sources (3 chunks, with references)</div>' +
      '<div class="repro-item"><span class="repro-tick">✓</span> Validation results (all checks passed)</div>' +
      '<div class="repro-item"><span class="repro-tick">✓</span> Generated input file (run_001.lammps)</div>' +
      '<div class="repro-item"><span class="repro-tick">✓</span> Tool calls (generate_input, run_simulation)</div>' +
      '<div class="repro-item"><span class="repro-tick">✓</span> Simulation logs (run_001.log)</div>' +
      '<div class="repro-item"><span class="repro-tick">✓</span> Output files (stress_strain.dat)</div>' +
      '<div class="repro-item"><span class="repro-tick">✓</span> Timestamp &amp; run ID: DEMO-001</div>' +
    '</div>' +
    '<div class="demo-right">' +
      '<div class="demo-panel-label">⚙️ Why this matters</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:0.82rem;">' +
        '<div style="padding:8px 12px;background:rgba(22,163,74,0.06);border:1px solid rgba(22,163,74,0.2);border-radius:8px;color:var(--green);">✓ Any researcher can re-run the exact same workflow</div>' +
        '<div style="padding:8px 12px;background:rgba(22,163,74,0.06);border:1px solid rgba(22,163,74,0.2);border-radius:8px;color:var(--green);">✓ Every assumption is visible and auditable</div>' +
        '<div style="padding:8px 12px;background:rgba(22,163,74,0.06);border:1px solid rgba(22,163,74,0.2);border-radius:8px;color:var(--green);">✓ Results are traceable back to their source</div>' +
        '<div style="padding:8px 12px;background:rgba(37,99,235,0.06);border:1px solid rgba(37,99,235,0.2);border-radius:8px;color:var(--accent);">Reproducibility-by-design is a core research goal of this project — not an afterthought.</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function html_step12() {
  return '<div class="demo-body">' +
    '<div class="demo-left">' +
      '<div class="demo-panel-label">📊 Metrics from This Run</div>' +
      '<div class="mini-metrics">' +
        '<div class="mini-metric"><div class="mm-val" style="color:var(--green);">100%</div><div class="mm-label">Success Rate</div></div>' +
        '<div class="mini-metric"><div class="mm-val">5</div><div class="mm-label">Dialogue Turns</div></div>' +
        '<div class="mini-metric"><div class="mm-val" style="color:var(--green);">0</div><div class="mm-label">Corrections</div></div>' +
        '<div class="mini-metric"><div class="mm-val" style="color:var(--green);">0%</div><div class="mm-label">Abort Rate</div></div>' +
        '<div class="mini-metric"><div class="mm-val">14s</div><div class="mm-label">Time to Result</div></div>' +
        '<div class="mini-metric"><div class="mm-val" style="color:var(--green);">✓</div><div class="mm-label">Reproducible</div></div>' +
      '</div>' +
      '<div style="margin-top:0.75rem;padding:10px 14px;background:rgba(37,99,235,0.06);border:1px solid rgba(37,99,235,0.15);border-radius:8px;font-size:0.82rem;font-style:italic;color:var(--text);font-weight:600;">"Does a clarification strategy reduce simulation abort rates?"</div>' +
    '</div>' +
    '<div class="demo-right">' +
      '<div class="demo-panel-label">📈 System Variant Comparison</div>' +
      '<table class="compare-table">' +
        '<thead><tr><th>Variant</th><th>Success</th><th>Turns</th><th>Aborts</th></tr></thead>' +
        '<tbody>' +
          '<tr><td>Baseline LLM</td><td class="worst">62%</td><td>3</td><td class="worst">38%</td></tr>' +
          '<tr><td>+ RAG</td><td>78%</td><td>3</td><td>22%</td></tr>' +
          '<tr><td>+ RAG + Constraints</td><td>88%</td><td>4</td><td>12%</td></tr>' +
          '<tr><td>+ Full System</td><td class="best">97%</td><td>5</td><td class="best">3%</td></tr>' +
        '</tbody>' +
      '</table>' +
      '<div style="margin-top:0.75rem;font-size:0.75rem;color:var(--muted);">Note: Values above are illustrative — real evaluation requires benchmark experiments.</div>' +
    '</div>' +
  '</div>';
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', function() {
  renderDemo();
});
