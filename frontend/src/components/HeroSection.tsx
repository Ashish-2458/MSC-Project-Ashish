import Link from "next/link";

const PIPELINE_STEPS = [
  { num: "01", icon: "💬", label: "Natural Language" },
  { num: "02", icon: "❓", label: "Clarify Missing Info" },
  { num: "03", icon: "⚙️", label: "Configure Simulation" },
  { num: "04", icon: "🔬", label: "Run Simulation" },
  { num: "05", icon: "📊", label: "Understand Results" },
];

export function HeroSection() {
  return (
    <div className="hero" id="home">
      <div className="hero-grid-bg" aria-hidden="true"></div>

      <div className="badge">
        <span className="badge-dot" aria-hidden="true"></span>
        <span>Proof of Concept · My Understanding of the Project · BIfAM / HSBI</span>
      </div>

      <h1>
        Dialogue-Oriented
        <br />
        <span>Materials Simulation</span>
      </h1>

      <p className="hero-sub">
        A dialogue-based AI interface that uses Large Language Models to help configure, run, and understand
        materials simulations through natural-language interaction.
      </p>

      <div className="hero-actions">
        <Link href="/demo" className="hero-btn-primary">
          <span>Try Live Demo</span>
          <span aria-hidden="true">→</span>
        </Link>
        <Link href="/architecture" className="hero-btn-secondary">
          <span>Explore Architecture</span>
        </Link>
      </div>

      <div className="pipeline" role="list" aria-label="Simulation Copilot Workflow">
        {PIPELINE_STEPS.map((step, index) => (
          <div key={step.num} className="pipeline-item-wrap" role="listitem">
            <div className="pipeline-step">
              <span className="pipeline-num">{step.num}</span>
              <span className="icon" aria-hidden="true">
                {step.icon}
              </span>
              <span className="pipeline-text">{step.label}</span>
            </div>
            {index < PIPELINE_STEPS.length - 1 && (
              <span className="pipeline-arrow" aria-hidden="true">
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
