"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

type NodeKey =
  | "user"
  | "llm"
  | "schema"
  | "clarify"
  | "complete"
  | "rag"
  | "valid"
  | "tool"
  | "summary"
  | "ledger"
  | "result";

interface NodeInfo {
  step: string;
  icon: string;
  title: string;
  color: string;
  desc: string;
  tags: [string, string][];
  extra: ReactNode;
}

const NODE_DATA: Record<NodeKey, NodeInfo> = {
  user: {
    step: "Start / End",
    icon: "👤",
    title: "User — Natural Language Input",
    color: "#0F766E",
    desc: "The engineer describes what they want to simulate in plain language. No knowledge of simulation software syntax, parameter names, or file formats is required. This is the entry and exit point of the entire workflow.",
    tags: [
      ["teal", "Natural Language"],
      ["teal", "Domain Expert"],
      ["grey", "No Software Knowledge Required"],
    ],
    extra: null,
  },
  llm: {
    step: "Step 01",
    icon: "🧠",
    title: "LLM — Parse & Extract",
    color: "#7C3AED",
    desc: "The Large Language Model interprets the user's request and extracts structured information — material type, temperature, loading condition, target quantity. This is where natural language becomes machine-readable data. Without domain-specific safeguards, the LLM may hallucinate incorrect values or units.",
    tags: [
      ["purple", "Prompt Engineering"],
      ["purple", "Structured Output"],
      ["purple", "JSON Schema"],
      ["red", "Hallucination Risk"],
    ],
    extra: null,
  },
  schema: {
    step: "Step 02",
    icon: "📐",
    title: "Domain Model + Structured Schema",
    color: "#2563EB",
    desc: "Extracted parameters are mapped to a structured simulation schema. Fields are marked as confirmed ✓ or missing ⚠. This schema is the core data model that drives every subsequent step in the pipeline.",
    tags: [
      ["blue", "Domain Ontology"],
      ["blue", "Structured Schema"],
      ["yellow", "Missing = ⚠"],
      ["green", "Present = ✓"],
    ],
    extra: (
      <div className="detail-extra">
        <span className="ok">✓</span> material: <span className="v">Steel / AISI 304</span>
        <br />
        <span className="ok">✓</span> temperature: <span className="v">100°C</span>
        <br />
        <span className="warn">⚠</span> geometry: <span className="warn">missing</span>
        <br />
        <span className="warn">⚠</span> boundary_conditions: <span className="warn">missing</span>
        <br />
        <span className="warn">⚠</span> target_quantity: <span className="warn">missing</span>
      </div>
    ),
  },
  clarify: {
    step: "Step 03",
    icon: "❓",
    title: "Clarification Policy — Ask Follow-up",
    color: "#F59E0B",
    desc: "When required parameters are missing, the system does not guess. Critical parameters always trigger a follow-up question. Non-critical ones may use a documented safe default recorded in the Assumption Ledger.",
    tags: [
      ["yellow", "Dialogue Policy"],
      ["yellow", "Ask vs. Assume"],
      ["grey", "Rule-Based"],
      ["grey", "Active Clarification"],
    ],
    extra: null,
  },
  complete: {
    step: "Step 03",
    icon: "✅",
    title: "All Parameters Present — Continue",
    color: "#16A34A",
    desc: "When all required parameters are confirmed and complete, the system skips clarification and proceeds directly to the RAG knowledge retrieval stage. No unnecessary dialogue turns are introduced.",
    tags: [
      ["green", "Schema Complete"],
      ["green", "No Missing Fields"],
      ["grey", "Proceed to RAG"],
    ],
    extra: null,
  },
  rag: {
    step: "Step 04",
    icon: "📚",
    title: "Knowledge Access / RAG",
    color: "#2563EB",
    desc: "Instead of relying solely on LLM memory — which can hallucinate — the system retrieves relevant chunks from a trusted domain knowledge base and provides them as verified context to the LLM before generating any answer.",
    tags: [
      ["blue", "Embeddings"],
      ["blue", "Vector Database"],
      ["blue", "Chunking & Ranking"],
      ["blue", "RAG"],
      ["red", "Prevents Hallucination"],
    ],
    extra: (
      <div className="detail-extra">
        <span className="k">Query:</span>{" "}
        <span className="v">&quot;Which boundary condition is appropriate?&quot;</span>
        <br />
        <span className="k">Search:</span> trusted knowledge base
        <br />
        <span className="ok">✓</span> Simulation Manual — chunk 14
        <br />
        <span className="ok">✓</span> Best-Practice Guideline — chunk 3
        <br />
        <span className="k">→</span> <span className="v">Context provided to LLM</span>
      </div>
    ),
  },
  valid: {
    step: "Step 05",
    icon: "🛡️",
    title: "Validation / Guardrails",
    color: "#16A34A",
    desc: "Before any simulation is started, the system runs a full validation pass — including constraints, unit checks, consistency rules, and a self-check with required justification — preventing incorrect, incomplete, or physically inconsistent configurations from reaching the simulator.",
    tags: [
      ["green", "Constraints"],
      ["green", "Unit Checks"],
      ["green", "Consistency Rules"],
      ["green", "Self-Check + Justification"],
      ["green", "Guardrails"],
    ],
    extra: (
      <div className="detail-vchecks">
        <div className="detail-vcheck">
          <span className="vtick">✓</span>All required parameters present
        </div>
        <div className="detail-vcheck">
          <span className="vtick">✓</span>Units checked &amp; consistent
        </div>
        <div className="detail-vcheck">
          <span className="vtick">✓</span>Boundary conditions specified
        </div>
        <div className="detail-vcheck">
          <span className="vtick">✓</span>Consistency rules passed
        </div>
        <div className="detail-vcheck">
          <span className="vtick">✓</span>Self-check completed with required justification
        </div>
        <div className="detail-vcheck">
          <span className="vtick">✓</span>All assumptions documented
        </div>
      </div>
    ),
  },
  tool: {
    step: "Step 06",
    icon: "🔧",
    title: "Tool Calling → LAMMPS / COMSOL",
    color: "#0F766E",
    desc: "Once validation passes, the system generates a structured tool call, creates simulation input files, invokes the simulation software, and collects logs and output files automatically.",
    tags: [
      ["teal", "Tool Calling"],
      ["teal", "Input File Generation"],
      ["teal", "LAMMPS"],
      ["teal", "COMSOL"],
      ["grey", "Logs Collected"],
    ],
    extra: (
      <div className="detail-extra">
        <span className="k">&quot;tool&quot;</span>: <span className="v">&quot;run_simulation&quot;</span>,
        <br />
        <span className="k">&quot;material&quot;</span>: <span className="v">&quot;AISI 304&quot;</span>,
        <br />
        <span className="k">&quot;temperature&quot;</span>: <span className="v">&quot;100°C&quot;</span>,
        <br />
        <span className="k">&quot;loading&quot;</span>: <span className="v">&quot;tensile&quot;</span>
        <br />
        <br />
        → <span className="v">LAMMPS / COMSOL</span>
      </div>
    ),
  },
  summary: {
    step: "Step 07",
    icon: "📊",
    title: "LLM Interpretation + Visualization",
    color: "#7C3AED",
    desc: "The LLM reads the simulation output files and generates a human-readable summary, explaining what the results mean in plain language and producing visualizations such as stress-strain curves.",
    tags: [
      ["purple", "LLM Interpretation"],
      ["purple", "Result Summary"],
      ["grey", "Visualization"],
      ["grey", "Plain Language"],
    ],
    extra: null,
  },
  ledger: {
    step: "Step 08",
    icon: "📋",
    title: "Assumption Ledger",
    color: "#16A34A",
    desc: "Every assumption and default value introduced during the dialogue is documented — what was assumed, what the source was, and whether it was confirmed by the user. Full transparency.",
    tags: [
      ["green", "Traceability"],
      ["green", "Transparency"],
      ["green", "Assumption Documentation"],
      ["grey", "User vs. System vs. RAG"],
    ],
    extra: (
      <div className="detail-extra">
        <span className="k">Parameter &nbsp;&nbsp;&nbsp;&nbsp; Value &nbsp;&nbsp;&nbsp;&nbsp; Source</span>
        <br />
        ─────────────────────────────
        <br />
        material &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="v">AISI 304</span> &nbsp;
        <span className="ok">User</span>
        <br />
        temperature &nbsp;&nbsp;<span className="v">100°C</span> &nbsp;&nbsp;&nbsp;&nbsp;
        <span className="ok">User</span>
        <br />
        cutoff radius &nbsp;<span className="v">2.5σ</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
        <span className="warn">Default (Doc)</span>
      </div>
    ),
  },
  result: {
    step: "End",
    icon: "🔁",
    title: "Traceable & Reproducible Result",
    color: "#16A34A",
    desc: "The complete run is saved as a reproducibility record — inputs, parameters, retrieved sources, assumptions, tool calls, logs, and outputs. The entire workflow can be inspected, audited, and reproduced at any time.",
    tags: [
      ["green", "Reproducibility Record"],
      ["green", "Full Traceability"],
      ["green", "Audit Trail"],
      ["grey", "Deterministic Protocol"],
    ],
    extra: null,
  },
};

