import Link from "next/link";

const VARIANTS = [
  {
    cls: "v1",
    num: "Variant 01",
    name: "Baseline LLM",
    tags: [
      { text: "No RAG", tone: "muted" },
      { text: "No Validation", tone: "muted" },
      { text: "No Policy", tone: "muted" },
    ],
  },
  {
    cls: "v2",
    num: "Variant 02",
    name: "+ RAG",
    tags: [
      { text: "Knowledge Base", tone: "blue" },
      { text: "Grounded Answers", tone: "blue" },
    ],
  },
  {
    cls: "v3",
    num: "Variant 03",
    name: "+ RAG + Constraints",
    tags: [
      { text: "Unit Checks", tone: "teal" },
      { text: "Validation", tone: "teal" },
    ],
  },
  {
    cls: "v4",
    num: "Variant 04",
    name: "+ RAG + Constraints + Clarification Policy",
    tags: [
      { text: "Full System", tone: "green" },
      { text: "Ask Follow-up", tone: "green" },
    ],
  },
];

const METRICS = [
  {
    num: "01",
    cls: "m-green",
    tone: "green",
    icon: "✅",
    name: "Success Rate",
    desc: "Percentage of benchmark tasks completed successfully without critical failure or user correction.",
  },
  {
    num: "02",
    cls: "m-blue",
    tone: "blue",
    icon: "💬",
    name: "Dialogue Turns",
    desc: "Number of exchanges required to reach a valid, complete simulation configuration.",
  },
  {
    num: "03",
    cls: "m-teal",
    tone: "teal",
    icon: "↩️",
    name: "Necessary Corrections",
    desc: "How many times the user had to correct a wrong assumption or invalid parameter during the dialogue.",
  },
  {
    num: "04",
    cls: "m-red",
    tone: "red",
    icon: "⚠️",
    name: "Simulation Abort Rate",
    desc: "Percentage of runs that failed or had to be aborted due to an incorrect or incomplete configuration.",
  },
  {
    num: "05",
    cls: "m-yellow",
    tone: "amber",
    icon: "⏱️",
    name: "Time to Result",
    desc: "Total time from the initial user request to a valid simulation result being returned.",
  },
  {
    num: "06",
    cls: "m-purple",
    tone: "purple",
    icon: "🔁",
    name: "Reproducibility",
    desc: "Whether the same input produces the same result across runs — measured by protocol quality and run determinism.",
  },
];

export function EvaluationSection() {
  return (
    <div className="eval-page-wrap">
      <div className="eval-page" id="evaluation">
        {/* TOP HEADLINE + SCOPE SUMMARY */}
        <div className="eval-hero-grid">
          <div className="eval-headline">
            <div className="section-label">Evaluation</div>
            <h2 className="section-title">
              Building it is one part.
              <br />
              Evaluating it scientifically is the other.
            </h2>
            <p>
              A working prototype is not enough. The research goal is to measure — quantitatively — whether each
              component of the system actually improves outcomes, and by how much.
            </p>
          </div>

          <div className="eval-summary-card" aria-label="Evaluation Scope">
            <div className="eval-summary-stat">
              <span className="eval-stat-num blue">1</span>
              <span className="eval-stat-label">Testable Hypothesis</span>
            </div>
            <div className="eval-summary-stat">
              <span className="eval-stat-num teal">4</span>
              <span className="eval-stat-label">System Variants</span>
            </div>
            <div className="eval-summary-stat">
              <span className="eval-stat-num green">6</span>
              <span className="eval-stat-label">Quantitative Metrics</span>
            </div>
          </div>
        </div>

        {/* 1. RESEARCH QUESTION */}
        <div className="rq-box">
          <div className="rq-box-top">
            <div className="rq-label">Research Question</div>
            <span className="rq-pill">Testable Hypothesis</span>
          </div>
          <div className="rq-question">&quot;Does a clarification strategy reduce simulation failure rates?&quot;</div>
          <div className="rq-note">
            This is not just a feature — it is a testable hypothesis. The system is designed so this question can be
            answered with data.
          </div>
        </div>

        {/* 2. EXPERIMENTAL COMPARISON */}
        <div className="exp-section">
          <div className="exp-header-card">
            <div>
              <div className="section-label">Experimental Design</div>
              <h3 className="eval-h3">System Variant Comparison</h3>
              <p className="eval-sub">
                Run identical benchmark tasks across four system variants and measure performance on each metric. This
                directly follows the methodology outlined in the project description.
              </p>
            </div>
          </div>

          <div className="exp-benchmark-wrap">
            <span className="benchmark-badge">
              📋 Benchmark Tasks — e.g. Estimate Young&apos;s Modulus of Copper
            </span>
            <div className="exp-arrow" aria-hidden="true">
              <div className="fc-arrow-line" style={{ height: "20px", margin: "0 auto" }}></div>
              <div className="fc-arrow-head" style={{ margin: "0 auto" }}></div>
            </div>
          </div>

          <div className="exp-row">
            {VARIANTS.map((v) => (
              <div key={v.num} className={`exp-variant ${v.cls}`}>
                <div className="ev-num">{v.num}</div>
                <div className="ev-name">{v.name}</div>
                <div className="ev-tags">
                  {v.tags.map((t) => (
                    <span key={t.text} className={`ev-tag tone-${t.tone}`}>
                      {t.text}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="exp-caption">
            Each variant is run on the same benchmark tasks. Performance is compared across all six evaluation metrics
            below.
          </p>
        </div>

        {/* 3. METRICS */}
        <div className="metrics-section">
          <div className="section-label">Quantitative Evaluation Metrics</div>
          <h3 className="eval-h3">Six Metrics from the Project Specification</h3>

          <div className="metrics-grid">
            {METRICS.map((m) => (
              <div key={m.num} className={`metric-card ${m.cls}`}>
                <div className="metric-card-top">
                  <div className={`card-icon-badge tone-${m.tone}`} aria-hidden="true">
                    {m.icon}
                  </div>
                  <span className="card-num">{m.num}</span>
                </div>
                <div className="metric-name">{m.name}</div>
                <div className="metric-desc">{m.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CLOSING LINE */}
        <div className="eval-closing">
          <p>
            The goal is not only to build a working proof of concept, but to <span>quantitatively determine</span>{" "}
            which approaches make it more reliable, efficient, and reproducible.
          </p>
        </div>

        {/* BOTTOM NAVIGATION */}
        <div className="page-next-bar" style={{ marginTop: "2.5rem" }}>
          <div className="page-next-meta">
            <span className="page-next-kicker">Next Section</span>
            <span className="page-next-sub">Step through the 12-stage interactive Simulation Copilot demo</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link href="/architecture" className="page-prev-btn">
              <span aria-hidden="true">←</span>
              <span>Architecture</span>
            </Link>
            <Link href="/demo" className="page-next-btn">
              <span>Continue to Live Demo</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
