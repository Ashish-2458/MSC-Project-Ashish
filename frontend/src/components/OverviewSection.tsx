import Link from "next/link";

const CAPABILITIES = [
  {
    num: "01",
    icon: "🧠",
    tone: "purple",
    title: "Natural Language Input",
    desc: "Users describe simulation tasks in plain language — no knowledge of input syntax or parameter names required.",
  },
  {
    num: "02",
    icon: "❓",
    tone: "amber",
    title: "Intelligent Clarification",
    desc: "The system identifies missing or ambiguous information and asks targeted follow-up questions before proceeding.",
  },
  {
    num: "03",
    icon: "📚",
    tone: "blue",
    title: "Knowledge-Backed (RAG)",
    desc: "Answers and recommendations are grounded in trusted engineering documentation, manuals, and material datasheets.",
  },
  {
    num: "04",
    icon: "🔧",
    tone: "teal",
    title: "Tool Calling",
    desc: "Once parameters are complete and validated, the system generates simulation inputs and invokes simulation software directly.",
  },
  {
    num: "05",
    icon: "📋",
    tone: "green",
    title: "Assumption Ledger",
    desc: "Every assumption and default value introduced during the dialogue is documented transparently and traceably.",
  },
  {
    num: "06",
    icon: "🔁",
    tone: "blue",
    title: "Reproducibility",
    desc: "All inputs, assumptions, retrieved sources, and tool calls are logged so the workflow can be fully reproduced.",
  },
];

export function OverviewSection() {
  return (
    <section id="overview" className="overview-section">
      <div className="overview-intro-grid">
        <div>
          <div className="section-label">Project Overview</div>
          <h2 className="section-title">What is Simulation Copilot?</h2>
          <p className="section-desc" style={{ marginBottom: "1rem" }}>
            Simulation Copilot allows a user to describe a materials simulation task in natural language. The system
            understands the request, identifies and asks for missing information, prepares the simulation configuration,
            starts the simulation through external tools, and summarizes or visualizes the results.
          </p>
          <p className="section-desc" style={{ marginBottom: 0 }}>
            The goal is to make the complete simulation workflow more{" "}
            <strong style={{ color: "var(--text)" }}>accessible</strong>,{" "}
            <strong style={{ color: "var(--text)" }}>reliable</strong>,{" "}
            <strong style={{ color: "var(--text)" }}>traceable</strong>, and{" "}
            <strong style={{ color: "var(--text)" }}>reproducible</strong>.
          </p>
        </div>

        <div className="overview-pillars" aria-label="Core Workflow Pillars">
          <div className="pillar-pill">
            <span className="pillar-dot blue"></span>
            <div>
              <div className="pillar-title">Accessible</div>
              <div className="pillar-sub">Plain-language simulation setup</div>
            </div>
          </div>
          <div className="pillar-pill">
            <span className="pillar-dot teal"></span>
            <div>
              <div className="pillar-title">Reliable</div>
              <div className="pillar-sub">RAG-grounded &amp; validated</div>
            </div>
          </div>
          <div className="pillar-pill">
            <span className="pillar-dot amber"></span>
            <div>
              <div className="pillar-title">Traceable</div>
              <div className="pillar-sub">Full Assumption Ledger</div>
            </div>
          </div>
          <div className="pillar-pill">
            <span className="pillar-dot green"></span>
            <div>
              <div className="pillar-title">Reproducible</div>
              <div className="pillar-sub">Deterministic logs &amp; records</div>
            </div>
          </div>
        </div>
      </div>

      {/* PROJECT SPECIFICATION CARD */}
      <div className="spec-card">
        <div className="spec-card-header">
          <span className="spec-badge">Project Specification</span>
          <span className="spec-program">Research Master Data Science</span>
        </div>
        <div className="spec-grid">
          <div className="spec-item">
            <div className="spec-label">Project Title</div>
            <div className="spec-value strong">
              12 Dialog-Based Materials Modeling and Simulation (Simulation Copilot)
            </div>
          </div>
          <div className="spec-item">
            <div className="spec-label">Project Owner</div>
            <div className="spec-value strong">Prof. Dr. Christian Schröder</div>
          </div>
          <div className="spec-item">
            <div className="spec-label">Project Context</div>
            <div className="spec-value">
              Computational Materials Science and Engineering Research Group at the Bielefeld Institute for Applied
              Materials Research (BIfAM), HSBI.
            </div>
          </div>
        </div>
      </div>

      {/* 6 CORE CAPABILITIES */}
      <div className="overview-grid">
        {CAPABILITIES.map((cap) => (
          <div key={cap.num} className="overview-card">
            <div className="overview-card-top">
              <div className={`card-icon-badge tone-${cap.tone}`} aria-hidden="true">
                {cap.icon}
              </div>
              <span className="card-num">{cap.num}</span>
            </div>
            <div className="card-title">{cap.title}</div>
            <div className="card-desc">{cap.desc}</div>
          </div>
        ))}
      </div>

      {/* NEXT PAGE CTA */}
      <div className="page-next-bar">
        <div className="page-next-meta">
          <span className="page-next-kicker">Next Section</span>
          <span className="page-next-sub">Why materials modeling workflows need a dialogue copilot</span>
        </div>
        <Link href="/problem" className="page-next-btn">
          <span>Continue to Problem &amp; Motivation</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