const ORDERED_SEQUENCE: { key: NodeKey; elementId: string }[] = [
  { key: "user", elementId: "user-start" },
  { key: "llm", elementId: "llm" },
  { key: "schema", elementId: "schema" },
  { key: "clarify", elementId: "clarify" },
  { key: "complete", elementId: "complete" },
  { key: "rag", elementId: "rag" },
  { key: "valid", elementId: "valid" },
  { key: "tool", elementId: "tool" },
  { key: "summary", elementId: "summary" },
  { key: "ledger", elementId: "ledger" },
  { key: "result", elementId: "result" },
  { key: "user", elementId: "user-end" },
];

export function ArchitectureSection() {
  const [activeKey, setActiveKey] = useState<NodeKey>("user");
  const [activeElementId, setActiveElementId] = useState<string>("user-start");

  const selectNode = (key: NodeKey, elementId: string) => {
    setActiveKey(key);
    setActiveElementId(elementId);
  };

  const currentIdx = ORDERED_SEQUENCE.findIndex((item) => item.elementId === activeElementId);
  const prevItem = currentIdx > 0 ? ORDERED_SEQUENCE[currentIdx - 1] : null;
  const nextItem =
    currentIdx >= 0 && currentIdx < ORDERED_SEQUENCE.length - 1 ? ORDERED_SEQUENCE[currentIdx + 1] : null;

  const detail = NODE_DATA[activeKey];

  return (
    <div className="arch-page" id="architecture">
      <div className="arch-inner">
        <div className="arch-header">
          <div className="section-label">System Architecture</div>
          <h2 className="section-title">How It Works</h2>
          <p className="section-desc" style={{ marginBottom: "0.75rem" }}>
            Every component in the pipeline has a specific role — from natural language input to a traceable,
            reproducible result.
          </p>
          <div className="arch-hint">
            <span>Click any node</span> to inspect details on the right
          </div>

          <div className="arch-legend" aria-label="Pipeline Layer Color Legend">
            <span className="legend-item">
              <span className="legend-dot teal"></span>User &amp; Tool Execution
            </span>
            <span className="legend-item">
              <span className="legend-dot purple"></span>LLM Processing
            </span>
            <span className="legend-item">
              <span className="legend-dot blue"></span>Schema &amp; RAG
            </span>
            <span className="legend-item">
              <span className="legend-dot yellow"></span>Clarification Policy
            </span>
            <span className="legend-item">
              <span className="legend-dot green"></span>Validation &amp; Reproducibility
            </span>
          </div>
        </div>

        <div className="arch-layout">
          {/* LEFT: FLOWCHART */}
          <div className="flowchart">
            <div className="fc-row">
              <button
                type="button"
                className={`fc-node fc-user${activeElementId === "user-start" ? " active" : ""}`}
                onClick={() => selectNode("user", "user-start")}
              >
                <span className="ni">👤</span>
                <span className="nl">User — Natural Language</span>
                <span className="ns">START</span>
              </button>
            </div>
            <div className="fc-arrow">
              <div className="fc-arrow-line"></div>
              <div className="fc-arrow-head"></div>
            </div>

            <div className="fc-row">
              <button
                type="button"
                className={`fc-node fc-llm${activeElementId === "llm" ? " active" : ""}`}
                onClick={() => selectNode("llm", "llm")}
              >
                <span className="ni">🧠</span>
                <span className="nl">LLM — Parse &amp; Extract</span>
                <span className="ns">01</span>
              </button>
            </div>
            <div className="fc-arrow">
              <div className="fc-arrow-line"></div>
              <div className="fc-arrow-head"></div>
            </div>

            <div className="fc-row">
              <button
                type="button"
                className={`fc-node fc-schema${activeElementId === "schema" ? " active" : ""}`}
                onClick={() => selectNode("schema", "schema")}
              >
                <span className="ni">📐</span>
                <span className="nl">Domain Model + Structured Schema</span>
                <span className="ns">02</span>
              </button>
            </div>
            <div className="fc-arrow">
              <div className="fc-arrow-line"></div>
              <div className="fc-arrow-head"></div>
            </div>

            <div className="fc-branch-row">
              <div className="fc-branch-side">
                <div className="fc-branch-label yes">⚠ Missing Info? YES</div>
                <button
                  type="button"
                  className={`fc-branch-node yes${activeElementId === "clarify" ? " active" : ""}`}
                  onClick={() => selectNode("clarify", "clarify")}
                >
                  Clarification Policy
                  <br />
                  Ask Follow-up
                </button>
              </div>
              <div className="fc-branch-divider">↕</div>
              <div className="fc-branch-side">
                <div className="fc-branch-label no">✓ Complete — NO</div>
                <button
                  type="button"
                  className={`fc-branch-node no${activeElementId === "complete" ? " active" : ""}`}
                  onClick={() => selectNode("complete", "complete")}
                >
                  All Parameters
                  <br />
                  Present
                </button>
              </div>
            </div>
            <div className="fc-arrow">
              <div className="fc-arrow-line"></div>
              <div className="fc-arrow-head"></div>
            </div>

            <div className="fc-row">
              <button
                type="button"
                className={`fc-node fc-rag${activeElementId === "rag" ? " active" : ""}`}
                onClick={() => selectNode("rag", "rag")}
              >
                <span className="ni">📚</span>
                <span className="nl">Knowledge Access / RAG</span>
                <span className="ns">04</span>
              </button>
            </div>
            <div className="fc-arrow">
              <div className="fc-arrow-line"></div>
              <div className="fc-arrow-head"></div>
            </div>
            <div className="fc-ksource-row">
              <button type="button" className="fc-ksource" onClick={() => selectNode("rag", "rag")}>
                📖 Manuals
              </button>
              <button type="button" className="fc-ksource" onClick={() => selectNode("rag", "rag")}>
                🔬 Datasheets
              </button>
              <button type="button" className="fc-ksource" onClick={() => selectNode("rag", "rag")}>
                📋 Guidelines
              </button>
            </div>
            <div className="fc-arrow">
              <div className="fc-arrow-line"></div>
              <div className="fc-arrow-head"></div>
            </div>

            <div className="fc-row">
              <button
                type="button"
                className={`fc-node fc-valid${activeElementId === "valid" ? " active" : ""}`}
                onClick={() => selectNode("valid", "valid")}
              >
                <span className="ni">🛡️</span>
                <span className="nl">Validation / Guardrails</span>
                <span className="ns">05</span>
              </button>
            </div>
            <div className="fc-arrow">
              <div className="fc-arrow-line"></div>
              <div className="fc-arrow-head"></div>
            </div>

            <div className="fc-row">
              <button
                type="button"
                className={`fc-node fc-tool${activeElementId === "tool" ? " active" : ""}`}
                onClick={() => selectNode("tool", "tool")}
              >
                <span className="ni">🔧</span>
                <span className="nl">Tool Calling → LAMMPS / COMSOL</span>
                <span className="ns">06</span>
              </button>
            </div>
            <div className="fc-arrow">
              <div className="fc-arrow-line"></div>
              <div className="fc-arrow-head"></div>
            </div>
            <div className="fc-sub-row">
              <button type="button" className="fc-sub-node" onClick={() => selectNode("tool", "tool")}>
                📄 Logs
              </button>
              <button type="button" className="fc-sub-node" onClick={() => selectNode("tool", "tool")}>
                📁 Output Files
              </button>
            </div>
            <div className="fc-arrow">
              <div className="fc-arrow-line"></div>
              <div className="fc-arrow-head"></div>
            </div>

            <div className="fc-row">
              <button
                type="button"
                className={`fc-node fc-llm${activeElementId === "summary" ? " active" : ""}`}
                onClick={() => selectNode("summary", "summary")}
              >
                <span className="ni">📊</span>
                <span className="nl">LLM Interpretation + Visualization</span>
                <span className="ns">07</span>
              </button>
            </div>
            <div className="fc-arrow">
              <div className="fc-arrow-line"></div>
              <div className="fc-arrow-head"></div>
            </div>

            <div className="fc-row">
              <button
                type="button"
                className={`fc-node fc-result${activeElementId === "ledger" ? " active" : ""}`}
                onClick={() => selectNode("ledger", "ledger")}
              >
                <span className="ni">📋</span>
                <span className="nl">Assumption Ledger</span>
                <span className="ns">08</span>
              </button>
            </div>
            <div className="fc-arrow">
              <div className="fc-arrow-line"></div>
              <div className="fc-arrow-head"></div>
            </div>

            <div className="fc-row">
              <button
                type="button"
                className={`fc-node fc-result${activeElementId === "result" ? " active" : ""}`}
                onClick={() => selectNode("result", "result")}
              >
                <span className="ni">🔁</span>
                <span className="nl">Traceable &amp; Reproducible Result</span>
                <span className="ns">END</span>
              </button>
            </div>
            <div className="fc-arrow">
              <div className="fc-arrow-line"></div>
              <div className="fc-arrow-head"></div>
            </div>
            <div className="fc-row">
              <button
                type="button"
                className={`fc-node fc-user${activeElementId === "user-end" ? " active" : ""}`}
                onClick={() => selectNode("user", "user-end")}
              >
                <span className="ni">👤</span>
                <span className="nl">User — Receives Result</span>
                <span className="ns">END</span>
              </button>
            </div>
          </div>

          {/* RIGHT: STICKY DETAIL PANEL */}
          <div className="detail-panel-wrap">
            <div key={activeElementId} className="detail-panel visible">
              <div className="detail-border-accent" style={{ background: detail.color }}></div>

              <div className="detail-header-row">
                <div
                  className="detail-step-badge"
                  style={{
                    background: `${detail.color}18`,
                    color: detail.color,
                    marginBottom: 0,
                  }}
                >
                  {detail.step}
                </div>
                <span className="detail-counter">
                  Node {currentIdx + 1} of {ORDERED_SEQUENCE.length}
                </span>
              </div>

              <div className="detail-title">
                <span style={{ fontSize: "1.4rem" }}>{detail.icon}</span>
                <span>{detail.title}</span>
              </div>
              <div className="detail-desc">{detail.desc}</div>
              <div className="detail-tags">
                {detail.tags.map(([cls, label], idx) => (
                  <span key={idx} className={`dtag ${cls}`}>
                    {label}
                  </span>
                ))}
              </div>
              {detail.extra}

              <div className="detail-step-nav">
                <button
                  type="button"
                  className="detail-nav-btn"
                  disabled={!prevItem}
                  onClick={() => prevItem && selectNode(prevItem.key, prevItem.elementId)}
                >
                  ← Prev Step
                </button>
                <button
                  type="button"
                  className="detail-nav-btn primary"
                  disabled={!nextItem}
                  onClick={() => nextItem && selectNode(nextItem.key, nextItem.elementId)}
                >
                  Next Step →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM NAVIGATION */}
        <div className="page-next-bar" style={{ marginTop: "3rem" }}>
          <div className="page-next-meta">
            <span className="page-next-kicker">Next Section</span>
            <span className="page-next-sub">Experimental variants, research hypothesis, and 6 evaluation metrics</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link href="/problem" className="page-prev-btn">
              <span aria-hidden="true">←</span>
              <span>Problem</span>
            </Link>
            <Link href="/evaluation" className="page-next-btn">
              <span>Continue to Evaluation</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
