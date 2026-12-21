"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AutoResizeTextarea } from "./AutoResizeTextarea";
import {
  EMPTY_ARRAY_JSON,
  makeId,
  PAPERS_KEY,
  useLocalStore,
  type PaperEntry,
  type PaperStatus,
} from "@/lib/researchStore";

interface WeekEntry {
  id: number;
  title: string;
  date: string;
  done: string[];
  doing?: string[];
  plan: string[];
  blockers: string[];
  milestone: string;
}

type ExternalCategory =
  | "Open-Source Baseline"
  | "Related Copilot"
  | "Simulator Benchmark"
  | "External Research";

type ExternalStatus = "Queued" | "Running" | "Completed" | "Evaluated";

interface ExternalProjectEntry {
  id: string;
  name: string;
  sourceOrAuthor: string;
  category: ExternalCategory;
  status: ExternalStatus;
  repoUrl: string;
  setupNotes: string;
  findings: string;
  addedDate: string;
}

interface FocusState {
  activeSemester: number;
  currentFocus: string;
  nextMilestone: string;
}

type TrackerTab = "progress" | "papers" | "projects";

const WEEKS_KEY = "simcopilot_tracker_v1";
const FOCUS_KEY = "simcopilot_focus_v1";
const PROJECTS_KEY = "simcopilot_projects_v1";

const DEFAULT_WEEKS: WeekEntry[] = [
  {
    id: 1,
    title: "Interview Preparation & Project Understanding",
    date: "October 2026",
    done: [
      "Read and understood full project description (PDF)",
      "Created hand-written study notes (4 pages)",
      "Built this proof-of-concept website",
      "Implemented live Gemini-powered chatbot demo",
      "Attended admission interview",
    ],
    doing: [],
    plan: [
      "Begin literature review on LLMs in engineering",
      "Study RAG pipelines and vector databases",
      "Meet supervisor Prof. Dr. Schröder",
      "Define research questions and hypotheses",
      "Explore LAMMPS documentation basics",
    ],
    blockers: [
      "Which simulation tool to use — LAMMPS or COMSOL?",
      "Access to HPC cluster — how to request?",
      "What existing domain ontologies are available?",
    ],
    milestone: "Admission interview completed ✓",
  },
];

const DEFAULT_FOCUS: FocusState = {
  activeSemester: 1,
  currentFocus: "",
  nextMilestone: "",
};

const SEMESTER_ROADMAP = [
  {
    sem: 1,
    title: "Research Proposal",
    desc: "Literature review, research questions, methodology, baseline definition",
  },
  {
    sem: 2,
    title: "Literature Survey",
    desc: "Systematic review, taxonomy, identify research gaps",
  },
  {
    sem: 3,
    title: "Research Paper",
    desc: "Working prototype, benchmark evaluation, compare approaches",
  },
  {
    sem: 4,
    title: "Master's Thesis",
    desc: "Full evaluation, user studies, thesis, colloquium",
  },
];

const DEFAULT_WEEKS_JSON = JSON.stringify(DEFAULT_WEEKS);
const DEFAULT_FOCUS_JSON = JSON.stringify(DEFAULT_FOCUS);

