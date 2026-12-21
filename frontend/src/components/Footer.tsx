import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-copy">
          Simulation Copilot · Proof of Concept — My Understanding of the Project · <span>BIfAM / HSBI</span> · Research
          Master&apos;s in Data Science
        </div>
        <div className="footer-links">
          <Link href="/">Overview</Link>
          <Link href="/problem">Problem</Link>
          <Link href="/architecture">Architecture</Link>
          <Link href="/evaluation">Evaluation</Link>
          <Link href="/demo">Live Demo</Link>
          <Link href="/research-questions">Research Qs</Link>
        </div>
      </div>
    </footer>
  );
}
