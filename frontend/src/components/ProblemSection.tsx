import Link from "next/link";

const COMPLEXITY_ITEMS = [
  { icon: "⌨️", label: "Input Language" },
  { icon: "🎛️", label: "Parameters" },
  { icon: "🎯", label: "Convergence Criteria" },
  { icon: "📈", label: "Post-processing Procedures" },
  { icon: "📏", label: "Unit Conventions" },
  { icon: "🧱", label: "Boundary Condition Syntax" },
];

const PROBLEMS = [
  {
    label: "Problem 01",
    icon: "📋",
    title: "Incomplete Specifications",
    desc: "Missing information required for the simulation — causing failures or incorrect results.",
  },
  {
    label: "Problem 02",
    icon: "⚖️",
    title: "Wrong Units",
    desc: "Incorrect or inconsistent units in the configuration lead to physically meaningless outputs.",
  },
  {
    label: "Problem 03",
    icon: "🔲",
    title: "Unsuitable Boundary Conditions",
    desc: "Conditions that do not correctly represent the intended physical problem.",
  },
  {
    label: "Problem 04",
    icon: "🎯",
    title: "Unclear Target Quantities",
    desc: "The actual quantity to be investigated may not be clearly specified, leading to irrelevant outputs.",
  },
];

const OUTCOME_TAGS = [
  { text: "↑ Accessibility", tone: "up" },
  { text: "↑ Development Speed", tone: "up" },
  { text: "↑ Reproducibility", tone: "up" },
  { text: "↓ Simulation Failures", tone: "down" },
  { text: "↓ Unnecessary Iterations", tone: "down" },
];

export function ProblemSection() {
  return (
    <div className="problem-page-wrap">
      <div className="problem-section" id="problem">
        {/* TOP HEADER + GAP SUMMARY */}
        <div className="problem-hero-grid">
          <div>
            <div className="section-label">Problem &amp; Motivation</div>
            <h2 className="section-title">Why is this needed?</h2>
            <p className="section-desc" style={{ marginBottom: 0 }}>
              Materials modeling and simulation are essential in modern product development and scientific research,
              but simulation software can be highly complex. Product developers, scientists, and students may have deep
              domain knowledge while having limited experience with the complex software tools involved.
            </p>
          </div>

          <div className="gap-bridge-card" aria-label="Domain Knowledge vs Tool Complexity">
            <div className="gap-side domain">
              <span className="gap-badge domain">Scientists, Students &amp; Developers</span>
              <div className="gap-title">Deep Domain Knowledge</div>
              <div className="gap-sub">Knows the material, physics &amp; engineering goal</div>
            </div>
            <div className="gap-connector" aria-hidden="true">
              <span>⇄</span>
              <small>Friction</small>
            </div>
            <div className="gap-side tool">
              <span className="gap-badge tool">Simulation Software</span>
              <div className="gap-title">High Tool Complexity</div>
              <div className="gap-sub">Demands exact syntax, units &amp; solver setup</div>
            </div>
          </div>
        </div>

        {/* ENVIRONMENT COMPLEXITY */}
        <div className="complexity-box">
          <div className="complexity-header">
            <div className="complexity-title" style={{ marginBottom: 0 }}>
              Each simulation environment requires its own
            </div>
            <span className="complexity-count">6 tool-specific barriers</span>
          </div>
          <div className="complexity-grid">
            {COMPLEXITY_ITEMS.map((item) => (
              <div key={item.label} className="ctag-card">
                <span className="ctag-icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 4 CORE FAILURE MODES */}
        <div className="problem-subhead">
          <div className="section-label" style={{ marginBottom: "0.35rem" }}>
            This complexity leads to
          </div>
          <h3 className="problem-h3">Four Common Causes of Simulation Failure</h3>
        </div>

        <div className="problem-grid">
          {PROBLEMS.map((p) => (
            <div key={p.label} className="problem-card">
              <div className="problem-card-top">
                <span className="p-label">{p.label}</span>
                <span className="p-icon" aria-hidden="true">
                  {p.icon}
                </span>
              </div>
              <div className="p-title">{p.title}</div>
              <div className="p-desc">{p.desc}</div>
            </div>
          ))}
        </div>

        {/* IMPACT BANNER */}
        <div className="impact-banner">
          <span className="impact-icon" aria-hidden="true">
            ⚠️
          </span>
          <p>
            These problems cause many <strong>unnecessary iterations</strong> during the simulation workflow — wasting
            time and resources.
          </p>
        </div>

        {/* SOLUTION BOX */}
        <div className="solution-box">
          <div className="solution-kicker">Proposed Solution</div>
          <h3>What are we trying to solve?</h3>
          <p>
            Instead of requiring users to manually handle every detail of complex simulation software, Simulation
            Copilot introduces a &quot;Holodeck-like&quot; natural-language dialogue (inspired by Star Trek) between
            the user and the simulation workflow. The Copilot systematically asks follow-up questions for missing
            information and helps operate simulation tools correctly.
          </p>
          <div className="solution-tags">
            {OUTCOME_TAGS.map((tag) => (
              <span key={tag.text} className={`stag ${tag.tone}`}>
                {tag.text}
              </span>
            ))}
          </div>
        </div>

        {/* BOTTOM NAVIGATION */}
        <div className="page-next-bar">
          <div className="page-next-meta">
            <span className="page-next-kicker">Next Section</span>
            <span className="page-next-sub">Explore the end-to-end Simulation Copilot pipeline</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link href="/" className="page-prev-btn">
              <span aria-hidden="true">←</span>
              <span>Overview</span>
            </Link>
            <Link href="/architecture" className="page-next-btn">
              <span>Continue to Architecture</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
