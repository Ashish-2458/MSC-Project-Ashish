"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AutoResizeTextarea } from "./AutoResizeTextarea";
import {
  EMPTY_ARRAY_JSON,
  GAPS_KEY,
  makeId,
  PAPERS_KEY,
  useLocalStore,
  type GapLinkRQ,
  type GapStatus,
  type PaperEntry,
  type PaperStatus,
  type ResearchGapEntry,
} from "@/lib/researchStore";

type RqTab = "rqs" | "gaps" | "literature";

const DEFAULT_GAPS: ResearchGapEntry[] = [
  {
    id: "gap_1",
    code: "GAP 01",
    title: "Guessing Missing Parameters Instead of Active Clarification",
    linkedRQ: "RQ1",
    status: "Investigating",
    description:
      "When users provide incomplete or ambiguous simulation requests, standard LLMs often hallucinate or silently guess critical inputs instead of following a structured ask-vs.-assume policy.",
    evidenceOrSource: "Project Specification (Short Description & Task 1) + RQ1 Formulation",
    ourContribution:
      "Design a clarification policy that separates critical parameters (must ask user) from safe defaults (suggest & log in Assumption Ledger).",
  },
  {
    id: "gap_2",
    code: "GAP 02",
    title: "Multi-Turn Context Loss During Iterative Configuration",
    linkedRQ: "RQ2",
    status: "Investigating",
    description:
      "Across multi-turn engineering dialogues (e.g., updating temperature after defining material, potential, and system size), LLMs risk forgetting or overwriting previously confirmed parameters.",
    evidenceOrSource: "RQ2 Multi-Turn Context Scenario & Parameter Retention Evaluation",
    ourContribution:
      "Maintain a structured domain schema state across dialogue turns so only modified parameters update while confirmed context remains consistent.",
  },
  {
    id: "gap_3",
    code: "GAP 03",
    title: "Ungrounded Commands & Lack of Domain-Specific Validation",
    linkedRQ: "RQ3",
    status: "Open Gap",
    description:
      "Without retrieval from verified manuals/datasheets and formal constraint checks, LLMs can emit non-existent potentials, invalid LAMMPS/COMSOL syntax, or physically inconsistent units.",
    evidenceOrSource: "Project Specification (Task 3: Knowledge Access & Validation) + RQ3",
    ourContribution:
      "Combine RAG source grounding with unit checks, domain ontology constraints, and a validation self-check requiring explicit justification.",
  },
  {
    id: "gap_4",
    code: "GAP 04",
    title: "Missing Reproducibility-by-Design & Assumption Traceability",
    linkedRQ: "Workflow",
    status: "Open Gap",
    description:
      "Existing LLM simulation wrappers rarely separate user-specified values, system defaults, and RAG-retrieved parameters across the full 'Dialogue → Setup → Run → Analysis' workflow.",
    evidenceOrSource: "Project Specification (Semester 2 Reference Workflow & Assumption Ledger)",
    ourContribution:
      "Produce an auditable Assumption Ledger and deterministic reproducibility record linking inputs, retrieved chunks, tool calls, logs, and outputs.",
  },
];

const DEFAULT_GAPS_JSON = JSON.stringify(DEFAULT_GAPS);

const TAXONOMY_DIMENSIONS = [
  { key: "Input", title: "Input Specification", hint: "Schema, parameters, units" },
  { key: "Clarification", title: "Demand / Clarification", hint: "Ask vs. default policies" },
  { key: "RAG", title: "Knowledge Sources (RAG)", hint: "Manuals, datasheets, ranking" },
  { key: "Dialogue", title: "Dialogue Systems", hint: "Multi-turn context & UX" },
  { key: "Simulator", title: "Simulator Integration", hint: "Tool calling, LAMMPS / COMSOL" },
  { key: "Validation", title: "Verification & Validation", hint: "Constraints, self-checks" },
  { key: "Reproducibility", title: "Reproducibility-by-Design", hint: "Assumption Ledger & logs" },
];