export function TrackerSection() {
  const [activeTab, setActiveTab] = useState<TrackerTab>("progress");
  const [weeks, setWeeks] = useLocalStore<WeekEntry[]>(WEEKS_KEY, DEFAULT_WEEKS, DEFAULT_WEEKS_JSON);
  const [focus, setFocus] = useLocalStore<FocusState>(FOCUS_KEY, DEFAULT_FOCUS, DEFAULT_FOCUS_JSON);
  const [papers, setPapers] = useLocalStore<PaperEntry[]>(PAPERS_KEY, [], EMPTY_ARRAY_JSON);
  const [projects, setProjects] = useLocalStore<ExternalProjectEntry[]>(PROJECTS_KEY, [], EMPTY_ARRAY_JSON);

  // Papers UI state
  const [showAddPaper, setShowAddPaper] = useState(false);
  const [paperSearch, setPaperSearch] = useState("");
  const [paperFilter, setPaperFilter] = useState<PaperStatus | "All">("All");
  const [newPaper, setNewPaper] = useState<Omit<PaperEntry, "id" | "addedDate">>({
    title: "",
    authorsYear: "",
    topic: "",
    status: "Studied",
    url: "",
    keyInputs: "",
    howToUse: "",
  });

  // External Projects UI state
  const [showAddProject, setShowAddProject] = useState(false);
  const [projectSearch, setProjectSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState<ExternalStatus | "All">("All");
  const [newProject, setNewProject] = useState<Omit<ExternalProjectEntry, "id" | "addedDate">>({
    name: "",
    sourceOrAuthor: "",
    category: "Open-Source Baseline",
    status: "Running",
    repoUrl: "",
    setupNotes: "",
    findings: "",
  });

  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      if (!localStorage.getItem(WEEKS_KEY)) {
        localStorage.setItem(WEEKS_KEY, DEFAULT_WEEKS_JSON);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // ── Weekly Log handlers ──
  const updateWeekField = (wi: number, field: "title" | "date" | "milestone", val: string) => {
    setWeeks(weeks.map((w, idx) => (idx === wi ? { ...w, [field]: val } : w)));
  };

  const updateWeekItem = (wi: number, type: "done" | "doing" | "plan" | "blockers", ii: number, val: string) => {
    setWeeks(
      weeks.map((w, idx) => {
        if (idx !== wi) return w;
        const arr = [...(w[type] || [])];
        arr[ii] = val;
        return { ...w, [type]: arr };
      })
    );
  };

  const addWeekItem = (wi: number, type: "done" | "doing" | "plan" | "blockers") => {
    setWeeks(
      weeks.map((w, idx) => {
        if (idx !== wi) return w;
        return { ...w, [type]: [...(w[type] || []), ""] };
      })
    );
    setTimeout(() => {
      const card = document.getElementById(`week-card-${wi}`);
      if (!card) return;
      const col = card.querySelector(`[data-col="${type}"]`);
      const tas = col?.querySelectorAll<HTMLTextAreaElement>(".item-text");
      if (tas && tas.length) tas[tas.length - 1].focus();
    }, 50);
  };

  const removeWeekItem = (wi: number, type: "done" | "doing" | "plan" | "blockers", ii: number) => {
    setWeeks(
      weeks.map((w, idx) => {
        if (idx !== wi) return w;
        const arr = [...(w[type] || [])];
        arr.splice(ii, 1);
        return { ...w, [type]: arr };
      })
    );
  };

  const deleteWeek = (wi: number) => {
    if (!window.confirm("Delete this week entry?")) return;
    const next = [...weeks];
    next.splice(wi, 1);
    setWeeks(next);
  };

  const addWeek = () => {
    const newId = weeks.length > 0 ? Math.max(...weeks.map((w) => w.id)) + 1 : 1;
    setWeeks([
      ...weeks,
      {
        id: newId,
        title: `Week ${newId} — Title`,
        date: "November 2026",
        done: [],
        doing: [],
        plan: [],
        blockers: [],
        milestone: "",
      },
    ]);
    setTimeout(() => {
      const last = document.querySelector("#weeklyLog .week-card:last-child");
      if (last) last.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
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

  // ── External Project handlers ──
  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name.trim()) return;
    const entry: ExternalProjectEntry = {
      ...newProject,
      id: makeId("proj"),
      addedDate: new Date().toLocaleDateString("en-GB", { month: "short", year: "numeric" }),
    };
    setProjects([entry, ...projects]);
    setNewProject({
      name: "",
      sourceOrAuthor: "",
      category: "Open-Source Baseline",
      status: "Running",
      repoUrl: "",
      setupNotes: "",
      findings: "",
    });
    setShowAddProject(false);
  };

  const updateProject = (id: string, patch: Partial<ExternalProjectEntry>) => {
    setProjects(projects.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const deleteProject = (id: string) => {
    if (!window.confirm("Delete this project run entry?")) return;
    setProjects(projects.filter((p) => p.id !== id));
  };

  // ── Backup Export / Import ──
  const exportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      weeks,
      focus,
      papers,
      projects,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `simcopilot-research-tracker-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || "{}"));
        if (Array.isArray(data.weeks)) setWeeks(data.weeks);
        if (data.focus && typeof data.focus === "object") setFocus(data.focus);
        if (Array.isArray(data.papers)) setPapers(data.papers);
        if (Array.isArray(data.projects)) setProjects(data.projects);
      } catch {
        window.alert("Invalid backup JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const filteredPapers = papers.filter((p) => {
    const matchesFilter = paperFilter === "All" || p.status === paperFilter;
    const q = paperSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.authorsYear.toLowerCase().includes(q) ||
      p.topic.toLowerCase().includes(q) ||
      p.keyInputs.toLowerCase().includes(q) ||
      p.howToUse.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const filteredProjects = projects.filter((p) => {
    const matchesFilter = projectFilter === "All" || p.status === projectFilter;
    const q = projectSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sourceOrAuthor.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.setupNotes.toLowerCase().includes(q) ||
      p.findings.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const renderCol = (
    wi: number,
    type: "done" | "doing" | "plan" | "blockers",
    items: string[] | undefined,
    iconChar: string,
    labelText: string,
    labelCls: "done" | "doing" | "plan" | "block"
  ) => (
    <div className="week-col" data-col={type}>
      <div className={`col-label ${labelCls}`}>
        {labelCls === "done" ? "✓ " : labelCls === "doing" ? "⚡ " : labelCls === "plan" ? "→ " : "⚠ "}
        {labelText.toUpperCase()}
      </div>
      <div className="col-items">
        {(items || []).map((text, ii) => (
          <div key={ii} className={`col-item ${labelCls}`}>
            <span className="item-icon">{iconChar}</span>
            <AutoResizeTextarea
              className="item-text"
              value={text}
              placeholder="Enter item..."
              onChange={(val) => updateWeekItem(wi, type, ii, val)}
            />
            <button
              type="button"
              className="btn-remove-item"
              aria-label="Remove item"
              onClick={() => removeWeekItem(wi, type, ii)}
            >
              &times;
            </button>
          </div>
        ))}
      </div>
      <button type="button" className="btn-add-item" onClick={() => addWeekItem(wi, type)}>
        + Add item
      </button>
    </div>
  );

  return (
    <div id="tracker" className="tracker-page-wrap">
      <div className="tracker-page">
        {/* TOP HEADER */}
        <div className="tracker-header">
          <div>
            <div className="section-label">Research Workspace</div>
            <h2>Research Progress &amp; Literature Tracker</h2>
            <p>
              Track weekly progress (done, active, future), studied papers &amp; insights, and external project runs —
              saved automatically in your browser.
            </p>
          </div>
          <div className="tracker-header-actions">
            <button type="button" className="tracker-util-btn" onClick={exportBackup} title="Download JSON backup">
              ⬇ Export Backup
            </button>
            <button
              type="button"
              className="tracker-util-btn"
              onClick={() => importInputRef.current?.click()}
              title="Restore from JSON backup"
            >
              ⬆ Import
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              style={{ display: "none" }}
              onChange={importBackup}
            />
          </div>
        </div>

        {/* SUMMARY METRICS */}
        <div className="tracker-stats-grid">
          <div className="tracker-stat-card">
            <span className="ts-label">Active Stage</span>
            <span className="ts-val blue">Semester {focus.activeSemester}</span>
            <span className="ts-sub">
              {SEMESTER_ROADMAP.find((s) => s.sem === focus.activeSemester)?.title || "Research Proposal"}
            </span>
          </div>
          <div className="tracker-stat-card">
            <span className="ts-label">Weekly Logs</span>
            <span className="ts-val green">{weeks.length}</span>
            <span className="ts-sub">
              {weeks.reduce((acc, w) => acc + (w.done?.length || 0), 0)} completed tasks
            </span>
          </div>
          <div className="tracker-stat-card">
            <span className="ts-label">Papers Studied</span>
            <span className="ts-val teal">{papers.length}</span>
            <span className="ts-sub">
              {papers.filter((p) => p.status === "Studied" || p.status === "Key Reference").length} reviewed
            </span>
          </div>
          <div className="tracker-stat-card">
            <span className="ts-label">External Projects</span>
            <span className="ts-val purple">{projects.length}</span>
            <span className="ts-sub">
              {projects.filter((p) => p.status === "Completed" || p.status === "Evaluated").length} evaluated
            </span>
          </div>
        </div>

        {/* WORKSPACE TABS */}
        <div className="tracker-tabs" role="tablist" aria-label="Research Tracker Sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "progress"}
            className={`tracker-tab${activeTab === "progress" ? " active" : ""}`}
            onClick={() => setActiveTab("progress")}
          >
            <span>📅 Progress &amp; Roadmap</span>
            <span className="tab-count">{weeks.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "papers"}
            className={`tracker-tab${activeTab === "papers" ? " active" : ""}`}
            onClick={() => setActiveTab("papers")}
          >
            <span>📚 Literature &amp; Papers</span>
            <span className="tab-count">{papers.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "projects"}
            className={`tracker-tab${activeTab === "projects" ? " active" : ""}`}
            onClick={() => setActiveTab("projects")}
          >
            <span>🧪 Other Projects &amp; Runs</span>
            <span className="tab-count">{projects.length}</span>
          </button>
        </div>

        {/* ── TAB 1: PROGRESS & ROADMAP ── */}
        {activeTab === "progress" && (
          <div>
            {/* CURRENT ACTIVE FOCUS */}
            <div className="focus-banner">
              <div className="focus-banner-col">
                <label className="focus-label" htmlFor="currentFocusInput">
                  ⚡ Currently Working On
                </label>
                <AutoResizeTextarea
                  className="focus-input"
                  value={focus.currentFocus}
                  placeholder="Write what you are working on right now (e.g., Reading RAG for engineering papers, preparing Semester 1 proposal)..."
                  onChange={(val) => setFocus({ ...focus, currentFocus: val })}
                />
              </div>
              <div className="focus-banner-col">
                <label className="focus-label future" htmlFor="nextMilestoneInput">
                  🎯 Upcoming / Future Focus
                </label>
                <AutoResizeTextarea
                  className="focus-input"
                  value={focus.nextMilestone}
                  placeholder="Next major deliverable or goal (e.g., Finalize research questions with Prof. Schröder)..."
                  onChange={(val) => setFocus({ ...focus, nextMilestone: val })}
                />
              </div>
            </div>

            {/* 4-SEMESTER ROADMAP */}
            <div className="roadmap-box">
              <div className="roadmap-top">
                <div className="roadmap-label" style={{ marginBottom: 0 }}>
                  4-Semester Roadmap
                </div>
                <span className="roadmap-hint">Click a semester to set as current stage</span>
              </div>
              <div className="roadmap-grid">
                {SEMESTER_ROADMAP.map((s) => {
                  const isActive = focus.activeSemester === s.sem;
                  return (
                    <button
                      key={s.sem}
                      type="button"
                      className={`roadmap-card${isActive ? " active-sem" : ""}`}
                      onClick={() => setFocus({ ...focus, activeSemester: s.sem })}
                    >
                      <div className="rm-num">
                        Semester {s.sem}
                        {isActive ? " — Now" : ""}
                      </div>
                      <div className="rm-title">{s.title}</div>
                      <div className="rm-desc">{s.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* WEEKLY LOG */}
            <div className="weekly-log-top">
              <div className="weekly-log-label" style={{ marginBottom: 0 }}>
                Weekly Log
              </div>
              <button type="button" className="btn-add-week" onClick={addWeek}>
                + Add Week
              </button>
            </div>

            <div id="weeklyLog">
              {weeks.map((w, wi) => (
                <div key={w.id} className="week-card" id={`week-card-${wi}`}>
                  <div className="week-card-header">
                    <span className="week-badge">WEEK {w.id}</span>
                    <input
                      className="week-title-input"
                      value={w.title}
                      placeholder="Week title..."
                      onChange={(e) => updateWeekField(wi, "title", e.target.value)}
                    />
                    <input
                      className="week-date-input"
                      value={w.date}
                      placeholder="Month Year"
                      onChange={(e) => updateWeekField(wi, "date", e.target.value)}
                    />
                    <button type="button" className="btn-delete-week" onClick={() => deleteWeek(wi)}>
                      Delete
                    </button>
                  </div>

                  <div className="week-cols-4">
                    {renderCol(wi, "done", w.done, "✓", "Done", "done")}
                    {renderCol(wi, "doing", w.doing, "⚡", "Currently Doing", "doing")}
                    {renderCol(wi, "plan", w.plan, "→", "Future / Plan", "plan")}
                    {renderCol(wi, "blockers", w.blockers, "?", "Blockers & Questions", "block")}
                  </div>

                  <div className="milestone-note">
                    <AutoResizeTextarea
                      value={w.milestone || ""}
                      placeholder="Milestone / key achievement this week..."
                      onChange={(val) => updateWeekField(wi, "milestone", val)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 2: LITERATURE & PAPERS STUDIED ── */}
        {activeTab === "papers" && (
          <div>
            <div className="tracker-toolbar">
              <div className="tracker-search-wrap">
                <input
                  type="search"
                  className="tracker-search"
                  placeholder="Search papers by title, author, topic, or takeaways..."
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
                <div className="entry-form-title">Log a Studied Research Paper</div>
                <div className="entry-form-grid">
                  <div className="entry-field full">
                    <label>Paper Title *</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g., Retrieval-Augmented Generation for Engineering Simulation..."
                      value={newPaper.title}
                      onChange={(e) => setNewPaper({ ...newPaper, title: e.target.value })}
                    />
                  </div>
                  <div className="entry-field">
                    <label>Authors &amp; Year</label>
                    <input
                      type="text"
                      placeholder="e.g., Smith et al., 2025"
                      value={newPaper.authorsYear}
                      onChange={(e) => setNewPaper({ ...newPaper, authorsYear: e.target.value })}
                    />
                  </div>
                  <div className="entry-field">
                    <label>Topic / Tag</label>
                    <input
                      type="text"
                      placeholder="e.g., RAG, Tool Calling, LAMMPS, Ontology"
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
                      placeholder="What methods, metrics, prompts, or ideas did you learn from this paper?"
                      value={newPaper.keyInputs}
                      onChange={(e) => setNewPaper({ ...newPaper, keyInputs: e.target.value })}
                    />
                  </div>
                  <div className="entry-field full">
                    <label>How I Will Use It in Simulation Copilot</label>
                    <textarea
                      rows={2}
                      placeholder="Where does this fit into our proposal, prototype, or evaluation?"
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
                    Save Paper Note
                  </button>
                </div>
              </form>
            )}

            {filteredPapers.length === 0 ? (
              <div className="tracker-empty">
                <div className="te-icon">📚</div>
                <h3>{papers.length === 0 ? "No papers logged yet" : "No matching papers"}</h3>
                <p>
                  {papers.length === 0
                    ? "Track every research paper you read — store its link, topic, key inputs/takeaways, and how it helps your Simulation Copilot."
                    : "Try clearing your search or switching the status filter."}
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
                            placeholder="Topic tag (e.g. RAG)"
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
                            title="Open paper link"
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
                        <div className="rec-box-label blue">💡 Key Inputs &amp; Takeaways From Paper</div>
                        <AutoResizeTextarea
                          className="rec-textarea"
                          value={p.keyInputs}
                          placeholder="Summarize key findings, datasets, architectures, or ideas extracted..."
                          onChange={(val) => updatePaper(p.id, { keyInputs: val })}
                        />
                      </div>
                      <div className="rec-box">
                        <div className="rec-box-label green">🔗 Application in Our Project</div>
                        <AutoResizeTextarea
                          className="rec-textarea"
                          value={p.howToUse}
                          placeholder="How will you apply this input in Simulation Copilot?"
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

        {/* ── TAB 3: OTHER RESEARCH PROJECTS & RUNS ── */}
        {activeTab === "projects" && (
          <div>
            <div className="tracker-toolbar">
              <div className="tracker-search-wrap">
                <input
                  type="search"
                  className="tracker-search"
                  placeholder="Search external projects, authors, setups, or findings..."
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                />
                <div className="tracker-filter-pills">
                  {(["All", "Queued", "Running", "Completed", "Evaluated"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={`filter-pill${projectFilter === status ? " active" : ""}`}
                      onClick={() => setProjectFilter(status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className="btn-add-week"
                onClick={() => setShowAddProject((prev) => !prev)}
              >
                {showAddProject ? "Cancel" : "+ Add Project / Run"}
              </button>
            </div>

            {showAddProject && (
              <form className="entry-form-card" onSubmit={handleAddProject}>
                <div className="entry-form-title">Log Another Research Project or Baseline Run</div>
                <div className="entry-form-grid">
                  <div className="entry-field full">
                    <label>Project / Repository Name *</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g., LAMMPS-Agent Baseline / ChemCrow / Materials Copilot Repo"
                      value={newProject.name}
                      onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    />
                  </div>
                  <div className="entry-field">
                    <label>Author / Research Group</label>
                    <input
                      type="text"
                      placeholder="e.g., Lab / GitHub Author / Paper Team"
                      value={newProject.sourceOrAuthor}
                      onChange={(e) => setNewProject({ ...newProject, sourceOrAuthor: e.target.value })}
                    />
                  </div>
                  <div className="entry-field">
                    <label>Category</label>
                    <select
                      value={newProject.category}
                      onChange={(e) =>
                        setNewProject({ ...newProject, category: e.target.value as ExternalCategory })
                      }
                    >
                      <option value="Open-Source Baseline">Open-Source Baseline</option>
                      <option value="Related Copilot">Related Copilot</option>
                      <option value="Simulator Benchmark">Simulator Benchmark</option>
                      <option value="External Research">External Research</option>
                    </select>
                  </div>
                  <div className="entry-field">
                    <label>Run Status</label>
                    <select
                      value={newProject.status}
                      onChange={(e) => setNewProject({ ...newProject, status: e.target.value as ExternalStatus })}
                    >
                      <option value="Queued">Queued</option>
                      <option value="Running">Running</option>
                      <option value="Completed">Completed</option>
                      <option value="Evaluated">Evaluated</option>
                    </select>
                  </div>
                  <div className="entry-field">
                    <label>Repository / Reference URL</label>
                    <input
                      type="url"
                      placeholder="https://github.com/..."
                      value={newProject.repoUrl}
                      onChange={(e) => setNewProject({ ...newProject, repoUrl: e.target.value })}
                    />
                  </div>
                  <div className="entry-field full">
                    <label>Setup, Environment &amp; Configuration Notes</label>
                    <textarea
                      rows={3}
                      placeholder="Models used, Python dependencies, simulator version, hardware/HPC settings, commands..."
                      value={newProject.setupNotes}
                      onChange={(e) => setNewProject({ ...newProject, setupNotes: e.target.value })}
                    />
                  </div>
                  <div className="entry-field full">
                    <label>Results, Strengths, Limitations &amp; Comparison to Our Copilot</label>
                    <textarea
                      rows={3}
                      placeholder="What worked? Where did it fail or hallucinate? What should we improve in our own design?"
                      value={newProject.findings}
                      onChange={(e) => setNewProject({ ...newProject, findings: e.target.value })}
                    />
                  </div>
                </div>
                <div className="entry-form-actions">
                  <button type="button" className="tracker-util-btn" onClick={() => setShowAddProject(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-add-week">
                    Save Project Run
                  </button>
                </div>
              </form>
            )}

            {filteredProjects.length === 0 ? (
              <div className="tracker-empty">
                <div className="te-icon">🧪</div>
                <h3>{projects.length === 0 ? "No external projects logged yet" : "No matching project runs"}</h3>
                <p>
                  {projects.length === 0
                    ? "Whenever you run or test someone else's research repo, simulator benchmark, or baseline agent, log its setup, results, and takeaways here."
                    : "Try clearing your search or switching the status filter."}
                </p>
                {projects.length === 0 && (
                  <button type="button" className="btn-add-week" onClick={() => setShowAddProject(true)}>
                    + Add Your First External Project
                  </button>
                )}
              </div>
            ) : (
              <div className="research-cards-list">
                {filteredProjects.map((proj) => (
                  <div key={proj.id} className="research-entry-card project-accent">
                    <div className="rec-header">
                      <div className="rec-title-wrap">
                        <input
                          className="rec-title-input"
                          value={proj.name}
                          placeholder="Project / repo name..."
                          onChange={(e) => updateProject(proj.id, { name: e.target.value })}
                        />
                        <div className="rec-meta-row">
                          <input
                            className="rec-meta-input"
                            value={proj.sourceOrAuthor}
                            placeholder="Author / Group"
                            onChange={(e) => updateProject(proj.id, { sourceOrAuthor: e.target.value })}
                          />
                          <select
                            className="rec-cat-select"
                            value={proj.category}
                            onChange={(e) =>
                              updateProject(proj.id, { category: e.target.value as ExternalCategory })
                            }
                          >
                            <option value="Open-Source Baseline">Open-Source Baseline</option>
                            <option value="Related Copilot">Related Copilot</option>
                            <option value="Simulator Benchmark">Simulator Benchmark</option>
                            <option value="External Research">External Research</option>
                          </select>
                        </div>
                      </div>

                      <div className="rec-controls">
                        <select
                          className={`status-select status-${proj.status.toLowerCase()}`}
                          value={proj.status}
                          onChange={(e) => updateProject(proj.id, { status: e.target.value as ExternalStatus })}
                        >
                          <option value="Queued">Queued</option>
                          <option value="Running">Running</option>
                          <option value="Completed">Completed</option>
                          <option value="Evaluated">Evaluated</option>
                        </select>
                        {proj.repoUrl && (
                          <a
                            href={proj.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="tracker-util-btn"
                            title="Open repository link"
                          >
                            ↗ Repo
                          </a>
                        )}
                        <button type="button" className="btn-delete-week" onClick={() => deleteProject(proj.id)}>
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="rec-body-grid">
                      <div className="rec-box">
                        <div className="rec-box-label blue">⚙️ Setup &amp; Environment</div>
                        <AutoResizeTextarea
                          className="rec-textarea"
                          value={proj.setupNotes}
                          placeholder="Models, dependencies, dataset, simulator commands..."
                          onChange={(val) => updateProject(proj.id, { setupNotes: val })}
                        />
                      </div>
                      <div className="rec-box">
                        <div className="rec-box-label purple">📊 Findings &amp; Comparison</div>
                        <AutoResizeTextarea
                          className="rec-textarea"
                          value={proj.findings}
                          placeholder="Outputs, error cases, performance vs. our approach..."
                          onChange={(val) => updateProject(proj.id, { findings: val })}
                        />
                      </div>
                    </div>

                    <div className="rec-footer-row">
                      <input
                        className="rec-url-input"
                        type="url"
                        value={proj.repoUrl}
                        placeholder="Repository / Project URL (https://...)"
                        onChange={(e) => updateProject(proj.id, { repoUrl: e.target.value })}
                      />
                      <span className="rec-date">Added {proj.addedDate}</span>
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
            <span className="page-next-kicker">Next Section</span>
            <span className="page-next-sub">Detailed research questions, example dialogues, and evaluation plan</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link href="/notes" className="page-prev-btn">
              <span aria-hidden="true">←</span>
              <span>Notes</span>
            </Link>
            <Link href="/research-questions" className="page-next-btn">
              <span>Continue to Research Qs</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
