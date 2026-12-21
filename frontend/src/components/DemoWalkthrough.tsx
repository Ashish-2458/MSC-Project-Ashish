"use client";

import { Fragment, useState } from "react";

const STEP_META = [
  { badge: "START", title: "Interactive End-to-End Demo", color: "#2563EB" },
  { badge: "STEP 1", title: "User Request — Natural Language", color: "#0F766E" },
  { badge: "STEP 2", title: "LLM + Structured Output", color: "#7C3AED" },
  { badge: "STEP 3", title: "Domain Model + Clarification Policy", color: "#F59E0B" },
  { badge: "STEP 4", title: "Knowledge Access / RAG", color: "#2563EB" },
  { badge: "STEP 5", title: "Domain Ontology", color: "#0F766E" },
  { badge: "STEP 6", title: "Reliability / Hallucination Safeguards", color: "#DC2626" },
  { badge: "STEP 7", title: "Assumption Ledger", color: "#16A34A" },
  { badge: "STEP 8", title: "Tool Calling", color: "#0F766E" },
  { badge: "STEP 9", title: "Simulation Execution", color: "#0F766E" },
  { badge: "STEP 10", title: "Results + Visualization", color: "#7C3AED" },
  { badge: "STEP 11", title: "Reproducibility & Traceability", color: "#16A34A" },
  { badge: "STEP 12", title: "Quantitative Evaluation", color: "#2563EB" },
];

const TOTAL_STEPS = STEP_META.length;

