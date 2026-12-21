import { DemoWalkthrough } from "./DemoWalkthrough";
import { CopilotChatbot } from "./CopilotChatbot";

export function LiveDemoSection() {
  return (
    <div className="demo-page" id="demo">
      <div className="demo-header">
        <div className="section-label">Interactive Demo</div>
        <h2 className="section-title">End-to-End Simulation Copilot</h2>
        <p className="section-desc" style={{ marginBottom: 0 }}>
          One scenario — step through every stage of the proposed workflow and see what happens internally at each step.
        </p>
      </div>

      <DemoWalkthrough />
      <CopilotChatbot />
    </div>
  );
}