export function ResearchQuestionsSection() {
  const [activeTab, setActiveTab] = useState<RqTab>("rqs");
  const [gaps, setGaps] = useLocalStore<ResearchGapEntry[]>(GAPS_KEY, DEFAULT_GAPS, DEFAULT_GAPS_JSON);
  const [papers, setPapers] = useLocalStore<PaperEntry[]>(PAPERS_KEY, [], EMPTY_ARRAY_JSON);

  // Gap UI state
  const [gapFilter, setGapFilter] = useState<GapLinkRQ | "All">("All");
  const [showAddGap, setShowAddGap] = useState(false);
  const [newGap, setNewGap] = useState<Omit<ResearchGapEntry, "id" | "code">>({
    title: "",
    linkedRQ: "RQ1",
    status: "Open Gap",
    description: "",
    evidenceOrSource: "",
    ourContribution: "",
  });

  // Literature UI state (synced with Tracker's simcopilot_papers_v1)
  const [paperSearch, setPaperSearch] = useState("");
  const [paperFilter, setPaperFilter] = useState<PaperStatus | "All">("All");
  const [showAddPaper, setShowAddPaper] = useState(false);
  const [newPaper, setNewPaper] = useState<Omit<PaperEntry, "id" | "addedDate">>({
    title: "",
    authorsYear: "",
    topic: "",
    status: "Studied",
    url: "",
    keyInputs: "",
    howToUse: "",
  });

  useEffect(() => {
    try {
      if (!localStorage.getItem(GAPS_KEY)) {
        localStorage.setItem(GAPS_KEY, DEFAULT_GAPS_JSON);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // ── Gap handlers ──
  const handleAddGap = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGap.title.trim()) return;
    const nextNum = gaps.length + 1;
    const code = `GAP ${String(nextNum).padStart(2, "0")}`;
    setGaps([...gaps, { ...newGap, id: makeId("gap"), code }]);
    setNewGap({
      title: "",
      linkedRQ: "RQ1",
      status: "Open Gap",
      description: "",
      evidenceOrSource: "",
      ourContribution: "",
    });
    setShowAddGap(false);
  };

  const updateGap = (id: string, patch: Partial<ResearchGapEntry>) => {
    setGaps(gaps.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  };

  const deleteGap = (id: string) => {
    if (!window.confirm("Delete this research gap?")) return;
    setGaps(gaps.filter((g) => g.id !== id));
  };

  // ── Paper handlers ──
  const handleAddPaper = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPaper.title.trim()) return;
    const entry: PaperEntry = {
      ...newPaper,
      id: makeId("paper"),
      addedDate: new Date().toLocaleDateString("en-GB", { month: "short", year: "numeric" }),
    };
    setPapers([entry, ...papers]);
    setNewPaper({
      title: "",
      authorsYear: "",
      topic: "",
      status: "Studied",
      url: "",
      keyInputs: "",
      howToUse: "",
    });
    setShowAddPaper(false);
  };

  const updatePaper = (id: string, patch: Partial<PaperEntry>) => {
    setPapers(papers.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const deletePaper = (id: string) => {
    if (!window.confirm("Remove this paper from your research notes?")) return;
    setPapers(papers.filter((p) => p.id !== id));
  };

  const filteredGaps = gaps.filter((g) => gapFilter === "All" || g.linkedRQ === gapFilter);

  const filteredPapers = papers.filter((p) => {
    const matchesStatus = paperFilter === "All" || p.status === paperFilter;
    const q = paperSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.authorsYear.toLowerCase().includes(q) ||
      p.topic.toLowerCase().includes(q) ||
      p.keyInputs.toLowerCase().includes(q) ||
      p.howToUse.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div id="rqs" className="rqs-page-wrap">
      <div className="rqs-page">
        {/* TOP HERO + LIVE SUMMARY */}
        <div className="rqs-hero-grid">
          <div className="rqs-intro">
            <div className="section-label">Research Questions · Gaps · Literature</div>
            <h2>
              Three Questions.
              <br />
              One Research Direction.
            </h2>
            <p>
              Each research question targets a specific failure mode in LLM-driven simulation workflows — clarification
              gaps, context loss, and hallucination. Together they form a complete evaluation framework.
            </p>
          </div>

          <div className="eval-summary-card" aria-label="Research Overview Counts">
            <div className="eval-summary-stat">
              <span className="eval-stat-num blue">3</span>
              <span className="eval-stat-label">Research Questions</span>
            </div>
            <div className="eval-summary-stat">
              <span className="eval-stat-num teal">{gaps.length}</span>
              <span className="eval-stat-label">Identified Gaps</span>
            </div>
            <div className="eval-summary-stat">
              <span className="eval-stat-num green">{papers.length}</span>
              <span className="eval-stat-label">Studied Papers</span>
            </div>
          </div>
        </div>

        {/* WORKSPACE TABS */}
        <div className="tracker-tabs" role="tablist" aria-label="Research Knowledge Sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "rqs"}
            className={`tracker-tab${activeTab === "rqs" ? " active" : ""}`}
            onClick={() => setActiveTab("rqs")}
          >
            <span>❓ Research Questions</span>
            <span className="tab-count">3</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "gaps"}
            className={`tracker-tab${activeTab === "gaps" ? " active" : ""}`}
            onClick={() => setActiveTab("gaps")}
          >
            <span>🔍 Research Gaps</span>
            <span className="tab-count">{gaps.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "literature"}
            className={`tracker-tab${activeTab === "literature" ? " active" : ""}`}
            onClick={() => setActiveTab("literature")}
          >
            <span>📚 Literature &amp; Papers</span>
            <span className="tab-count">{papers.length}</span>
          </button>
        </div>

        {/* ── TAB 1: RESEARCH QUESTIONS (PRESERVED VERBATIM) ── */}
        {activeTab === "rqs" && (
          <div>
            {/* SUMMARY TABLE */}
            <div className="rq-summary">
              <div className="rq-summary-header">
                <span>Final Research Questions</span>
              </div>
              <div className="rq-table-wrap">
                <table className="rq-table">
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Research Question</th>
                      <th>Focus</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>RQ1</td>
                      <td>
                        Does a clarification strategy reduce simulation failures when users provide incomplete or
                        ambiguous simulation requirements?
                      </td>
                      <td>
                        <span className="focus-tag green">Clarification</span>
                      </td>
                    </tr>
                    <tr>
                      <td>RQ2</td>
                      <td>
                        How can an LLM-based Simulation Copilot maintain relevant conversational context across multiple
                        dialogue turns to ensure consistent simulation configurations?
                      </td>
                      <td>
                        <span className="focus-tag blue">Context Management</span>
                      </td>
                    </tr>
                    <tr>
                      <td>RQ3</td>
                      <td>
                        To what extent can RAG and parameter validation reduce hallucinations in LLM-generated
                        simulation configurations?
                      </td>
                      <td>
                        <span className="focus-tag purple">Hallucination</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* RQ1 */}
            <div className="rq-card rq1-card">
              <div className="rq-card-top">
                <div className="rq-card-num">
                  <span className="rq-num-badge rq1">RQ 1</span>
                  <span className="rq-focus-label">Clarification Strategy</span>
                </div>
                <div className="rq-question-text">
                  &quot;Does a clarification strategy reduce simulation failures when users provide incomplete or
                  ambiguous simulation requirements?&quot;
                </div>
              </div>
              <div className="rq-body">
                <div className="rq-body-left">
                  <div className="rq-body-label">What is being investigated</div>
                  <div className="invest-list">
                    <div className="invest-item">
                      <span className="invest-dot rq1-dot"></span>Users often provide incomplete simulation inputs
                    </div>
                    <div className="invest-item">
                      <span className="invest-dot rq1-dot"></span>The LLM identifies missing or ambiguous parameters
                    </div>
                    <div className="invest-item">
                      <span className="invest-dot rq1-dot"></span>Instead of guessing, the system asks targeted
                      follow-up questions
                    </div>
                    <div className="invest-item">
                      <span className="invest-dot rq1-dot"></span>Whether this strategy measurably reduces simulation
                      failures is evaluated
                    </div>
                  </div>
                  <div className="rq-example">
                    <div className="rq-example-label">Example Dialogue</div>
                    <div className="dialogue-line">
                      <span className="dl-who user">User</span>
                      <span className="dl-text">&quot;Simulate copper at 500 K.&quot;</span>
                    </div>
                    <div className="dialogue-line">
                      <span className="dl-who system">System</span>
                      <span className="dl-text">Detects missing: potential, size, ensemble, timestep</span>
                    </div>
                    <div className="dialogue-line">
                      <span className="dl-who copilot">Copilot</span>
                      <span className="dl-text">&quot;Which interatomic potential should I use?&quot;</span>
                    </div>
                    <div className="dialogue-line">
                      <span className="dl-who copilot">Copilot</span>
                      <span className="dl-text">&quot;How many atoms should the simulation box contain?&quot;</span>
                    </div>
                    <div className="dialogue-line">
                      <span className="dl-who copilot">Copilot</span>
                      <span className="dl-text">&quot;Which ensemble — NVT or NPT?&quot;</span>
                    </div>
                  </div>
                </div>
                <div className="rq-body-right">
                  <div className="rq-body-label">How it will be evaluated</div>
                  <div className="eval-list">
                    <div className="eval-item">
                      <span className="eval-icon">✅</span>Simulation success / failure rate
                    </div>
                    <div className="eval-item">
                      <span className="eval-icon">💬</span>Number of clarification questions asked
                    </div>
                    <div className="eval-item">
                      <span className="eval-icon">↩️</span>Number of incorrect parameters detected
                    </div>
                    <div className="eval-item">
                      <span className="eval-icon">⏱️</span>Time required to reach a valid simulation
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RQ2 */}
            <div className="rq-card rq2-card">
              <div className="rq-card-top">
                <div className="rq-card-num">
                  <span className="rq-num-badge rq2">RQ 2</span>
                  <span className="rq-focus-label">Context Management</span>
                </div>
                <div className="rq-question-text">
                  &quot;How can an LLM-based Simulation Copilot maintain relevant conversational context across multiple
                  dialogue turns to ensure consistent and accurate simulation configurations?&quot;
                </div>
              </div>
              <div className="rq-body">
                <div className="rq-body-left">
                  <div className="rq-body-label">Multi-turn context example</div>
                  <div className="rq-example">
                    <div className="rq-example-label">A real multi-turn scenario</div>
                    <div className="dialogue-line">
                      <span className="dl-who user">User</span>
                      <span className="dl-text">&quot;Simulate copper at 500 K.&quot;</span>
                    </div>
                    <div className="dialogue-line">
                      <span className="dl-who copilot">Copilot</span>
                      <span className="dl-text">&quot;Which potential should I use?&quot;</span>
                    </div>
                    <div className="dialogue-line">
                      <span className="dl-who user">User</span>
                      <span className="dl-text">&quot;Use the EAM potential.&quot;</span>
                    </div>
                    <div className="dialogue-line">
                      <span className="dl-who copilot">Copilot</span>
                      <span className="dl-text">&quot;What simulation size?&quot;</span>
                    </div>
                    <div className="dialogue-line">
                      <span className="dl-who user">User</span>
                      <span className="dl-text">&quot;10,000 atoms.&quot;</span>
                    </div>
                    <div className="dialogue-line">
                      <span className="dl-who user">User</span>
                      <span className="dl-text">&quot;Now increase the temperature to 700 K.&quot;</span>
                    </div>
                  </div>
                  <div className="rq-problem-box">
                    <div className="pb-label">The Problem</div>
                    <p>
                      Will the LLM remember material = copper, potential = EAM, size = 10,000 atoms — or will it forget
                      them and generate an inconsistent configuration?
                    </p>
                  </div>
                </div>
                <div className="rq-body-right">
                  <div className="rq-body-label">What is being investigated</div>
                  <div className="invest-list">
                    <div className="invest-item">
                      <span className="invest-dot rq2-dot"></span>Whether the system retains previously confirmed
                      parameters across turns
                    </div>
                    <div className="invest-item">
                      <span className="invest-dot rq2-dot"></span>Whether only changed parameters are updated — not all
                      of them
                    </div>
                    <div className="invest-item">
                      <span className="invest-dot rq2-dot"></span>How to build a reliable context management mechanism
                    </div>
                  </div>
                  <div className="rq-body-label" style={{ marginTop: "1rem" }}>
                    How it will be evaluated
                  </div>
                  <div className="eval-list">
                    <div className="eval-item">
                      <span className="eval-icon">🎯</span>Parameter retention accuracy
                    </div>
                    <div className="eval-item">
                      <span className="eval-icon">📖</span>Context retrieval accuracy
                    </div>
                    <div className="eval-item">
                      <span className="eval-icon">🧹</span>Number of forgotten parameters
                    </div>
                    <div className="eval-item">
                      <span className="eval-icon">⚠️</span>Inconsistent configuration count
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RQ3 */}
            <div className="rq-card rq3-card">
              <div className="rq-card-top">
                <div className="rq-card-num">
                  <span className="rq-num-badge rq3">RQ 3</span>
                  <span className="rq-focus-label">Hallucination Prevention</span>
                </div>
                <div className="rq-question-text">
                  &quot;To what extent can retrieval-augmented generation (RAG) and parameter validation reduce
                  hallucinations in LLM-generated simulation configurations?&quot;
                </div>
              </div>
              <div className="rq-body">
                <div className="rq-body-left">
                  <div className="rq-body-label">What is being investigated</div>
                  <div className="rq-problem-box">
                    <div className="pb-label">The Hallucination Problem</div>
                    <p>
                      LLMs sometimes produce scientifically incorrect outputs that sound plausible — including
                      non-existent potentials, invalid LAMMPS commands, or fabricated simulation results.
                    </p>
                  </div>
                  <div className="invest-list">
                    <div className="invest-item">
                      <span className="invest-dot rq3-dot"></span>Generating non-existent material potentials
                    </div>
                    <div className="invest-item">
                      <span className="invest-dot rq3-dot"></span>Suggesting physically incorrect simulation parameters
                    </div>
                    <div className="invest-item">
                      <span className="invest-dot rq3-dot"></span>Producing invalid LAMMPS / COMSOL commands
                    </div>
                    <div className="invest-item">
                      <span className="invest-dot rq3-dot"></span>Reporting simulation results without execution
                    </div>
                  </div>
                </div>
                <div className="rq-body-right">
                  <div className="rq-body-label">How the system prevents this</div>
                  <div className="rq-solution-box">
                    <div className="pb-label">Prevention Strategy</div>
                    <p>
                      Retrieve from trusted documentation · Validate against predefined constraints · Check generated
                      commands · Ask rather than invent · Report only after real execution.
                    </p>
                  </div>
                  <div className="rq-body-label">How it will be evaluated</div>
                  <div className="eval-list">
                    <div className="eval-item">
                      <span className="eval-icon">🚫</span>Number of hallucinated parameters
                    </div>
                    <div className="eval-item">
                      <span className="eval-icon">🔧</span>Invalid simulation command rate
                    </div>
                    <div className="eval-item">
                      <span className="eval-icon">📚</span>Accuracy of retrieved information
                    </div>
                    <div className="eval-item">
                      <span className="eval-icon">🛡️</span>% of configs passing validation
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: RESEARCH GAPS ── */}
        {activeTab === "gaps" && (
          <div>
            <div className="tracker-toolbar">
              <div className="tracker-search-wrap">
                <div className="gap-intro-note">
                  Research gaps identified from the project specification and ongoing literature survey — directly
                  motivating our RQs and the <strong>&quot;Dialogue → Setup → Run → Analysis&quot;</strong> reference
                  workflow.
                </div>
                <div className="tracker-filter-pills">
                  {(["All", "RQ1", "RQ2", "RQ3", "Workflow"] as const).map((rq) => (
                    <button
                      key={rq}
                      type="button"
                      className={`filter-pill${gapFilter === rq ? " active" : ""}`}
                      onClick={() => setGapFilter(rq)}
                    >
                      {rq === "All" ? "All Gaps" : rq}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className="btn-add-week"
                onClick={() => setShowAddGap((prev) => !prev)}
              >
                {showAddGap ? "Cancel" : "+ Add Research Gap"}
              </button>
            </div>

            {showAddGap && (
              <form className="entry-form-card" onSubmit={handleAddGap}>
                <div className="entry-form-title">Document a New Research Gap</div>
                <div className="entry-form-grid">
                  <div className="entry-field full">
                    <label>Gap Title *</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g., Lack of unit consistency validation in LLM-generated FEM scripts"
                      value={newGap.title}
                      onChange={(e) => setNewGap({ ...newGap, title: e.target.value })}
                    />
                  </div>
                  <div className="entry-field">
                    <label>Linked Research Question</label>
                    <select
                      value={newGap.linkedRQ}
                      onChange={(e) => setNewGap({ ...newGap, linkedRQ: e.target.value as GapLinkRQ })}
                    >
                      <option value="RQ1">RQ1 — Clarification</option>
                      <option value="RQ2">RQ2 — Context Management</option>
                      <option value="RQ3">RQ3 — Hallucination</option>
                      <option value="Workflow">Workflow — Reproducibility</option>
                    </select>
                  </div>
                  <div className="entry-field">
                    <label>Status</label>
                    <select
                      value={newGap.status}
                      onChange={(e) => setNewGap({ ...newGap, status: e.target.value as GapStatus })}
                    >
                      <option value="Open Gap">Open Gap</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Addressed">Addressed</option>
                    </select>
                  </div>
                  <div className="entry-field full">
                    <label>Problem / Gap Description</label>
                    <textarea
                      rows={2}
                      placeholder="What is missing in existing systems or literature?"
                      value={newGap.description}
                      onChange={(e) => setNewGap({ ...newGap, description: e.target.value })}
                    />
                  </div>
                  <div className="entry-field">
                    <label>Evidence / Paper Source</label>
                    <input
                      type="text"
                      placeholder="Which paper(s) or project observation revealed this gap?"
                      value={newGap.evidenceOrSource}
                      onChange={(e) => setNewGap({ ...newGap, evidenceOrSource: e.target.value })}
                    />
                  </div>
                  <div className="entry-field">
                    <label>How Simulation Copilot Addresses It</label>
                    <input
                      type="text"
                      placeholder="Planned method or architectural solution..."
                      value={newGap.ourContribution}
                      onChange={(e) => setNewGap({ ...newGap, ourContribution: e.target.value })}
                    />
                  </div>
                </div>
                <div className="entry-form-actions">
                  <button type="button" className="tracker-util-btn" onClick={() => setShowAddGap(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-add-week">
                    Save Research Gap
                  </button>
                </div>
              </form>
            )}

            <div className="research-cards-list">
              {filteredGaps.map((g) => (
                <div key={g.id} className={`gap-card rq-${g.linkedRQ.toLowerCase()}`}>
                  <div className="rec-header">
                    <div className="rec-title-wrap">
                      <div className="gap-badges-row">
                        <span className="gap-code-pill">{g.code}</span>
                        <select
                          className="rec-tag-input"
                          value={g.linkedRQ}
                          onChange={(e) => updateGap(g.id, { linkedRQ: e.target.value as GapLinkRQ })}
                        >
                          <option value="RQ1">RQ1 · Clarification</option>
                          <option value="RQ2">RQ2 · Context</option>
                          <option value="RQ3">RQ3 · Hallucination</option>
                          <option value="Workflow">Workflow · Reproducibility</option>
                        </select>
                      </div>
                      <input
                        className="rec-title-input"
                        value={g.title}
                        placeholder="Gap title..."
                        onChange={(e) => updateGap(g.id, { title: e.target.value })}
                      />
                    </div>

                    <div className="rec-controls">
                      <select
                        className={`status-select gap-status-${g.status.toLowerCase().replace(/\s+/g, "-")}`}
                        value={g.status}
                        onChange={(e) => updateGap(g.id, { status: e.target.value as GapStatus })}
                      >
                        <option value="Open Gap">Open Gap</option>
                        <option value="Investigating">Investigating</option>
                        <option value="Addressed">Addressed</option>
                      </select>
                      <button type="button" className="btn-delete-week" onClick={() => deleteGap(g.id)}>
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="gap-desc-wrap">
                    <div className="rec-box-label red">⚠️ What Is Missing in Current Approaches</div>
                    <AutoResizeTextarea
                      className="rec-textarea"
                      value={g.description}
                      placeholder="Describe the research gap..."
                      onChange={(val) => updateGap(g.id, { description: val })}
                    />
                  </div>

                  <div className="rec-body-grid" style={{ marginTop: "0.85rem" }}>
                    <div className="rec-box">
                      <div className="rec-box-label blue">📖 Evidence / Source</div>
                      <AutoResizeTextarea
                        className="rec-textarea"
                        value={g.evidenceOrSource}
                        placeholder="Literature or empirical evidence..."
                        onChange={(val) => updateGap(g.id, { evidenceOrSource: val })}
                      />
                    </div>
                    <div className="rec-box">
                      <div className="rec-box-label green">🛠️ How Our Copilot Addresses It</div>
                      <AutoResizeTextarea
                        className="rec-textarea"
                        value={g.ourContribution}
                        placeholder="Proposed design or evaluation experiment..."
                        onChange={(val) => updateGap(g.id, { ourContribution: val })}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 3: LITERATURE & SURVEY TAXONOMY (SYNCED WITH TRACKER) ── */}
        {activeTab === "literature" && (
          <div>
            {/* SURVEY TAXONOMY MATRIX (FROM PDF SEMESTER 2) */}
            <div className="taxonomy-box">
              <div className="taxonomy-head">
                <div>
                  <div className="section-label" style={{ marginBottom: "0.25rem" }}>
                    Semester 2 Survey Taxonomy
                  </div>
                  <h3 className="eval-h3" style={{ marginBottom: "0.25rem" }}>
                    7 Core Literature Dimensions
                  </h3>
                  <p className="taxonomy-sub">
                    Click any dimension to filter your studied papers below. Papers added here automatically sync with
                    your <Link href="/tracker">Tracker</Link>.
                  </p>
                </div>
                {paperSearch && (
                  <button
                    type="button"
                    className="tracker-util-btn"
                    onClick={() => setPaperSearch("")}
                  >
                    Clear Filter
                  </button>
                )}
              </div>

              <div className="taxonomy-grid">
                {TAXONOMY_DIMENSIONS.map((dim) => {
                  const matchedCount = papers.filter(
                    (p) =>
                      p.topic.toLowerCase().includes(dim.key.toLowerCase()) ||
                      p.title.toLowerCase().includes(dim.key.toLowerCase()) ||
                      p.keyInputs.toLowerCase().includes(dim.key.toLowerCase())
                  ).length;
                  const isSelected = paperSearch.toLowerCase() === dim.key.toLowerCase();
                  return (
                    <button
                      key={dim.key}
                      type="button"
                      className={`taxonomy-card${isSelected ? " active" : ""}`}
                      onClick={() => setPaperSearch(isSelected ? "" : dim.key)}
                    >
                      <div className="tax-top">
                        <span className="tax-title">{dim.title}</span>
                        <span className="tax-count">{matchedCount}</span>
                      </div>
                      <span className="tax-hint">{dim.hint}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SYNCED PAPERS LIST */}
            <div className="tracker-toolbar">
              <div className="tracker-search-wrap">
                <input
                  type="search"
                  className="tracker-search"
                  placeholder="Search studied papers by title, author, topic, or key inputs..."
                  value={paperSearch}
                  onChange={(e) => setPaperSearch(e.target.value)}
                />
                <div className="tracker-filter-pills">
                  {(["All", "To Read", "Reading", "Studied", "Key Reference"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={`filter-pill${paperFilter === status ? " active" : ""}`}
                      onClick={() => setPaperFilter(status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className="btn-add-week"
                onClick={() => setShowAddPaper((prev) => !prev)}
              >
                {showAddPaper ? "Cancel" : "+ Add Paper"}
              </button>
            </div>

            {showAddPaper && (
              <form className="entry-form-card" onSubmit={handleAddPaper}>
                <div className="entry-form-title">Add Studied Paper to Literature Survey</div>
                <div className="entry-form-grid">
                  <div className="entry-field full">
                    <label>Paper Title *</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g., ChemCrow / LLM-based Simulation Agents..."
                      value={newPaper.title}
                      onChange={(e) => setNewPaper({ ...newPaper, title: e.target.value })}
                    />
                  </div>
                  <div className="entry-field">
                    <label>Authors &amp; Year</label>
                    <input
                      type="text"
                      placeholder="e.g., Bran et al., 2024"
                      value={newPaper.authorsYear}
                      onChange={(e) => setNewPaper({ ...newPaper, authorsYear: e.target.value })}
                    />
                  </div>
                  <div className="entry-field">
                    <label>Taxonomy / Topic Tag</label>
                    <input
                      type="text"
                      placeholder="e.g., RAG, Clarification, Simulator, Validation"
                      value={newPaper.topic}
                      onChange={(e) => setNewPaper({ ...newPaper, topic: e.target.value })}
                    />
                  </div>
                  <div className="entry-field">
                    <label>Status</label>
                    <select
                      value={newPaper.status}
                      onChange={(e) => setNewPaper({ ...newPaper, status: e.target.value as PaperStatus })}
                    >
                      <option value="To Read">To Read</option>
                      <option value="Reading">Reading</option>
                      <option value="Studied">Studied</option>
                      <option value="Key Reference">Key Reference</option>
                    </select>
                  </div>
                  <div className="entry-field">
                    <label>Paper Link / DOI</label>
                    <input
                      type="url"
                      placeholder="https://arxiv.org/abs/..."
                      value={newPaper.url}
                      onChange={(e) => setNewPaper({ ...newPaper, url: e.target.value })}
                    />
                  </div>
                  <div className="entry-field full">
                    <label>Key Inputs / Takeaways Got From This Paper</label>
                    <textarea
                      rows={3}
                      placeholder="Key methods, findings, or gaps identified in this paper..."
                      value={newPaper.keyInputs}
                      onChange={(e) => setNewPaper({ ...newPaper, keyInputs: e.target.value })}
                    />
                  </div>
                  <div className="entry-field full">
                    <label>How It Connects to Our RQs / System</label>
                    <textarea
                      rows={2}
                      placeholder="Which RQ or module does this paper inform?"
                      value={newPaper.howToUse}
                      onChange={(e) => setNewPaper({ ...newPaper, howToUse: e.target.value })}
                    />
                  </div>
                </div>
                <div className="entry-form-actions">
                  <button type="button" className="tracker-util-btn" onClick={() => setShowAddPaper(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-add-week">
                    Save Paper
                  </button>
                </div>
              </form>
            )}

            {filteredPapers.length === 0 ? (
              <div className="tracker-empty">
                <div className="te-icon">📚</div>
                <h3>{papers.length === 0 ? "No literature entries yet" : "No matching papers"}</h3>
                <p>
                  {papers.length === 0
                    ? "Log papers you study for your Semester 1 proposal and Semester 2 survey. Anything you add here also appears automatically in your Tracker."
                    : "Try clearing your search or taxonomy filter."}
                </p>
                {papers.length === 0 && (
                  <button type="button" className="btn-add-week" onClick={() => setShowAddPaper(true)}>
                    + Add Your First Paper
                  </button>
                )}
              </div>
            ) : (
              <div className="research-cards-list">
                {filteredPapers.map((p) => (
                  <div key={p.id} className="research-entry-card">
                    <div className="rec-header">
                      <div className="rec-title-wrap">
                        <input
                          className="rec-title-input"
                          value={p.title}
                          placeholder="Paper title..."
                          onChange={(e) => updatePaper(p.id, { title: e.target.value })}
                        />
                        <div className="rec-meta-row">
                          <input
                            className="rec-meta-input"
                            value={p.authorsYear}
                            placeholder="Authors & Year"
                            onChange={(e) => updatePaper(p.id, { authorsYear: e.target.value })}
                          />
                          <input
                            className="rec-tag-input"
                            value={p.topic}
                            placeholder="Topic tag"
                            onChange={(e) => updatePaper(p.id, { topic: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="rec-controls">
                        <select
                          className={`status-select status-${p.status.toLowerCase().replace(/\s+/g, "-")}`}
                          value={p.status}
                          onChange={(e) => updatePaper(p.id, { status: e.target.value as PaperStatus })}
                        >
                          <option value="To Read">To Read</option>
                          <option value="Reading">Reading</option>
                          <option value="Studied">Studied</option>
                          <option value="Key Reference">Key Reference</option>
                        </select>
                        {p.url && (
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noreferrer"
                            className="tracker-util-btn"
                          >
                            ↗ Open
                          </a>
                        )}
                        <button type="button" className="btn-delete-week" onClick={() => deletePaper(p.id)}>
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="rec-body-grid">
                      <div className="rec-box">
                        <div className="rec-box-label blue">💡 Key Inputs &amp; Takeaways</div>
                        <AutoResizeTextarea
                          className="rec-textarea"
                          value={p.keyInputs}
                          placeholder="Key takeaways..."
                          onChange={(val) => updatePaper(p.id, { keyInputs: val })}
                        />
                      </div>
                      <div className="rec-box">
                        <div className="rec-box-label green">🔗 Relevance to RQs / Copilot</div>
                        <AutoResizeTextarea
                          className="rec-textarea"
                          value={p.howToUse}
                          placeholder="How this informs our design..."
                          onChange={(val) => updatePaper(p.id, { howToUse: val })}
                        />
                      </div>
                    </div>

                    <div className="rec-footer-row">
                      <input
                        className="rec-url-input"
                        type="url"
                        value={p.url}
                        placeholder="Paper URL / DOI (https://...)"
                        onChange={(e) => updatePaper(p.id, { url: e.target.value })}
                      />
                      <span className="rec-date">Added {p.addedDate}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* BOTTOM NAVIGATION */}
        <div className="page-next-bar" style={{ marginTop: "2.75rem" }}>
          <div className="page-next-meta">
            <span className="page-next-kicker">Explore Prototype</span>
            <span className="page-next-sub">Return to the project overview or test the Live Simulation Copilot</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link href="/tracker" className="page-prev-btn">
              <span aria-hidden="true">←</span>
              <span>Tracker</span>
            </Link>
            <Link href="/demo" className="page-next-btn">
              <span>Try Live Demo</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