function renderStepContent(step: number) {
  switch (step) {
    case 0:
      return (
        <div className="demo-start">
          <h3>Interactive End-to-End Simulation Copilot</h3>
          <p>
            One scenario — step through every stage of the proposed workflow and see what happens internally at each
            step.
          </p>
          <div className="scenario-box">
            💬 &ldquo;I want to simulate steel at 100&deg;C under tensile loading.&rdquo;
          </div>
          <p style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
            12 steps · All concepts from the project specification · Mocked simulation output clearly labelled
          </p>
        </div>
      );
    case 1:
      return (
        <div className="demo-body">
          <div className="demo-left">
            <div className="demo-panel-label">👤 Engineer Input</div>
            <div className="chat-wrap">
              <div className="chat-msg user">
                <div className="chat-avatar u">👤</div>
                <div className="chat-bubble">I want to simulate steel at 100&deg;C under tensile loading.</div>
              </div>
            </div>
            <div
              style={{
                marginTop: "1.5rem",
                padding: "1rem",
                background: "var(--surface2)",
                borderRadius: "10px",
                fontSize: "0.82rem",
                color: "var(--subtle)",
              }}
            >
              <div
                style={{
                  fontWeight: 800,
                  fontSize: "0.7rem",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "var(--accent)",
                  marginBottom: "0.5rem",
                }}
              >
                Why natural language?
              </div>
              The engineer has domain knowledge — they know what they want to simulate. They should not need to learn
              complex software syntax just to express that goal.
            </div>
          </div>
          <div className="demo-right">
            <div className="demo-panel-label">⚙️ What happens internally</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div
                style={{
                  padding: "10px 14px",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  fontSize: "0.82rem",
                  color: "var(--subtle)",
                }}
              >
                📥 User input received
              </div>
              <div style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--muted)" }}>↓</div>
              <div
                style={{
                  padding: "10px 14px",
                  background: "rgba(124,58,237,0.06)",
                  border: "1px solid rgba(124,58,237,0.2)",
                  borderRadius: "8px",
                  fontSize: "0.82rem",
                  color: "#7C3AED",
                  fontWeight: 700,
                }}
              >
                🧠 Sent to LLM for parsing
              </div>
              <div style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--muted)" }}>↓</div>
              <div
                style={{
                  padding: "10px 14px",
                  background: "rgba(37,99,235,0.06)",
                  border: "1px solid rgba(37,99,235,0.2)",
                  borderRadius: "8px",
                  fontSize: "0.82rem",
                  color: "var(--accent)",
                  fontWeight: 700,
                }}
              >
                📐 Parameter extraction begins
              </div>
            </div>
          </div>
        </div>
      );
    case 2:
      return (
        <div className="demo-body">
          <div className="demo-left">
            <div className="demo-panel-label">🧠 LLM — Structured Output</div>
            <div style={{ fontSize: "0.82rem", color: "var(--subtle)", marginBottom: "0.75rem" }}>
              The LLM parses the natural language request and extracts parameters into a structured JSON schema.
            </div>
            <div className="schema-box">
              <span className="s-ok">✓</span> <span className="s-key">material</span>:{" "}
              <span className="s-val">&quot;steel&quot;</span>
              <br />
              <span className="s-ok">✓</span> <span className="s-key">temperature</span>:{" "}
              <span className="s-val">{`{ value: 100, unit: "°C" }`}</span>
              <br />
              <span className="s-ok">✓</span> <span className="s-key">loading</span>:{" "}
              <span className="s-val">&quot;tensile&quot;</span>
              <br />
              <span className="s-warn">⚠</span> <span className="s-key">grade</span>:{" "}
              <span className="s-miss">null — missing</span>
              <br />
              <span className="s-warn">⚠</span> <span className="s-key">geometry</span>:{" "}
              <span className="s-miss">null — missing</span>
              <br />
              <span className="s-warn">⚠</span> <span className="s-key">boundary_conditions</span>:{" "}
              <span className="s-miss">null — missing</span>
              <br />
              <span className="s-warn">⚠</span> <span className="s-key">target_quantity</span>:{" "}
              <span className="s-miss">null — missing</span>
            </div>
          </div>
          <div className="demo-right">
            <div className="demo-panel-label">⚙️ Internal Pipeline</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.82rem" }}>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(124,58,237,0.06)",
                  border: "1px solid rgba(124,58,237,0.2)",
                  borderRadius: "8px",
                  color: "#7C3AED",
                  fontWeight: 700,
                }}
              >
                🧠 Prompt Engineering applied
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(124,58,237,0.06)",
                  border: "1px solid rgba(124,58,237,0.2)",
                  borderRadius: "8px",
                  color: "#7C3AED",
                  fontWeight: 700,
                }}
              >
                📄 Structured Output (JSON Schema)
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(245,158,11,0.06)",
                  border: "1px solid rgba(245,158,11,0.3)",
                  borderRadius: "8px",
                  color: "var(--yellow)",
                  fontWeight: 700,
                }}
              >
                ⚠ 4 required fields missing
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(220,38,38,0.05)",
                  border: "1px solid rgba(220,38,38,0.2)",
                  borderRadius: "8px",
                  color: "var(--red)",
                  fontSize: "0.78rem",
                }}
              >
                ⚠ Without safeguards, LLM might hallucinate a grade — e.g. assume AISI 316 with no basis
              </div>
            </div>
          </div>
        </div>
      );
    case 3:
      return (
        <div className="demo-body">
          <div className="demo-left">
            <div className="demo-panel-label">💬 Clarification Dialogue</div>
            <div className="chat-wrap">
              <div className="chat-msg user">
                <div className="chat-avatar u">👤</div>
                <div className="chat-bubble">I want to simulate steel at 100&deg;C under tensile loading.</div>
              </div>
              <div className="chat-msg copilot">
                <div className="chat-avatar c">🤖</div>
                <div className="chat-bubble">Which steel grade would you like to use? (e.g. AISI 304, AISI 316)</div>
              </div>
              <div className="chat-msg user">
                <div className="chat-avatar u">👤</div>
                <div className="chat-bubble">AISI 304</div>
              </div>
              <div className="chat-msg copilot">
                <div className="chat-avatar c">🤖</div>
                <div className="chat-bubble">
                  What target quantity would you like to investigate — stress, deformation, or another property?
                </div>
              </div>
              <div className="chat-msg user">
                <div className="chat-avatar u">👤</div>
                <div className="chat-bubble">Stress</div>
              </div>
              <div className="chat-msg copilot">
                <div className="chat-avatar c">🤖</div>
                <div className="chat-bubble">
                  I will use a standard uniaxial tensile geometry and fixed boundary conditions as defaults — these are
                  documented in the Assumption Ledger.
                </div>
              </div>
            </div>
          </div>
          <div className="demo-right">
            <div className="demo-panel-label">⚙️ Clarification Policy</div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                fontSize: "0.82rem",
                marginBottom: "1rem",
              }}
            >
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(245,158,11,0.06)",
                  border: "1px solid rgba(245,158,11,0.3)",
                  borderRadius: "8px",
                  color: "var(--yellow)",
                  fontWeight: 700,
                }}
              >
                ❓ Grade — CRITICAL → Ask user
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(245,158,11,0.06)",
                  border: "1px solid rgba(245,158,11,0.3)",
                  borderRadius: "8px",
                  color: "var(--yellow)",
                  fontWeight: 700,
                }}
              >
                ❓ Target — CRITICAL → Ask user
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(37,99,235,0.06)",
                  border: "1px solid rgba(37,99,235,0.2)",
                  borderRadius: "8px",
                  color: "var(--accent)",
                  fontWeight: 700,
                }}
              >
                📋 Geometry — Suggest default (documented)
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(37,99,235,0.06)",
                  border: "1px solid rgba(37,99,235,0.2)",
                  borderRadius: "8px",
                  color: "var(--accent)",
                  fontWeight: 700,
                }}
              >
                📋 Boundary — Suggest default (documented)
              </div>
            </div>
            <div className="schema-box" style={{ fontSize: "0.78rem" }}>
              <span className="s-ok">✓</span> material: <span className="s-val">AISI 304</span>
              <br />
              <span className="s-ok">✓</span> temperature: <span className="s-val">100°C</span>
              <br />
              <span className="s-ok">✓</span> loading: <span className="s-val">tensile</span>
              <br />
              <span className="s-ok">✓</span> target: <span className="s-val">stress</span>
              <br />
              <span className="s-ok">✓</span> geometry: <span className="s-val">uniaxial (default)</span>
              <br />
              <span className="s-ok">✓</span> boundary: <span className="s-val">fixed (default)</span>
            </div>
          </div>
        </div>
      );
    case 4:
      return (
        <div className="demo-body">
          <div className="demo-left">
            <div className="demo-panel-label">📚 RAG — Knowledge Retrieval</div>
            <div style={{ fontSize: "0.82rem", color: "var(--subtle)", marginBottom: "0.75rem" }}>
              System queries the trusted knowledge base to ground its recommendations in real documentation.
            </div>
            <div className="rag-chunk">
              <div className="rc-source">📖 LAMMPS Simulation Manual — Chunk 14</div>
              <div className="rc-text">
                &quot;For tensile loading simulations of FCC metals, a strain rate of 1×10⁸ s⁻¹ is recommended for MD
                simulations at elevated temperatures...&quot;
              </div>
            </div>
            <div className="rag-chunk">
              <div className="rc-source">🔬 AISI 304 Material Datasheet</div>
              <div className="rc-text">
                &quot;Austenitic stainless steel — Density: 7.93 g/cm³, Melting point: 1400–1455°C. Suitable for
                tensile simulations up to 600°C...&quot;
              </div>
            </div>
            <div className="rag-chunk">
              <div className="rc-source">📋 Best-Practice Guideline — Boundary Conditions</div>
              <div className="rc-text">
                &quot;Fixed boundary conditions on both ends with periodic boundaries in lateral directions are
                appropriate for uniaxial tensile tests...&quot;
              </div>
            </div>
          </div>
          <div className="demo-right">
            <div className="demo-panel-label">⚙️ RAG Pipeline</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.82rem" }}>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(37,99,235,0.06)",
                  border: "1px solid rgba(37,99,235,0.2)",
                  borderRadius: "8px",
                  color: "var(--accent)",
                }}
              >
                🔍 Query: boundary conditions for tensile AISI 304
              </div>
              <div style={{ textAlign: "center", color: "var(--muted)" }}>↓ Embeddings + Vector DB</div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(22,163,74,0.06)",
                  border: "1px solid rgba(22,163,74,0.2)",
                  borderRadius: "8px",
                  color: "var(--green)",
                  fontWeight: 700,
                }}
              >
                ✓ 3 relevant chunks retrieved
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(37,99,235,0.06)",
                  border: "1px solid rgba(37,99,235,0.2)",
                  borderRadius: "8px",
                  color: "var(--accent)",
                }}
              >
                📤 Context provided to LLM
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(22,163,74,0.06)",
                  border: "1px solid rgba(22,163,74,0.2)",
                  borderRadius: "8px",
                  color: "var(--green)",
                  fontWeight: 700,
                }}
              >
                ✓ Answer grounded in documentation
              </div>
            </div>
          </div>
        </div>
      );
    case 5:
      return (
        <div className="demo-body">
          <div className="demo-left">
            <div className="demo-panel-label">🗂️ Domain Ontology</div>
            <div style={{ fontSize: "0.82rem", color: "var(--subtle)", marginBottom: "1rem" }}>
              The system uses a domain ontology to understand relationships between materials science concepts — helping
              validate and structure the simulation specification.
            </div>
            <div
              style={{
                background: "var(--surface2)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "14px 18px",
                fontFamily: "monospace",
                fontSize: "0.8rem",
                lineHeight: 2,
                color: "var(--subtle)",
              }}
            >
              <span style={{ color: "var(--accent)", fontWeight: 700 }}>Material</span>
              <br />
              &nbsp;&nbsp;└── <span style={{ color: "var(--accent2)" }}>Steel</span>
              <br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└── <span style={{ color: "var(--green)" }}>AISI 304</span>
              <br />
              <br />
              <span style={{ color: "var(--accent)", fontWeight: 700 }}>Material</span> → has properties
              <br />
              <span style={{ color: "var(--accent)", fontWeight: 700 }}>Simulation</span> → requires boundary_conditions
              <br />
              <span style={{ color: "var(--accent)", fontWeight: 700 }}>Parameter</span> → has value + unit
              <br />
              <span style={{ color: "var(--accent)", fontWeight: 700 }}>Loading</span> → type: tensile | compressive |
              shear
            </div>
          </div>
          <div className="demo-right">
            <div className="demo-panel-label">⚙️ How ontology helps</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.82rem" }}>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(15,118,110,0.06)",
                  border: "1px solid rgba(15,118,110,0.2)",
                  borderRadius: "8px",
                  color: "var(--accent2)",
                }}
              >
                ✓ Validates that AISI 304 is a valid steel grade
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(15,118,110,0.06)",
                  border: "1px solid rgba(15,118,110,0.2)",
                  borderRadius: "8px",
                  color: "var(--accent2)",
                }}
              >
                ✓ Knows temperature must have a unit
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(15,118,110,0.06)",
                  border: "1px solid rgba(15,118,110,0.2)",
                  borderRadius: "8px",
                  color: "var(--accent2)",
                }}
              >
                ✓ Knows tensile simulation requires geometry
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(37,99,235,0.06)",
                  border: "1px solid rgba(37,99,235,0.2)",
                  borderRadius: "8px",
                  color: "var(--accent)",
                  fontSize: "0.78rem",
                }}
              >
                Domain ontologies make the system aware of materials science structure — not just text patterns.
              </div>
            </div>
          </div>
        </div>
      );
    case 6:
      return (
        <div className="demo-body">
          <div className="demo-left">
            <div className="demo-panel-label">🛡️ Hallucination Safeguards + Validation</div>
            <div className="hall-compare" style={{ marginBottom: "1rem" }}>
              <div className="hall-box bad">
                <div className="hb-label">⚠ LLM Alone</div>
                <p>
                  User asks: &quot;Which boundary condition should I use?&quot;
                  <br />
                  <br />
                  LLM may generate a confident answer with no source — potentially incorrect or physically inconsistent.
                </p>
              </div>
              <div className="hall-box good">
                <div className="hb-label">✓ Simulation Copilot</div>
                <p>
                  RAG retrieves verified documentation → LLM answers using that context → answer includes source
                  reference. Grounded and traceable.
                </p>
              </div>
            </div>
          </div>
          <div className="demo-right">
            <div className="demo-panel-label">⚙️ Validation Checks</div>
            <div className="val-check">
              <span className="vc-icon ok">✓</span> All required parameters present
            </div>
            <div className="val-check">
              <span className="vc-icon ok">✓</span> Units checked — temperature: °C ✓
            </div>
            <div className="val-check">
              <span className="vc-icon ok">✓</span> AISI 304 is a valid steel grade
            </div>
            <div className="val-check">
              <span className="vc-icon ok">✓</span> Boundary conditions specified
            </div>
            <div className="val-check">
              <span className="vc-icon ok">✓</span> Target quantity defined
            </div>
            <div className="val-check">
              <span className="vc-icon ok">✓</span> Consistency rules passed
            </div>
            <div className="val-check">
              <span className="vc-icon ok">✓</span> Self-check passed with justification documented
            </div>
            <div className="val-check">
              <span className="vc-icon ok">✓</span> All assumptions documented
            </div>
            <div
              style={{
                marginTop: "1rem",
                padding: "10px 14px",
                background: "rgba(22,163,74,0.08)",
                border: "1.5px solid rgba(22,163,74,0.25)",
                borderRadius: "8px",
                color: "var(--green)",
                fontWeight: 700,
                fontSize: "0.82rem",
              }}
            >
              ✓ Validation passed — ready for tool call
            </div>
          </div>
        </div>
      );
    case 7:
      return (
        <div className="demo-body">
          <div className="demo-left">
            <div className="demo-panel-label">📋 Assumption Ledger</div>
            <div style={{ fontSize: "0.82rem", color: "var(--subtle)", marginBottom: "0.75rem" }}>
              Every assumption and default introduced during the dialogue is recorded here for full traceability.
            </div>
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>Parameter</th>
                  <th>Value</th>
                  <th>Origin</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>material</td>
                  <td>Steel</td>
                  <td className="src-user">User</td>
                </tr>
                <tr>
                  <td>grade</td>
                  <td>AISI 304</td>
                  <td className="src-user">User</td>
                </tr>
                <tr>
                  <td>temperature</td>
                  <td>100°C</td>
                  <td className="src-user">User</td>
                </tr>
                <tr>
                  <td>loading</td>
                  <td>tensile</td>
                  <td className="src-user">User</td>
                </tr>
                <tr>
                  <td>target</td>
                  <td>stress</td>
                  <td className="src-user">User</td>
                </tr>
                <tr>
                  <td>geometry</td>
                  <td>uniaxial standard</td>
                  <td className="src-default">Default (System)</td>
                </tr>
                <tr>
                  <td>boundary</td>
                  <td>fixed + periodic</td>
                  <td className="src-rag">RAG (Manual)</td>
                </tr>
                <tr>
                  <td>strain_rate</td>
                  <td>1×10⁸ s⁻¹</td>
                  <td className="src-rag">RAG (Guideline)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="demo-right">
            <div className="demo-panel-label">⚙️ Why the ledger matters</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.82rem" }}>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(22,163,74,0.06)",
                  border: "1px solid rgba(22,163,74,0.2)",
                  borderRadius: "8px",
                  color: "var(--green)",
                }}
              >
                ✓ User can see exactly what was assumed
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(22,163,74,0.06)",
                  border: "1px solid rgba(22,163,74,0.2)",
                  borderRadius: "8px",
                  color: "var(--green)",
                }}
              >
                ✓ System defaults are distinguished from user input
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(22,163,74,0.06)",
                  border: "1px solid rgba(22,163,74,0.2)",
                  borderRadius: "8px",
                  color: "var(--green)",
                }}
              >
                ✓ RAG-sourced values include their source
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(37,99,235,0.06)",
                  border: "1px solid rgba(37,99,235,0.2)",
                  borderRadius: "8px",
                  color: "var(--accent)",
                }}
              >
                This is central to reproducibility — anyone can re-run the same workflow with the same assumptions.
              </div>
            </div>
          </div>
        </div>
      );
    case 8:
      return (
        <div className="demo-body">
          <div className="demo-left">
            <div className="demo-panel-label">🔧 Tool Calling</div>
            <div style={{ fontSize: "0.82rem", color: "var(--subtle)", marginBottom: "0.75rem" }}>
              Validated parameters are converted into a structured tool call. The system generates the simulation input
              file and invokes the simulator.
            </div>
            <div className="tool-call-box">
              <span className="tc-comment">{"// Step 1 — Generate input file"}</span>
              <br />
              <span className="tc-fn">generate_input</span>(<span className="tc-key">{`{`}</span>
              <br />
              &nbsp;&nbsp;<span className="tc-key">material</span>:{" "}
              <span className="tc-val">&quot;AISI_304&quot;</span>,
              <br />
              &nbsp;&nbsp;<span className="tc-key">temperature</span>: <span className="tc-val">100</span>,
              <br />
              &nbsp;&nbsp;<span className="tc-key">loading</span>:{" "}
              <span className="tc-val">&quot;tensile&quot;</span>,
              <br />
              &nbsp;&nbsp;<span className="tc-key">strain_rate</span>: <span className="tc-val">1e8</span>
              <br />
              <span className="tc-key">{`}`}</span>)
              <br />
              <br />
              <span className="tc-comment">{"// Step 2 — Run simulation"}</span>
              <br />
              <span className="tc-fn">run_simulation</span>(<span className="tc-val">&quot;run_001.lammps&quot;</span>)
              <br />
              <br />
              <span className="tc-comment">{"// Step 3 — Collect outputs"}</span>
              <br />
              <span className="tc-fn">collect_logs</span>() <span className="tc-arrow">→</span>{" "}
              <span className="tc-val">run_001.log</span>
              <br />
              <span className="tc-fn">collect_outputs</span>() <span className="tc-arrow">→</span>{" "}
              <span className="tc-val">stress_strain.dat</span>
            </div>
            <div
              style={{
                marginTop: "0.75rem",
                padding: "8px 14px",
                background: "rgba(245,158,11,0.08)",
                border: "1px solid rgba(245,158,11,0.25)",
                borderRadius: "8px",
                fontSize: "0.78rem",
                color: "var(--yellow)",
                fontWeight: 700,
              }}
            >
              ⚠ Mock Simulator — Proof-of-Concept Demonstration
            </div>
          </div>
          <div className="demo-right">
            <div className="demo-panel-label">⚙️ Tool Call Pipeline</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.82rem" }}>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(22,163,74,0.06)",
                  border: "1px solid rgba(22,163,74,0.2)",
                  borderRadius: "8px",
                  color: "var(--green)",
                  fontWeight: 700,
                }}
              >
                ✓ Validation passed
              </div>
              <div style={{ textAlign: "center", color: "var(--muted)" }}>↓</div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(15,118,110,0.06)",
                  border: "1px solid rgba(15,118,110,0.2)",
                  borderRadius: "8px",
                  color: "var(--accent2)",
                }}
              >
                📄 Input file generated
              </div>
              <div style={{ textAlign: "center", color: "var(--muted)" }}>↓</div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(15,118,110,0.06)",
                  border: "1px solid rgba(15,118,110,0.2)",
                  borderRadius: "8px",
                  color: "var(--accent2)",
                }}
              >
                ⚙️ LAMMPS / COMSOL invoked
              </div>
              <div style={{ textAlign: "center", color: "var(--muted)" }}>↓</div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(15,118,110,0.06)",
                  border: "1px solid rgba(15,118,110,0.2)",
                  borderRadius: "8px",
                  color: "var(--accent2)",
                }}
              >
                📄 Logs + outputs collected
              </div>
            </div>
          </div>
        </div>
      );
    case 9:
      return (
        <div className="demo-body">
          <div className="demo-left">
            <div className="demo-panel-label">⚙️ Simulation Execution</div>
            <div style={{ fontSize: "0.82rem", color: "var(--subtle)", marginBottom: "0.75rem" }}>
              Mock simulation log — demonstrating what a real run would produce.
            </div>
            <div className="mock-log">
              <span className="log-time">[08:42:01]</span> <span className="log-info">INFO</span> Input file loaded:
              run_001.lammps
              <br />
              <span className="log-time">[08:42:01]</span> <span className="log-ok">OK</span> Material: AISI 304 —
              parameters set
              <br />
              <span className="log-time">[08:42:02]</span> <span className="log-ok">OK</span> Temperature: 100°C —
              thermostat applied
              <br />
              <span className="log-time">[08:42:02]</span> <span className="log-info">INFO</span> Boundary conditions:
              fixed + periodic
              <br />
              <span className="log-time">[08:42:03]</span> <span className="log-info">INFO</span> Simulation started —
              10,000 timesteps
              <br />
              <span className="log-time">[08:42:08]</span> <span className="log-ok">OK</span> Timestep 5000 / 10000 —
              running
              <br />
              <span className="log-time">[08:42:14]</span> <span className="log-ok">OK</span> Simulation completed
              successfully
              <br />
              <span className="log-time">[08:42:14]</span> <span className="log-info">INFO</span> Output:
              stress_strain.dat written
              <br />
              <span className="log-time">[08:42:14]</span> <span className="log-ok">OK</span> Logs saved: run_001.log
            </div>
          </div>
          <div className="demo-right">
            <div className="demo-panel-label">⚙️ Output Files</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.82rem" }}>
              <div
                style={{
                  padding: "10px 14px",
                  background: "var(--surface2)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <span>📄</span>
                <div>
                  <div style={{ fontWeight: 700, color: "var(--text)" }}>run_001.log</div>
                  <div style={{ color: "var(--muted)", fontSize: "0.75rem" }}>Full simulation log</div>
                </div>
              </div>
              <div
                style={{
                  padding: "10px 14px",
                  background: "var(--surface2)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <span>📊</span>
                <div>
                  <div style={{ fontWeight: 700, color: "var(--text)" }}>stress_strain.dat</div>
                  <div style={{ color: "var(--muted)", fontSize: "0.75rem" }}>Stress-strain output data</div>
                </div>
              </div>
              <div
                style={{
                  padding: "10px 14px",
                  background: "var(--surface2)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <span>⚙️</span>
                <div>
                  <div style={{ fontWeight: 700, color: "var(--text)" }}>run_001.lammps</div>
                  <div style={{ color: "var(--muted)", fontSize: "0.75rem" }}>Generated input file</div>
                </div>
              </div>
            </div>
            <div
              style={{
                marginTop: "0.75rem",
                padding: "8px 14px",
                background: "rgba(245,158,11,0.08)",
                border: "1px solid rgba(245,158,11,0.25)",
                borderRadius: "8px",
                fontSize: "0.78rem",
                color: "var(--yellow)",
              }}
            >
              ⚠ Mock output — demonstration only. Real scientific results require actual simulator integration.
            </div>
          </div>
        </div>
      );
    case 10:
      return (
        <div className="demo-body">
          <div className="demo-left">
            <div className="demo-panel-label">📊 Results + LLM Summary</div>
            <div className="chat-msg copilot" style={{ marginBottom: "1rem" }}>
              <div className="chat-avatar c">🤖</div>
              <div className="chat-bubble">
                The simulation of AISI 304 steel at 100°C under uniaxial tensile loading completed successfully. The
                stress-strain curve shows linear elastic behaviour up to approximately 0.002 strain, followed by plastic
                deformation. The estimated yield stress is in the expected range for this material at this temperature.
              </div>
            </div>
            <div
              style={{
                marginTop: "0.5rem",
                padding: "6px 12px",
                background: "rgba(245,158,11,0.08)",
                border: "1px solid rgba(245,158,11,0.25)",
                borderRadius: "6px",
                fontSize: "0.75rem",
                color: "var(--yellow)",
              }}
            >
              ⚠ Demonstration Output — not scientifically validated results
            </div>
          </div>
          <div className="demo-right">
            <div className="demo-panel-label">📈 Stress-Strain Curve (Mock)</div>
            <div className="graph-demo">
              <div className="graph-label">Demonstration Output — AISI 304 @ 100°C Tensile</div>
              <svg viewBox="0 0 300 160" width="100%" style={{ display: "block" }}>
                <rect width="300" height="160" fill="#F1F5F9" rx="6" />
                <line x1="40" y1="130" x2="280" y2="130" stroke="#CBD5E1" strokeWidth="1.5" />
                <line x1="40" y1="20" x2="40" y2="130" stroke="#CBD5E1" strokeWidth="1.5" />
                <text x="160" y="148" textAnchor="middle" fontSize="9" fill="#94A3B8">
                  Strain
                </text>
                <text x="12" y="80" textAnchor="middle" fontSize="9" fill="#94A3B8" transform="rotate(-90,12,80)">
                  Stress
                </text>
                <polyline
                  points="40,130 80,100 120,75 150,62 160,58 170,55 190,52 220,50 250,49 280,48"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <circle cx="160" cy="58" r="4" fill="#F59E0B" />
                <text x="164" y="52" fontSize="8" fill="#F59E0B">
                  Yield
                </text>
                <text x="200" y="42" fontSize="8" fill="#94A3B8">
                  [Demo only]
                </text>
              </svg>
            </div>
          </div>
        </div>
      );
    case 11:
      return (
        <div className="demo-body">
          <div className="demo-left">
            <div className="demo-panel-label">🔁 Reproducibility Record</div>
            <div style={{ fontSize: "0.82rem", color: "var(--subtle)", marginBottom: "0.75rem" }}>
              Everything needed to reproduce this run is saved in a single traceable record.
            </div>
            <div className="repro-item">
              <span className="repro-tick">✓</span> Original user request
            </div>
            <div className="repro-item">
              <span className="repro-tick">✓</span> Structured parameters (material, temp, loading...)
            </div>
            <div className="repro-item">
              <span className="repro-tick">✓</span> Assumptions &amp; defaults (Assumption Ledger)
            </div>
            <div className="repro-item">
              <span className="repro-tick">✓</span> Retrieved RAG sources (3 chunks, with references)
            </div>
            <div className="repro-item">
              <span className="repro-tick">✓</span> Validation results (all checks passed)
            </div>
            <div className="repro-item">
              <span className="repro-tick">✓</span> Generated input file (run_001.lammps)
            </div>
            <div className="repro-item">
              <span className="repro-tick">✓</span> Tool calls (generate_input, run_simulation)
            </div>
            <div className="repro-item">
              <span className="repro-tick">✓</span> Simulation logs (run_001.log)
            </div>
            <div className="repro-item">
              <span className="repro-tick">✓</span> Output files (stress_strain.dat)
            </div>
            <div className="repro-item">
              <span className="repro-tick">✓</span> Timestamp &amp; run ID: DEMO-001
            </div>
          </div>
          <div className="demo-right">
            <div className="demo-panel-label">⚙️ Why this matters</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.82rem" }}>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(22,163,74,0.06)",
                  border: "1px solid rgba(22,163,74,0.2)",
                  borderRadius: "8px",
                  color: "var(--green)",
                }}
              >
                ✓ Any researcher can re-run the exact same workflow
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(22,163,74,0.06)",
                  border: "1px solid rgba(22,163,74,0.2)",
                  borderRadius: "8px",
                  color: "var(--green)",
                }}
              >
                ✓ Every assumption is visible and auditable
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(22,163,74,0.06)",
                  border: "1px solid rgba(22,163,74,0.2)",
                  borderRadius: "8px",
                  color: "var(--green)",
                }}
              >
                ✓ Results are traceable back to their source
              </div>
              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(37,99,235,0.06)",
                  border: "1px solid rgba(37,99,235,0.2)",
                  borderRadius: "8px",
                  color: "var(--accent)",
                }}
              >
                Reproducibility-by-design is a core research goal of this project — not an afterthought.
              </div>
            </div>
          </div>
        </div>
      );
    case 12:
      return (
        <div className="demo-body">
          <div className="demo-left">
            <div className="demo-panel-label">📊 Metrics from This Run</div>
            <div className="mini-metrics">
              <div className="mini-metric">
                <div className="mm-val" style={{ color: "var(--green)" }}>
                  100%
                </div>
                <div className="mm-label">Success Rate</div>
              </div>
              <div className="mini-metric">
                <div className="mm-val">5</div>
                <div className="mm-label">Dialogue Turns</div>
              </div>
              <div className="mini-metric">
                <div className="mm-val" style={{ color: "var(--green)" }}>
                  0
                </div>
                <div className="mm-label">Corrections</div>
              </div>
              <div className="mini-metric">
                <div className="mm-val" style={{ color: "var(--green)" }}>
                  0%
                </div>
                <div className="mm-label">Abort Rate</div>
              </div>
              <div className="mini-metric">
                <div className="mm-val">14s</div>
                <div className="mm-label">Time to Result</div>
              </div>
              <div className="mini-metric">
                <div className="mm-val" style={{ color: "var(--green)" }}>
                  ✓
                </div>
                <div className="mm-label">Reproducible</div>
              </div>
            </div>
            <div
              style={{
                marginTop: "0.75rem",
                padding: "10px 14px",
                background: "rgba(37,99,235,0.06)",
                border: "1px solid rgba(37,99,235,0.15)",
                borderRadius: "8px",
                fontSize: "0.82rem",
                fontStyle: "italic",
                color: "var(--text)",
                fontWeight: 600,
              }}
            >
              &quot;Does a clarification strategy reduce simulation abort rates?&quot;
            </div>
          </div>
          <div className="demo-right">
            <div className="demo-panel-label">📈 System Variant Comparison</div>
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Variant</th>
                  <th>Success</th>
                  <th>Turns</th>
                  <th>Aborts</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Baseline LLM</td>
                  <td className="worst">62%</td>
                  <td>3</td>
                  <td className="worst">38%</td>
                </tr>
                <tr>
                  <td>+ RAG</td>
                  <td>78%</td>
                  <td>3</td>
                  <td>22%</td>
                </tr>
                <tr>
                  <td>+ RAG + Constraints</td>
                  <td>88%</td>
                  <td>4</td>
                  <td>12%</td>
                </tr>
                <tr>
                  <td>+ Full System</td>
                  <td className="best">97%</td>
                  <td>5</td>
                  <td className="best">3%</td>
                </tr>
              </tbody>
            </table>
            <div style={{ marginTop: "0.75rem", fontSize: "0.75rem", color: "var(--muted)" }}>
              Note: Values above are illustrative — real evaluation requires benchmark experiments.
            </div>
          </div>
        </div>
      );
    default:
      return null;
  }
}

export function DemoWalkthrough() {
  const [demoStep, setDemoStep] = useState(0);

  const meta = STEP_META[demoStep] || STEP_META[0];

  const demoNav = (dir: number) => {
    setDemoStep((prev) => Math.max(0, Math.min(TOTAL_STEPS - 1, prev + dir)));
  };

  return (
    <div className="demo-container">
      {/* progress dots */}
      <div className="demo-progress">
        {Array.from({ length: 12 }, (_, idx) => {
          const i = idx + 1;
          const cls = i < demoStep ? "done" : i === demoStep ? "active" : "";
          return (
            <Fragment key={i}>
              {i > 1 && <div className={`dp-line${i - 1 < demoStep ? " done" : ""}`}></div>}
              <div className={`dp-dot ${cls}`}>{i}</div>
            </Fragment>
          );
        })}
      </div>

      {/* main card */}
      <div className="demo-card">
        <div className="demo-card-top">
          <span
            className="demo-step-badge"
            style={{ background: `${meta.color}18`, color: meta.color }}
          >
            {meta.badge}
          </span>
          <span className="demo-step-title">{meta.title}</span>
        </div>

        <div id="demoContent">{renderStepContent(demoStep)}</div>

        <div className="demo-nav">
          <button
            className="demo-btn secondary"
            style={{ display: demoStep === 0 ? "none" : "inline-flex" }}
            onClick={() => demoNav(-1)}
          >
            ← Back
          </button>
          <span className="demo-nav-info">
            {demoStep === 0 ? "" : `Step ${demoStep} of 12`}
          </span>
          {demoStep === 12 ? (
            <button className="demo-btn success" onClick={() => setDemoStep(0)}>
              ✓ Finish Demo
            </button>
          ) : demoStep === 0 ? (
            <button className="demo-btn primary" onClick={() => demoNav(1)}>
              Start Demo →
            </button>
          ) : (
            <button className="demo-btn primary" onClick={() => demoNav(1)}>
              Next →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
